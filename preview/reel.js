/* 只在预览页和视频导出器生效。36 秒无缝交互回放。
   输入为光标的空间路径和左键时刻。所有表情、投影、惯性都交给壁纸自身计算。 */
(function(P){
 'use strict';
 const {smooth:S,mix:L}=P;
 const itinerary=[
   [5.37,122,537],[6.184,661,165,-58,-52],[6.72,666,169],
   [7.736,1782,863,104,-163],[8.115,1784,859],[8.807,1277,574,-44,19],
   [9.14,1260,577],[12.96,1260,577],[14.12,1441,334,45,15],[14.73,1441,334],
   [15.46,1592,370,16,-28],[16.88,1608,389],[17.72,1411,357,28,-52],
   [18.17,1411,357],[18.36,1421,351],[18.67,1421,351],[18.91,1414,348],[19.2,1414,348],
   [19.92,1608,538,42,-27],[21.75,1604,536],[22.93,950,813,-54,60],
   [23.9,364,192,-86,11],[24.47,364,192],[25.09,554,258,0,30],
   [26.59,1823,876,-36,124],[27.38,1823,876],[28.55,1903,745,14,-22],
   [29.48,279,711,-21,238],[30.12,279,711],[31.07,40,955,-43,-36]
 ];
 const clicks=[14.469,17.92,18.496,19.027,24.152,26.91,29.856];
 const point=t=>{
   if(t<itinerary[0][0])return null;
   for(let j=1;j<itinerary.length;j++){
     const [lo,x,y]=itinerary[j-1],[hi,u,v,bx=0,by=0]=itinerary[j];
     if(t>hi)continue;
     const a=S(lo,hi,t),arc=a*(1-a)*4;
     return [L(x,u,a)+bx*arc,L(y,v,a)+by*arc];
   }
   return null;
 };
 class Reel{
   constructor(){
     this.end=36;this.reset();
   }
   reset(){
     this.actor=new P.Actor(0xAD1574,true);this.index=0;this.last=null;
     this.pokes=[];this.actor.nextThink=Infinity;
   }
   at(time,full=false){
     const frame=Math.floor((time%this.end)*60+.00001);
     if(frame<this.index)this.reset();
     while(this.index<frame){
       const n=++this.index,t=n/60,p=point(t);
       if(p){
         this.actor.move(...p);
         if(clicks.some(when=>(n-1)/60<when&&when<=t)){
           const kind=this.actor.down(...p);this.pokes.push({t,kind,p});
         }
       }else if(this.last)this.actor.leave();
       this.last=p;this.actor.step(1/60,P.options);
     }
     const t=frame/60;
     const view=full?0:P.beat(t,11.95,14.88,20.62,23.645);
     const cam={zoom:1+.568*view,x:1048+211*view,y:589.5-135*view};
     const s=P.fade(this.actor.s,1-S(34.225,this.end-1/60,t));
     return {s,t,p:this.last,cam:full?null:cam,opacity:P.beat(t,5.37,5.71,30.68,31.07),
       clicks:this.pokes.filter(c=>t-c.t<.471)};
   }
 }
 // 只在演示中画鼠标。系统光标始终由宿主管理。
 function cursor(c,shot,w,h,view){
   const {p,opacity,t}=shot;
   if(!p||!opacity)return;
   const unit=Math.max(.54,Math.min(w/2096,h/1179));
   const at=([x,y])=>[(x-view.x)*w/view.w,(y-view.y)*h/view.h];
   let z=1;
   c.save();c.globalAlpha=opacity;
   for(const circle of shot.clicks){
     const dt=t-circle.t;
     if(dt<0||dt>.47)continue;
     const r=S(0,.47,dt);
     c.save();c.translate(...at(circle.p));c.scale(unit,unit);
     c.globalAlpha*=1-r;
     c.beginPath();c.arc(0,0,7+33*r,0,Math.PI*2);
     c.lineWidth=4.35;c.strokeStyle='#7c3f71';c.stroke();
     c.lineWidth=2.53;c.strokeStyle='#fff9d8';c.stroke();c.restore();
     z-=.19*Math.sin(Math.min(1,dt/.215)*Math.PI);
   }
   c.translate(...at(p));c.scale(unit*z,unit*z);
   c.lineJoin='round';c.lineCap='round';
   const a=new Path2D('M0 0 L2.6 30.1 L9.4 23.1 L15.5 34.1 L21.25 30.9 L15.4 20.2 L25.6 18.2 Z');
   c.save();c.translate(1.45,2.23);c.fillStyle='#412f5277';c.fill(a);c.restore();
   c.fillStyle='#fffef3';c.fill(a);c.lineWidth=2.22;c.strokeStyle='#372249';c.stroke(a);
   c.fillStyle='#f3a2ba';c.fill(new Path2D('M3.9 7.3 L5.6 21.5 L9 17.3 Z'));
   c.restore();
 }
 P.Reel=Reel;P.drawCursor=cursor;
})(window.ArisuPrint);
