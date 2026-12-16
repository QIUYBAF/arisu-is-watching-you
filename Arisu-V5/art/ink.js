/* 有栖正在看着你 V5 · 原画笔刷
 * 所有曲线以底稿单位记。线宽是笔肚宽度，a/b 为笔尖的相对宽度。
 * 除开局部作画的临时画布，不读入任何外部图像或字体。 */
(function(){
  'use strict';
  const P=window.ArisuPrint={W:2096,H:1179};
  P.angle=-.032;
  P.size=1.063;
  P.position=[1098,445];  // 整体构图经此点重新取景
  const mix=P.mix=(x,y,t)=>x+(y-x)*t;
  const clamp=P.clamp=x=>Math.min(1,Math.max(0,x));
  P.rng=function(seed){
    let h=seed>>>0;
    return ()=>{h=(Math.imul(h,1664525)+1013904223)>>>0;return h/4294967296;};
  };
  function path(d){return typeof d==='string'?new Path2D(d):d;}
  function sample(q,t){
    const n=(q.length-2)/6;
    const k=Math.min(n-1,Math.floor(t*n)),i=6*k;
    const a=t*n-k,b=1-a,w=b*b*b,x=3*a*b*b,y=3*a*a*b,z=a*a*a;
    return [q[i]*w+q[i+2]*x+q[i+4]*y+q[i+6]*z,
            q[i+1]*w+q[i+3]*x+q[i+5]*y+q[i+7]*z];
  }
  P.point=sample;
  P.sub=function(q,a,b){
    // 单段曲线的局部控制点，发束取光和衣物滚边共用
    const d=t=>[0,1].map(i=>((1-t)*(1-t)*(q[i+2]-q[i])+2*t*(1-t)*(q[i+4]-q[i+2])+t*t*(q[i+6]-q[i+4]))*(b-a));
    const p=sample(q,a),z=sample(q,b),v=d(a),u=d(b);
    return [p[0],p[1],p[0]+v[0],p[1]+v[1],z[0]-u[0],z[1]-u[1],z[0],z[1]];
  };
  function shape(q,width,a=.02,b=.01,bias=0,shape=.67){
    const p=new Path2D(), m=(q.length-2)/6;
    const n=m*Math.max(14,Math.min(74,Math.ceil((Math.hypot(q[2]-q[0],q[3]-q[1])+Math.hypot(q[6]-q[4],q[7]-q[5]))*.22)));
    const back=[];
    for(let i=0;i<=n;i++){
      const t=i/n,[x,y]=sample(q,t),[x0,y0]=sample(q,Math.max(0,t-.0003)),[x1,y1]=sample(q,Math.min(1,t+.0003));
      const dx=x1-x0,dy=y1-y0,length=Math.hypot(dx,dy)||1;
      const base=mix(a,b,t), s=clamp(t+bias*t*(1-t));
      const pressure=typeof width==='function'?width(t):width*(base+(1-base)*Math.pow(4*s*(1-s),shape));
      const h=.5*pressure/length;
      if(!i)p.moveTo(x-dy*h,y+dx*h);else p.lineTo(x-dy*h,y+dx*h);
      back.push(x+dy*h,y-dx*h);
    }
    for(let j=back.length-2;j>=0;j-=2)p.lineTo(back[j],back[j+1]);
    p.closePath();return p;
  }
  function stops(g,colors){
    colors.forEach((c,i)=>Array.isArray(c)?g.addColorStop(...c):g.addColorStop(i/(colors.length-1),c));return g;
  }
  P.pen=function(c){
    c.lineJoin='round';c.lineCap='round';
    const l=(x,y,u,v,...colors)=>stops(c.createLinearGradient(x,y,u,v),colors);
    const r=(x,y,size,...colors)=>stops(c.createRadialGradient(x,y,0,x,y,size),colors);
    const f=(color,d,rule='nonzero')=>{c.fillStyle=color;c.fill(path(d),rule)};
    const s=(color,w,d)=>{c.strokeStyle=color;c.lineWidth=w;c.stroke(path(d))};
    const o=(color,x,y,a,b=a,rot=0)=>{c.beginPath();c.ellipse(x,y,a,b,rot,0,2*Math.PI);c.fillStyle=color;c.fill()};
    const cell=(color,d,edge,w=1.55)=>{const q=path(d);f(color,q);if(edge)s(edge,w,q)};
    const save=(fn,alpha=1)=>{c.save();c.globalAlpha*=alpha;fn();c.restore()};
    const clip=(d,fn)=>{c.save();c.clip(path(d));fn();c.restore()};
    const blur=(amount,fn)=>{c.save();const m=c.getTransform();c.filter='blur('+Math.max(.25,amount*Math.hypot(m.a,m.b))+'px)';fn();c.restore()};
    const move=(x,y,fn,rot=0,k=1)=>{c.save();c.translate(x,y);if(rot)c.rotate(rot);if(k!==1)c.scale(k,k);fn();c.restore()};
    const p=(color,w,curve,a,b,bias,taper)=>{const q=shape(curve,w,a,b,bias,taper);f(color,q);return q};
    // 气笔。色斑的透明边界保持与中心相同的色相。
    const v=(color,x,y,rx,ry,angle=0,hard=0)=>{
      c.save();c.translate(x,y);c.rotate(angle);c.scale(rx,ry);
      const clear=color.slice(0,7)+'00';
      c.fillStyle=r(0,0,1,[0,color],[hard,color],[1,clear]);
      c.fillRect(-1,-1,2,2);c.restore();
    };
    const dash=(color,w,d,on,off,offset=0)=>{c.save();c.lineDashOffset=offset;c.setLineDash([on,off]);s(color,w,d);c.restore()};
    const shade=(color,q,amount,x=0,y=0)=>{save(()=>{c.translate(x,y);if(amount)blur(amount,()=>f(color,q));else f(color,q)})};
    const blend=(op,fn,alpha=1)=>save(()=>{c.globalCompositeOperation=op;fn()},alpha);
    const star=(x,y,size,color,rot=0,ratio=.65)=>{
      move(x,y,()=>{c.scale(ratio,1);f(color,'M0 -1 C.08 -.18 .16 -.077 1 0 C.15 .079 .087 .2 0 1 C-.082 .2 -.17 .08 -1 0 C-.18 -.085 -.076 -.17 0 -1Z')},rot,size);
    };
    return {c,f,s,o,l,r,cell,save,clip,move,p,v,blur,dash,shade,blend,star,shape};
  };
  // 将少数远景物件画在各自的透明纸上，轻虚化后合回场景。
  // 只用画笔重新画出的道具，面部、文字和整体画布不经过此流程。
  P.distant=function(b,rect,focus,draw){
    const c=b.c,m=c.getTransform();
    const [x,y,w,h]=rect, k=Math.hypot(m.a,m.b);
    if(focus<=0){draw(b);return}
    const pad=3*focus+2;
    // 这些道具的外框定义在画面坐标，旋转在 draw 内进行
    const cx=x+w/2,cy=y+h/2;
    const ox=m.a*cx+m.c*cy+m.e,oy=m.b*cx+m.d*cy+m.f;
    const dx=Math.abs(m.a)*(w/2+pad)+Math.abs(m.c)*(h/2+pad);
    const dy=Math.abs(m.b)*(w/2+pad)+Math.abs(m.d)*(h/2+pad);
    if(ox+dx<0||oy+dy<0||ox-dx>c.canvas.width||oy-dy>c.canvas.height)return;
    const paper=document.createElement('canvas'),u=Math.min(k,4.25);
    paper.width=Math.ceil((w+2*pad)*u);
    paper.height=Math.ceil((h+2*pad)*u);
    const ctx=paper.getContext('2d',{willReadFrequently:true});
    ctx.scale(u,u);ctx.translate(pad-x,pad-y);
    draw(P.pen(ctx));
    b.blur(focus,()=>c.drawImage(paper,x-pad,y-pad,paper.width/u,paper.height/u));
    paper.width=1;
  };
  P.place=function(c){
    c.translate(...P.position);c.rotate(P.angle);c.scale(P.size,P.size);
    c.translate(-1090,-453);
  };
  P.headAxes=function(c){
    c.translate(1284,464);c.rotate(Math.PI/3);c.translate(-300,-400);
  };
})();
