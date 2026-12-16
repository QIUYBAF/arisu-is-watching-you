/* 两个绘制后端。优先把透明层常驻显存，只有表情原画在内容变化时重新上传。
   在关闭硬件加速、缺少 WebGL2 的浏览器中使用 Canvas2D 刚性分层。 */
(function(P){
 'use strict';
 const vertex=`#version 300 es
 layout(location=0) in vec4 coord;
 layout(location=1) in vec4 weights;
 layout(location=2) in vec4 caster;
 uniform vec4 ray;
 uniform vec2 texel;
 out vec2 surface;
 uniform vec4 frame;
 uniform vec4 hinge;
 uniform vec4 shift;
 uniform vec4 ends;
 out vec2 uv;
 void main(){
   vec2 r=coord.xy-hinge.xy;
   vec2 turn=vec2(hinge.z*r.x-hinge.w*r.y,hinge.w*r.x+hinge.z*r.y)+shift.xy;
   vec2 p=coord.xy+turn*weights.x+shift.zw*weights.y+ends.xy*weights.z+ends.zw*weights.w;
   gl_Position=vec4((p-frame.xy)/frame.zw*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
   // 投影在承影面的坐标里采样，先求遮光物和承影面的相对位移。
   vec4 delta=caster-weights;
   vec2 slip=turn*delta.x+shift.zw*delta.y+ends.xy*delta.z+ends.zw*delta.w;
   surface=coord.zw;
   uv=surface-(slip+ray.xy)*texel;
 }`;
 const pixel=`#version 300 es
 precision highp float;
 uniform sampler2D brush;
 in vec2 uv;
 out vec4 color;
 uniform sampler2D matte;
 uniform vec4 ray;
 uniform vec2 texel;
 uniform bool projected;
 in vec2 surface;
 void main(){
   vec4 mark=texture(brush,uv,-.19);
   if(projected){
     if(ray.w>.075){
       vec2 s=texel*ray.w;
       mark=.52*mark+.12*(texture(brush,uv+s)+texture(brush,uv-s)+texture(brush,uv+vec2(s.x,-s.y))+texture(brush,uv-vec2(s.x,-s.y)));
     }
     mark*=texture(matte,surface).r;
   }
   color=mark*ray.z;
 }`;
 function device(surface,g){
   function shader(kind,src){
     const sh=g.createShader(kind);g.shaderSource(sh,src);g.compileShader(sh);
     if(!g.getShaderParameter(sh,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(sh));
     return sh;
   }
   const program=g.createProgram();
   g.attachShader(program,shader(g.VERTEX_SHADER,vertex));g.attachShader(program,shader(g.FRAGMENT_SHADER,pixel));
   g.linkProgram(program);
   if(!g.getProgramParameter(program,g.LINK_STATUS))throw Error(g.getProgramInfoLog(program));
   g.useProgram(program);
   const uniform=n=>g.getUniformLocation(program,n);
   const frame=uniform('frame'),hinge=uniform('hinge'),shift=uniform('shift'),ends=uniform('ends');
   const ray=uniform('ray'),projected=uniform('projected'),texel=uniform('texel');
   g.uniform1i(uniform('brush'),0);g.uniform1i(uniform('matte'),1);
   g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
   g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE);
   g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,g.createTexture());
   g.texImage2D(g.TEXTURE_2D,0,g.RGBA,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
   g.activeTexture(g.TEXTURE0);
   g.disable(g.DEPTH_TEST);g.disable(g.DITHER);g.disable(g.CULL_FACE);
   g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
   g.clearColor(.91,.78,.82,1);
   function init(d){
     const {vertices,indices}=P.buildGrid(d);
     const vao=g.createVertexArray();g.bindVertexArray(vao);
     const vbo=g.createBuffer(),ibo=g.createBuffer();
     g.bindBuffer(g.ARRAY_BUFFER,vbo);g.bufferData(g.ARRAY_BUFFER,vertices,g.STATIC_DRAW);
     g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ibo);g.bufferData(g.ELEMENT_ARRAY_BUFFER,indices,g.STATIC_DRAW);
     for(let i=0;i<3;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,48,i*16)}
     function setup(mask=false){
     const texture=g.createTexture(),target=g.TEXTURE_2D;
     g.bindTexture(target,texture);
     g.texParameteri(target,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);
     g.texParameteri(target,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
     g.texParameteri(target,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);
     g.texParameteri(target,g.TEXTURE_MAG_FILTER,g.LINEAR);
     g.texStorage2D(target,1+Math.floor(Math.log2(Math.max(d.iw,d.ih))),mask?g.R8:g.RGBA8,d.iw,d.ih);
     return texture;
     }
     d.native={vao,vbo,ibo,texture:setup(),mask:d.mask?setup(true):null,length:indices.length};
   }
   function source(d,img,matte=false){
     const k=g.TEXTURE_2D;
     g.bindTexture(k,matte?d.native.mask:d.native.texture);
     if(matte){
       // 遮罩只用一通道。保留笔触边缘完整的 8 位覆盖率。
       const a=P.canvas(d.iw,d.ih),ctx=a.getContext('2d',{willReadFrequently:true});
       ctx.drawImage(img,0,0);
       const src=ctx.getImageData(0,0,d.iw,d.ih).data,r=new Uint8Array(d.iw*d.ih);
       for(let i=0;i<r.length;i++)r[i]=src[i*4+3];
       g.pixelStorei(g.UNPACK_ALIGNMENT,1);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);
       g.texSubImage2D(k,0,0,0,d.iw,d.ih,g.RED,g.UNSIGNED_BYTE,r);
       g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);a.width=1;
     }else g.texSubImage2D(k,0,0,0,g.RGBA,g.UNSIGNED_BYTE,img);
     g.generateMipmap(k);
   }
   function begin(v){
     g.viewport(0,0,surface.width,surface.height);
     g.clear(g.COLOR_BUFFER_BIT);g.uniform4f(frame,v.x,v.y,v.w,v.h);
   }
   function draw(d,m,light){
     const r=d.native;
     if(light[2]<=0)return;
     g.uniform4f(ray,...light);g.uniform1i(projected,r.mask?1:0);
     g.uniform2f(texel,1/d.w,1/d.h);
     if(r.mask){
       g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,r.mask);g.activeTexture(g.TEXTURE0);
     }
     g.uniform4f(hinge,m[0],m[1],m[2],m[3]);
     g.uniform4f(shift,m[4],m[5],m[6],m[7]);
     g.uniform4f(ends,m[8],m[9],m[10],m[11]);
     g.bindVertexArray(r.vao);g.bindTexture(g.TEXTURE_2D,r.texture);
     g.drawElements(g.TRIANGLES,r.length,g.UNSIGNED_SHORT,0);
   }
   return {mode:'WebGL2',g,init,source,begin,draw};
 }
 function fallback(surface){
   const c=surface.getContext('2d',{alpha:false});
   function begin(v){
     c.setTransform(v.k,0,0,v.k,-v.x*v.k,-v.y*v.k);
     c.imageSmoothingQuality='medium';
   }
   function draw(d,m,light){
     const [a,b,t,r]=d.wt;
     const x=m[4]*a+m[6]*b+m[8]*t+m[10]*r,y=m[5]*a+m[7]*b+m[9]*t+m[11]*r;
     c.save();c.globalAlpha=P.clamp(light[2]);c.translate(m[0]+x,m[1]+y);c.transform(1+m[2]*a,m[3]*a,-m[3]*a,1+m[2]*a,0,0);
     c.translate(-m[0],-m[1]);
     if(d.axis==='feature'){P.place(c);P.headAxes(c)}
     c.drawImage(d.bitmap,d.x,d.y,d.w,d.h);c.restore();
   }
   return {mode:'Canvas2D',init:d=>{d.wt=P.centerWeights(d)},source:(d,img,mask=false)=>{
     if(!mask){d.bitmap=img;return}
     const z=P.canvas(d.iw,d.ih),g=z.getContext('2d');
     g.drawImage(d.bitmap,0,0);g.globalCompositeOperation='destination-in';g.drawImage(img,0,0);d.bitmap=z;
   },begin,draw};
 }
 const changes={eyes:['gx','gy','left','right'],expression:['smile','hold'],lines:['hatch'],brows:['brow','focus']};
 const scales={gx:22,gy:22,left:500,right:500,hatch:196,brow:140,focus:140,smile:235,hold:140};
 async function getPlate(d,cache){
   if(cache?.[d.name]&&d.scale<1.84){
     const a=new Image();
     a.src=cache[d.name];
     try{await a.decode();if(a.width===d.iw&&a.height===d.ih)return a}catch(e){/* 按源代码补画 */}
   }
   return P.raster(d);
 }
 P.stage=async function(canvas,{cpu=false,capture=false,redraw=false,proof=false}={}){
   const start=performance.now();
   const gl=!cpu&&canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,
     premultipliedAlpha:true,preserveDrawingBuffer:capture,powerPreference:'default',desynchronized:false});
   const backend=gl?device(canvas,gl):fallback(canvas);
   const cache=redraw?null:window.ArisuCache;
   const layers=P.sheet(0,proof),stat={loads:0,paints:0,frames:0,bytes:0,cache:!!cache,wide:false};
   let view,wide=false,interval=0;
   layers.forEach((d,i)=>{
     d.order=i;d.snap={};d.hot=false;
     stat.bytes+=d.iw*d.ih*4;backend.init(d);
   });
   const cold=layers.filter(d=>d.axis!=='feature');
   // 分批解码，控制重载时的瞬态内存。无需跨源请求或文件读取权限。
   for(let j=0;j<cold.length;j+=6){
     await Promise.all(cold.slice(j,j+6).map(async d=>{
       const a=await getPlate(d,cache);backend.source(d,a);d.hot=true;stat.loads++;
       if(gl&&a instanceof HTMLCanvasElement)a.width=1;
       if(d.mask){
         const mask=await getPlate(P.asMask(d),cache);backend.source(d,mask,true);
         stat.bytes+=d.iw*d.ih*(gl?1:4);if(gl&&mask instanceof HTMLCanvasElement)mask.width=1;
       }
     }));
   }
   if(!redraw)delete window.ArisuCache;
   function sideMargins(){
     if(wide)return;
     const pair=P.sheet(756).filter(d=>d.name.startsWith('margin'));
     for(const d of pair){
       backend.init(d);const a=P.raster(d,1);backend.source(d,a);d.hot=true;
       if(gl)a.width=1;
       stat.bytes+=d.iw*d.ih*4;
     }
     layers.splice(0,0,...pair);stat.wide=wide=true;
   }
   function paint(d,s){
     let update=!d.hot;
     for(const key of changes[d.name]){
       const z=Math.round((s[key]||0)*scales[key])/scales[key];
       if(z!==d.snap[key]){d.snap[key]=z;update=true}
     }
     if(update){backend.source(d,P.paintFace(d,d.snap));d.hot=true;stat.paints++}
   }
   function render(s,cam=null){
     const w=canvas.width,h=canvas.height;
     view=P.frame(w,h,cam);
     if(view.x<-.001||view.x+view.w>P.W+.001)sideMargins();
     backend.begin(view);
     for(const d of layers){
       if(d.axis==='feature'){
         if(d.name==='lines'&&s.hatch<.0025)continue;
         paint(d,s);
       }else if(d.kind==='prop'||d.kind==='paper'){
         if(d.x+d.w<view.x-155||d.x>view.x+view.w+155||d.y+d.h<view.y-147||d.y>view.y+view.h+147)continue;
       }
       backend.draw(d,P.rig(d,s),P.sun(d,s));
     }
     stat.frames++;
   }
   function world(x,y){
     const box=canvas.getBoundingClientRect(),v=view||P.frame(canvas.width,canvas.height);
     return [v.x+v.w*(x-box.left)/box.width,v.y+v.h*(y-box.top)/box.height];
   }
   stat.readyMs=Math.round(performance.now()-start);
   return {canvas,mode:backend.mode,gl,stat,render,world,get view(){return view}};
 };
})(window.ArisuPrint);