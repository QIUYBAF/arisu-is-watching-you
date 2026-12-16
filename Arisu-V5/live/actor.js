/* 表演谱 / 单位为秒。输入、重放及导出共用同一人偶。
   以实际经过时间求动作，不把眨眼或视线长度绑定到显示器刷新率。 */
(function(P){
 'use strict';
 const {clamp:C,mix:L}=P,pi=Math.PI,sin=Math.sin,cos=Math.cos;
 const smooth=P.smooth=(a,b,v)=>{const u=C((v-a)/(b-a));return u*u*(3-2*u)};
 const beat=P.beat=(t,a,b,c,d)=>smooth(a,b,t)*(1-smooth(c,d,t));
 const ease=(x,z,dt,tau)=>x+(z-x)*(-Math.expm1(-dt/tau));
 const lid=(u,hold=.052,speed=1)=>beat(u/speed,0,.083,.083+hold,.248+hold);
 const limit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 P.options=Object.freeze({motion:100,environment:85,mouse:true,fps:60});
 P.rest=()=>({t:0,tilt:0,hx:0,hy:0,bx:0,by:0,hair:0,wisp:0,tie:0,pleat:0,
   gx:0,gy:0,left:0,right:0,brow:0,focus:0,hold:0,smile:0,hatch:0,
   env:0,px:0,py:0,notice:80,laugh:80,flip:80,flight:80,joy:0,interest:0,mood:'rest',hairY:0,wispY:0,tieY:0,pleatY:0,fringe:0,nape:0,lift:0,planeX:0,planeY:0,bank:0,ripple:0,wake:0});
 const amplitude=['tilt','hx','hy','bx','by','hair','wisp','tie','pleat','gx','gy','left','right','brow','focus','hold','smile','hatch','env',...P.flexKeys];
 P.fade=(s,k)=>{
   if(k>=1)return s;
   if(k<=0)return P.rest();
   const r={...s};
   for(const key of amplitude)r[key]*=k;
   return r;
 };
 function region(x,y,s){
   const [u,v]=P.toFace(x,y,s);
   if(((u-300)/200)**2+((v-345)/289)**2<1){
     if(v<222)return 'hair';
     if(v<374)return 'forehead';
     return 'face';
   }
   if(((x-362)/151)**2+((y-219)/182)**2<1.14)return 'book';
   if(((x-1774)/207)**2+((y-892)/124)**2<1.08||Math.hypot(x-1919,y-812)<82)return 'plane';
   if(x>155&&x<399&&y>450&&y<991)return 'chuckle';
   if(x>1707&&x<2019&&y>104&&y<580)return 'watch';
   if(x>869&&x<1200&&y>341&&y<628)return 'palm';
   return 'else';
 }
 P.region=region;
 class Actor{
   constructor(seed,show=false){
     this.rand=P.rng(seed??Math.floor(Math.random()*0x100000000));
     this.s=P.rest();this.t=0;this.show=show;
     this.nextBlink=show?1.42:this.roll(1.72,4.1);this.blink=-70;this.hold=.058;this.speed=1;
     this.pair=false;this.nextNod=show?2.22:this.roll(5.9,13.2);this.nod=-70;this.tilt=0;this.stay=2;
     this.nextThink=show?Infinity:this.roll(18,34);
     this.phase=this.rand()*pi*2;this.breath=0;this.period=this.roll(4.28,5.97);
     this.nextLook=show?.68:this.roll(1.1,3.72);this.look=-70;this.awayX=0;this.awayY=0;this.linger=0;
     this.small=0;this.saccade=0;this.sx=0;this.sy=0;
     this.eyesX=0;this.eyesY=0;this.px=0;this.py=0;
     this.moveTime=-99;this.start=-99;this.latency=.119;
     this.cur=null;this.tail=[];this.aim=null;this.attend=0;this.close=0;
     this.near=0;this.outside=1;this.responded=false;
     this.touch=-70;this.chain=0;this.lastKind='else';this.clicks=[];
     this.notice=-80;this.interest=0;this.laugh=-80;this.joy=0;this.flip=-80;this.flight=-80;
     this.events=[];this.lastResponse=-80;this.fibres=new P.Fibres();
     this.total={blinks:0,pairs:0,looks:0,hover:0,thought:0};
   }
   roll(x,y){return L(x,y,this.rand())}
   move(x,y){
     if(!Number.isFinite(x+y))return;
     const t=this.t,p=this.cur;
     if(p&&Math.abs(x-p.x)+Math.abs(y-p.y)<.55)return;
     if(!p||t-this.moveTime>1.62){
       this.start=t;this.latency=this.roll(.092,.175);
       if(t-this.notice>2.35){this.notice=t+this.latency;this.interest=this.roll(.6,.94)}
     }
     this.cur={x,y,t};this.moveTime=t;
     if(this.tail.length&&this.tail[this.tail.length-1].t===t)this.tail.pop();
     this.tail.push(this.cur);
   }
   leave(){
     this.cur=null;this.aim=null;this.tail.length=0;
   }
   express(kind,power,delay=0){
     const now=this.t+delay;
     const span=kind==='thought'?this.roll(1,1.28):kind==='tease'?1.18:kind==='book'?.72:1;
     this.events.push({kind,power,start:now,span,fired:false});
     this.lastResponse=this.t;
     if(!this.show)this.nextThink=this.t+this.roll(23,48);
   }
   down(x,y){
     this.move(x,y);
     const t=this.t,k=region(x,y,this.s);
     if(t-this.touch<.102||k==='else')return k;
     const isHead=['hair','forehead','face','palm'].includes(k);
     this.chain=isHead&&t-this.touch<1.18?this.chain+1:isHead?1:0;
     this.touch=t;this.lastKind=k;
     this.clicks.push({t,k,n:this.chain});
     if(isHead){this.responded=true;this.near=0;this.outside=0}
     if(this.chain>=3){
       if(this.chain===3||t-this.lastResponse>2.7)this.express('tease',1.03,.196);
     }else if(isHead){
       if(this.chain===1)this.express(k,k==='face'?.72:.59,k==='forehead'?.245:.11);
     }else if(k==='book'&&t-this.flip>1.4){
       this.flip=t;this.express('book',.86,.06);
     }else if(k==='plane'&&t-this.flight>3.1){
       this.flight=t;this.notice=t+.131;this.interest=1;
       this.express('plane',.48,.38);
     }else if(k==='chuckle'){this.express('chuckle',.94,.04)}
     else if(k==='watch'){this.notice=t;this.interest=1;this.express('watch',.75,.18)}
     if(this.chain<=3)this.nextBlink=Math.max(this.nextBlink,t+1.6);
     return k;
   }
   // 视线不会永远钉在静止的光标上。只有离开一段时间后，驻留动作才会重新解锁。
   sense(dt,opt){
     const t=this.t;
     if(!opt.mouse&&this.cur)this.leave();
     while(this.tail.length&&this.tail[0].t<=t-this.latency)this.aim=this.tail.shift();
     const p=this.aim,age=p?t-this.moveTime:100;
     let close=0;
     if(p){
       const [u,v]=P.toFace(p.x,p.y,this.s);
       const d=Math.hypot((u-297)/213,(v-367)/275);
       close=1-smooth(.67,1.34,d);
       if(d<1.035&&age<4.5&&opt.motion>0){
         this.near+=dt;this.outside=0;
         if(this.near>1.39&&!this.responded&&t-this.lastResponse>4.8){
           this.express('hover',this.roll(.92,1.02));
           this.total.hover++;this.responded=true;
         }
       }else if(d>1.134){this.outside+=dt;this.near=0}
       else this.near=Math.max(0,this.near-dt*.22);
     }else{this.near=0;this.outside+=dt}
     if(this.outside>.68)this.responded=false;
     const seen=p?(1-smooth(4.7,7.43,age)):0;
     this.attend=ease(this.attend,seen,dt,seen>.6?.111:.42);
     this.close=ease(this.close,close*(1-smooth(3.82,6.3,age)),dt,.26);
     this.px=ease(this.px,p?limit((p.x-1048)/955,-1,1)*seen:0,dt,.65);
     this.py=ease(this.py,p?limit((p.y-590)/590,-1,1)*seen:0,dt,.73);
   }
   natural(dt){
     const t=this.t;
     this.breath+=2*pi*dt/this.period;
     if(this.breath>=2*pi){this.breath-=2*pi;this.period=this.roll(4.45,6.23)}
     if(t>=this.nextBlink){
       this.blink=t;this.total.blinks++;
       this.hold=this.roll(.035,.081);this.speed=this.roll(.82,1.14);
       this.pair=this.show?this.total.blinks===2:this.rand()<.151;
       if(this.pair)this.total.pairs++;
       this.nextBlink=t+this.roll(2.74,6.27)+(this.pair?.56:0);
     }
     if(t>=this.nextNod){
       this.nod=t;this.tilt=(this.rand()>.5?1:-1)*this.roll(.0115,.0238);
       this.stay=this.roll(1.74,3.93);this.nextNod=t+this.roll(9,20.5);
     }
     if(t>this.nextLook){
       this.look=t;this.total.looks++;
       this.linger=this.roll(.35,1.42);this.awayX=(this.rand()<.5?-1:1)*this.roll(3.05,7.73);this.awayY=this.roll(-1.6,2.65);
       this.nextLook=t+this.roll(4.9,10.63);
     }
     if(t>=this.saccade){
       this.small=t;this.sx=this.roll(-1.33,1.34);this.sy=this.roll(-.55,.58);
       this.saccade=t+this.roll(1.36,4.51);
     }
     if(t>this.nextThink&&this.attend<.14&&t-this.blink>.46){
       this.express('thought',this.roll(.56,.87));this.total.thought++;
       if(this.rand()<.43)this.clicks.push({k:'savor',t:t+1.37,n:0});
     }
   }
   perform(dt,opt){
     const t=this.t,amt=opt.motion/100,strength=Math.min(1.06,amt),s=P.rest();
     const env=opt.environment/100;
     s.t=t;s.env=env;s.px=this.px;s.py=this.py;
     s.focus=this.close*.49+this.attend*.14;s.brow=-this.close*.26;
     let a=0,h=0,y=0,twitch=0,squint=0,lookBack=0,reply=0,wink=0,both=0,eyesUp=0;
     const u=t-this.blink;
     let blink=lid(u,this.hold,this.speed);
     if(this.pair)blink=Math.max(blink,lid(u-.363,.037,.858));
     const onset=beat(u,-.19,-.092,-.046,.018);
     const interest=beat(t-this.notice,0,.19,.38,1.1);
     eyesUp+=.031*onset+.071*interest;
     let situation=blink>.3?'blink':this.close>.45?'watching':this.attend>.25?'interested':'idle';
     this.events=this.events.filter(e=>t-e.start<4.84*e.span);
     for(const e of this.events){
       const z=(t-e.start)/e.span,k=e.kind,p=e.power;
       if(z<0)continue;
       // 先忍住笑，再略眯眼，最后抬起一侧嘴角。叠加时取包络的上沿，避免打断上一笔表情。
       const mature=beat(z,.39,1.24,2.46,4.24),ready=beat(z,.02,.32,.49,1.09);
       const strong=['tease','hover','chuckle'].includes(k);
       const complete=beat(z,.11,1.58,2.19,4.51);
       const tilt=k==='watch'||k==='hair'?-1:1;
       const smile=p*mature;
       if(smile>.06||ready>.17)situation=k;
       s.hold=Math.max(s.hold,p*ready);
       s.smile=Math.max(s.smile,smile);
       s.brow=Math.max(s.brow,p*beat(z,.24,1.04,2.25,3.63)-.22*ready);
       const hatch=strong?.46:k==='thought'?.375:k==='forehead'?.32:k==='watch'?.45:.17;
       s.hatch=Math.max(s.hatch,hatch*p*beat(z,.77,1.48,2.336,3.565));
       squint=Math.max(squint,p*beat(z,.29,1.024,2.184,3.77));
       lookBack=Math.max(lookBack,p*beat(z,.153,.91,2.21,3.616));
       eyesUp=Math.max(eyesUp,.073*p*ready);
       h=Math.max(h,complete*p);
       a+=tilt*p*(.0229*complete-.0062*ready);
       y+=p*(-2.2*ready+2.7*complete);
       if(!e.fired&&z>.96){
         e.fired=true;
         if(t-this.laugh>.73&&k!=='plane'){this.laugh=t;this.joy=Math.min(1.12,p*(strong?1.11:.86))}
       }
       if(e.fired){
         const chuckle=p*(beat(z,1.019,1.19,1.21,1.487)+.61*beat(z,1.373,1.534,1.56,1.919));
         reply=Math.max(reply,chuckle);
       }
     }
     this.clicks=this.clicks.filter(e=>t-e.t<2.8);
     for(const e of this.clicks){
       const z=t-e.t,k=e.k;
       if(z<0)continue;
       const poke=['forehead','face','palm','hair'].includes(k);
       if(k==='savor'||k==='chuckle')both=Math.max(both,lid(z-.097,.311,1.46));
       if(k==='book')wink=Math.max(wink,lid(z-.153,.223,1.16));
       if(poke&&e.n<=3){
         const l=k==='forehead'||e.n>=2?lid(z-.04,.138,1.172):k==='palm'?.68*lid(z-.06,.081,1.28):lid(z-.054,.074,1.05);
         both=Math.max(both,l);
         const jerk=beat(z,.033,.161,.19,.568)-.265*beat(z,.378,.628,.68,1.16);
         twitch+=jerk*(k==='forehead'?1:.74);
         if(z<.42)situation='touch';
       }
     }
     if(wink>.1)situation='wink';
     const turn=beat(t-this.nod,0,1.22,this.stay,this.stay+1.88);
     const breathe=sin(this.breath-.19)+.146*sin(this.breath*2+.31);
     const soft=sin(this.breath-.57)+.128*sin(this.breath*2+.36);
     // 侧身吸气先动肩，略晚传到头和托着下颌的手，腰部不跟着浮动。
     s.bx=amt*(.67*breathe-.91*reply-.45*twitch);
     s.by=amt*(-2.89*breathe-1.43*reply+1.73*twitch-.82*this.close);
     s.tilt=amt*limit(.00215*soft+this.tilt*turn+a-.0093*this.close+.0125*twitch+.00224*reply,-.038,.038);
     s.hx=amt*(.62*soft-.48*turn-1.35*this.close+1.08*h+2.3*twitch);
     s.hy=amt*limit(-1.72*soft+y-.96*this.close+2.54*twitch-.82*reply,-6,6);
     s.flight=t-this.flight;
     this.fibres.advance(s,dt,amt,this.phase,twitch,reply);
     // 目光按面部局部轴运动。移开视线先于转头，触发坏笑后逐渐重新看向观众。
     const l=t-this.look;
     let glance=beat(l,0,.123,this.linger,this.linger+.222)*(1-.6*this.close)*(1-.89*h);
     const flight=beat(t-this.flight,.094,.29,1.72,2.53);
     let toX=0,toY=0;
     if(this.aim||flight>0){
       const target=this.aim||{x:1305,y:454};
       const [u,v]=P.toFace(L(target.x,1866,flight),L(target.y,797,flight),s);
       const dx=(u-313)/381,dy=(v-399)/344;
       const inv=1/Math.sqrt(.98+dx*dx+dy*dy);
       toX=dx*13.38*inv;toY=dy*6.12*inv;
     }
     const track=Math.max(flight,this.attend*(1-.83*lookBack));
     const flick=beat(t-this.small,0,.089,.48,1.02)*(1-.58*h);
     const x=L(toX*track,this.awayX,glance)+flick*this.sx+.37*h;
     const z=L(toY*track,this.awayY,glance)+flick*this.sy+1.26*h;
     this.eyesX=ease(this.eyesX,x,dt,this.aim||glance||flight?.043:.136);
     this.eyesY=ease(this.eyesY,z,dt,this.aim||glance||flight?.052:.154);
     s.gx=this.eyesX*strength;s.gy=this.eyesY*strength;
     const closure=Math.max(blink,both);
     const lookDown=.052*s.gy/5.94;
     const lidPos=(d,r)=>L(limit(squint*r-eyesUp+lookDown,-.128,.355),1,d);
     // 低强度仍然能够合眼，零强度严格停在母版。
     const contact=smooth(0,.19,amt);
     s.left=lidPos(Math.max(closure,wink),.223)*contact;
     s.right=lidPos(closure,.263)*contact;
     s.smile=limit(s.smile+.047*reply,0,1.065)*strength;
     s.brow*=strength;s.hatch=Math.min(.46,s.hatch*strength);s.focus*=strength;s.hold*=strength;
     s.notice=t-this.notice;s.interest=this.interest;s.laugh=t-this.laugh;s.joy=this.joy*strength;
     s.flight=t-this.flight;s.flip=t-this.flip;s.mood=situation;
     return s;
   }
   step(seconds,opt=P.options){
     let dt=Math.max(0,seconds);
     if(dt>.051){
       const n=Math.ceil(dt*60);
       for(let i=0;i<n;i++)this.step(dt/n,opt);
       return this.s;
     }
     this.t+=dt;
     this.sense(dt,opt);this.natural(dt);
     const pose=this.perform(dt,opt);
     this.s=P.fade(pose,smooth(0,.93,this.t));
     return this.s;
   }
 }
 P.Actor=Actor;
})(window.ArisuPrint);
