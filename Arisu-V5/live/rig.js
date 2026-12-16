/* V5　动作分配
   顶点 ① 头部/物体刚性转动 ② 衣物呼吸 ③ 重力拖尾 ④ 弯曲。
   头、托腮手、耳、脸、五官和袖口在同一骨点。只有离开接触面的部分可弯曲。 */
(function(P){
 'use strict';
 const sin=Math.sin,cos=Math.cos,lim=P.clamp, ease=x=>{x=lim(x);return x*x*(3-2*x)};
 const W=P.W,H=P.H,F=Math.PI/3+P.angle;
 const pivot=P.fulcrum=[1103,487], origin=P.localFace(300,400);
 P.faceOrigin=origin;
 P.headPoint=function(x,y,s){
   const a=F+s.tilt,c=cos(a),v=sin(a);
   const u=origin[0]-pivot[0],z=origin[1]-pivot[1];
   return [pivot[0]+s.hx+cos(s.tilt)*u-sin(s.tilt)*z+P.size*(c*(x-300)-v*(y-400)),
           pivot[1]+s.hy+sin(s.tilt)*u+cos(s.tilt)*z+P.size*(v*(x-300)+c*(y-400))];
 };
 P.toFace=function(x,y,s){
   const r=P.headPoint(300,400,s),a=F+s.tilt;
   const dx=(x-r[0])/P.size,dy=(y-r[1])/P.size;
   return [300+dx*cos(a)+dy*sin(a),400-dx*sin(a)+dy*cos(a)];
 };
 P.frame=function(w,h,cam){
   const k=Math.max(h/H,w/(W+1504)),sw=w/k,sh=h/k;
   const cx=W*.5+Math.min(257,Math.max(0,W-sw)*.234);
   const zoom=cam?.zoom||1,cw=sw/zoom,ch=sh/zoom;
   const x=(cam?.x??cx)-cw/2,y=(cam?.y??(sh<H?sh*.5:H*.5))-ch/2;
   return {x,y,w:cw,h:ch,k:k*zoom};
 };
 function weights(d,x,y,kind=d.kind){
   const drape=ease((1050-y)/594);
   switch(kind){
     case 'paper':case 'anchor':case 'other':return [0,0,0,0];
     case 'shirt':return [0,drape,0,0];
     case 'collar':{
       // 颈部向下把力传递到衣领，肩部布料与白衫保持重合。
       const a=ease((x-945)/119)*ease((724-y)/123)*ease((y-366)/118);
       return [a,(1-a)*drape,0,0];
     }
     case 'sleeve':{
       const m=ease((x-595)/164);
       return [m,(1-m)*(.41+.52*ease((525-y)/165)),0,0];
     }
     case 'tie':{
       const q=lim((y-729)/399);
       return [0,ease((1050-Math.min(y,714))/594),Math.pow(q,1.34),q*(1-q)*4];
     }
     case 'back':{
       const seam=ease((1168-x)/196)*ease((365-y)/111);
       return [1-seam,seam,.48*Math.pow(lim((y-480)/310),1.6),0];
     }
     case 'curl':return [1,0,ease((y-521)/105)*ease((x-986)/79),0];
     case 'gloss':
     case 'bang':{
       const u=300+((x-origin[0])*cos(F)+(y-origin[1])*sin(F))/P.size;
       const v=400+(-(x-origin[0])*sin(F)+(y-origin[1])*cos(F))/P.size;
       // 指尖捋住的发片权重为零。风只能经过离开手指的部分。
       return [1,0,ease((v-178)/186)*ease((u-176)/98),0];
     }
     case 'prop':
       if(d.name==='plane'||d.name==='airShade')return [1,0,(y-887)/140,(x-1779)/175];
       return [1,0,0,0];
     case 'tress':{
       const q=lim((y-588)/405);return [1,0,Math.pow(q,1.68),q*(1-q)*4];
     }
     default:return [1,0,0,0];
   }
 }
 // 顶点的位置、UV 和局部动作权重都只计算一次。没有整屏扭曲贴图。
 P.buildGrid=function(d){
   const curve=!!d.caster||['sleeve','collar','shirt','tie','tress','back','curl','bang'].includes(d.kind);
   const m=curve?Math.ceil(d.w/24):1,n=curve?Math.ceil(d.h/21):1;
   const vertices=new Float32Array(12*(m+1)*(n+1)),indices=new Uint16Array(6*m*n);
   let v=0,k=0;
   for(let j=0;j<=n;j++)for(let i=0;i<=m;i++){
     const u=i/m,f=j/n,x=d.x+d.w*u,y=d.y+d.h*f;
     const [a,b]=d.axis==='feature'?P.localFace(x,y):[x,y];
     vertices.set([a,b,u,f,...weights(d,a,b),...weights(d,a,b,d.caster)],v);v+=12;
     if(i<m&&j<n){
       const q=j*(m+1)+i;
       indices.set([q,q+1,q+m+1,q+1,q+m+1,q+m+2],k);k+=6;
     }
   }
   return {vertices,indices};
 };
 const bump=(t,attack,decay)=>t<=0?0:t<attack?ease(t/attack):1-ease((t-attack)/decay);
 function mark(t){
   if(t<0||t>1.01)return 0;
   return -.105*bump(t,.085,.074)+bump(t-.088,.139,.424)-.15*bump(t-.505,.152,.351);
 }
 function properties(d,s){
   const k=s.env,[px,py]=d.pivot,step=d.order+(d.name==='bookShade'||d.name==='airShade'?1:0);
   const t=s.t,phase=step*2.399963,drift=sin(t*(.82+.075*(step%4))+phase)*.71+.29*sin(t*.537+phase*1.61);
   const air=cos(t*.583+phase*.91),x=s.px,y=s.py;
   let u=0,v=0,a=0,size=1;
   if(d.group==='type'){
     const i=Number(d.name[4]),laugh=i>2;
     const hit=laugh?mark(s.laugh-(i-3)*.108)*s.joy:mark(s.notice-.09*i)*s.interest;
     const strength=laugh?s.smile:s.focus;
     const w=i===2?1.55:1;
     u=-x*2.3+hit*(laugh?3.75:-3.7);
     v=-y*1.7+1.21*drift-hit*(laugh?12.5:8.3)*w;
     a=hit*(laugh?-.043:.026)*(i%2?-1:1);
     size=1+strength*.012+hit*(laugh?.066:.046)*w;
   }else if(d.group==='small'||d.group==='front'){
     const w=d.group==='front'?1.45:.85;
     u=w*(x*6.1+air*3.67);
     v=w*(y*4.65+drift*4.77);
     a=w*(drift*.046+air*.02);
     const lift=Math.max(0,-s.planeY/91);
     if(d.name==='front2'){
       u+=17*s.wake+23*lift;v-=49*s.wake+46*lift;a+=.48*s.wake-.25*lift;
     }else if(d.name==='paper11'){
       u-=29*lift+13*s.wake;v-=36*lift+23*s.wake;a-=.87*lift-.43*s.wake;
     }else if(d.name==='paper5'){
       u+=5.1*s.wake;v+=11.74*s.wake;a+=.22*s.wake;
     }
   }else switch(d.name){
     case 'airShade':
     case 'plane':{
       u=x*6.2+air*4.33+s.planeX;
       v=y*4.8+drift*7.53+s.planeY;
       a=.024*air+s.bank;
       if(d.name==='airShade'){u+=5-.19*s.planeY;v+=7-.25*s.planeY;a*=.91}
       size=1-.00041*s.planeY;
       break;
     }
     case 'trail':u=x*2+air*1.82;v=y*1.4+drift*2.2-8*bump(s.flight,.91,1.54);a=.013*air;break;
     case 'bookShade':
     case 'book':{
       const hit=mark(s.flip);
       u=x*3.3+air*1.32+2*hit;v=y*2.31+drift*2.5-11*hit;
       a=.008*air-.063*hit;size=1+.034*hit;
       if(d.name==='bookShade'){u+=hit*4.1+air;v+=hit*9.6+1.6*drift}break;
     }
     case 'pencil':u=x*4+drift*4.4;v=y*2.8+air*4.1-9*mark(s.flip-.148);a=.018*drift+.055*mark(s.flip-.242);break;
     default:u=x*4.4+drift*2.34;v=y*3.6+air*4.7;a=.034*drift;
   }
   const bank=s.ripple*k;
   return [px,py,cos(a*k)*(1+(size-1)*k)-1,sin(a*k)*(1+(size-1)*k),u*k,v*k,0,0,
     1.85*bank,-8*bank,0,1.54*bank];
 }
 P.rig=function(d,s){
   if(d.kind==='prop')return properties(d,s);
   const kind=d.caster||d.kind;
   let u=s.hair,v=s.hairY,m=s.wisp,n=s.wispY;
   if(kind==='tie'){u=s.tie;v=s.tieY;m=s.pleat;n=s.pleatY}
   if(kind==='bang'||kind==='gloss'){u=s.fringe*cos(F);v=s.fringe*sin(F)}
   if(kind==='curl'){u=s.nape;v=-s.nape*.277}
   return [pivot[0],pivot[1],cos(s.tilt)-1,sin(s.tilt),s.hx,s.hy,s.bx,s.by,u,v,m,n];
 };
 // x、y 为遮光物离开受光面引起的偏移，z 为不透明度，w 为半影相对半径。
 // 零姿态以 V4 的手绘光形为基准，只计算相对于它的变化量。
 P.sun=function(d,s){
   const z=s.tilt,f=s.fringe,a=s.lift,l=s.hy-s.by;
   switch(d.name){
     case 'tieLight':return [.93*a,1.26*a,1-.055*a,Math.max(0,a)*.74];
     case 'chinLight':return [-64*z+.4*l,38*z+.21*s.hx,1,Math.abs(z)*18];
     case 'curlLight':return [.56*s.nape-44*z,.16*l+26*z,1,.29*Math.abs(s.nape)];
     case 'armLight':return [.33*(s.hy-s.by),.36*s.hx-.28*l,1-.021*l,.24*Math.abs(l)];
     case 'palmLight':return [-.36*l,.23*l+21*z,1+.024*l,.33*Math.abs(l)];
     case 'fringeLight':return [-.53*f-16*z,.71*f+32*z,1+.97*z,.18*Math.abs(f)];
     case 'window':return [-149*z-1.06*f,-77*z-.17*s.hx,1-1.42*z-.029*f,0];
     case 'airShade':return [0,0,lim(s.env*(.22+.0048*(-s.planeY))),0];
     case 'bookShade':return [0,0,1-.27*s.env*mark(s.flip),0];
     default:return [0,0,1,0];
   }
 };
 P.centerWeights=d=>weights(d,d.x+d.w/2,d.y+d.h/2);
})(window.ArisuPrint);