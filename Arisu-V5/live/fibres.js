/* 低自由度软体。每条垂下的长束用六段带方向记忆的绳链，
   脸和肩给定根节点，其余端点用重力、空气阻力、回弹和定长约束求解。
   每个显示帧细分到不大于 1/120 秒，长帧由表演器分解。 */
(function(P){
 'use strict';
 const {sin,cos,hypot,exp}=Math;
 const fields=['hairY','wispY','tieY','pleatY','fringe','nape','lift','planeX','planeY','bank','ripple','wake'];
 P.flexKeys=fields;
 class Strand{
   constructor(x,y,dx,dy,shape,drag,g){
     this.x=x;this.y=y;this.dx=dx;this.dy=dy;
     this.K=shape;this.damp=drag;this.g=g;this.len=hypot(dx,dy)/6;
     this.p=Array.from({length:7},(_,i)=>({x:x+i*dx/6,y:y+i*dy/6,u:0,v:0,ax:0,ay:0}));
   }
   solve(dt,x0,y0,angle,wind){
     const m=this.p,n=Math.max(1,Math.ceil(120*dt-1e-8)),h=dt/n,fr=exp(-h*this.damp);
     if(dt<=0)return this.previous||[0,0,0,0];
     const X=this.dx*cos(angle)-this.dy*sin(angle),Y=this.dx*sin(angle)+this.dy*cos(angle);
     const rx=m[0].x,ry=m[0].y;
     for(let it=1;it<=n;it++){
       m[0].x=P.mix(rx,x0,it/n);m[0].y=P.mix(ry,y0,it/n);
       for(let i=1;i<=6;i++){
         const p=m[i],u=i/6;
         p.ax=p.x;p.ay=p.y;
         // 发根较硬。重力在静止曲线上预平衡，原画的自然垂坠就是零应力形状。
         const stiffness=this.K*(1+.94*(1-u)**2);
         const x=m[0].x+u*P.mix(X,this.dx,.66*u);
         const y=m[0].y+u*P.mix(Y,this.dy,.66*u);
         p.u=(p.u+h*((x-p.x)*stiffness+wind*(.18+.82*u)+this.g*this.dx/this.len/6))*fr;
         p.v=(p.v+h*((y-p.y)*stiffness+this.g*this.dy/this.len/6))*fr;
         p.x+=p.u*h;p.y+=p.v*h;
       }
       for(let pass=0;pass<6;pass++){
         for(let j=1;j<=6;j++){
           const i=pass%2?7-j:j;
           const a=m[i-1],b=m[i],x=b.x-a.x,y=b.y-a.y;
           const k=(1-this.len/Math.max(.01,hypot(x,y)))*(i===1?1:.5);
           if(i>1){a.x+=x*k;a.y+=y*k}
           b.x-=x*k;b.y-=y*k;
         }
       }
       for(let i=1;i<=6;i++){
         const p=m[i];p.u=(p.x-p.ax)/h;p.v=(p.y-p.ay)/h;
       }
     }
     // 用中点和尾端拟合连续偏转量，光泽、细线、轮廓共享它，消除链节接缝。
     const tx=m[6].x-x0-X,ty=m[6].y-y0-Y;
     return this.previous=[tx,ty,m[3].x-x0-X/2-.315*tx,m[3].y-y0-Y/2-.315*ty];
   }
 }
 class Spring{
   constructor(w,z){this.w=w;this.z=z;this.x=0;this.v=0}
   step(dt,goal){
     const n=Math.max(1,Math.ceil(dt*120-1e-8)),h=dt/n;
     for(let i=0;i<n;i++){
       const a=(goal-this.x)*this.w*this.w-2*this.z*this.w*this.v;
       this.v+=h*a;this.x+=h*this.v;
     }
     return this.x;
   }
 }
 class Fibres{
   constructor(){
     this.hair=new Strand(1408,588,-33,405,27,4.51,485);
     this.tie=new Strand(982,729,14,400,39,5.66,638);
     this.fringe=new Spring(11.6,.56);this.nape=new Spring(8.2,.52);
     this.lift=new Spring(8.6,.63);this.bank=new Spring(7.1,.46);
     this.gliderX=new Spring(7.45,.71);this.gliderY=new Spring(6.32,.72);
     this.ripple=new Spring(13.4,.34);this.wake=new Spring(8.26,.55);
   }
   advance(s,dt,k,f,contact,laugh){
     const t=s.t,angle=s.tilt,ct=cos(angle),st=sin(angle);
     const x=s.hx+305*(ct-1)-101*st,y=s.hy+305*st+101*(ct-1);
     const base=.62*sin(t*1.11+f)+.28*sin(t*1.88-f*.343)+.19*sin(.491*t+.041);
     const wind=k*base*(.7+.32*sin(t*.33-f));
     const gust=k*contact-.63*k*laugh;
     [s.hair,s.hairY,s.wisp,s.wispY]=this.hair.solve(dt,1408+x,588+y,angle,wind*168+126*gust);
     [s.tie,s.tieY,s.pleat,s.pleatY]=this.tie.solve(dt,982+.59*s.bx,729+.59*s.by,0,wind*131+115*gust-33*s.bx);
     s.fringe=this.fringe.step(dt,wind*1.28+52*angle-.73*gust);
     s.nape=this.nape.step(dt,.98*wind-37*angle+.89*gust);
     s.lift=this.lift.step(dt,.86*wind+1.25*gust+.44*s.by+.142*s.tie);
     const z=s.flight;
     const arc=P.beat(z,.135,.91,.928,2.73),turn=P.beat(z,.57,1.36,1.54,2.72);
     const tuck=P.beat(z,0,.134,.186,.342);
     s.planeX=this.gliderX.step(dt,-22*tuck+83*arc-19*turn);
     s.planeY=this.gliderY.step(dt,12*tuck-66*arc-34*turn);
     s.bank=this.bank.step(dt,.103*tuck-.179*arc+.22*turn);
     s.ripple=this.ripple.step(dt,tuck+.71*arc-.45*turn);
     // 机翼经过后才带动较远的纸张，前后纸片接受的力和回落时间不同。
     s.wake=this.wake.step(dt,Math.max(0,-s.planeY/91)+.22*Math.max(0,-this.gliderY.v/175));
     if(k===0)for(const key of ['hair','tie','pleat','wisp',...fields.slice(0,7)])s[key]=0;
   }
 }
 P.Fibres=Fibres;
})(window.ArisuPrint);
