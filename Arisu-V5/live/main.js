/* Web 项目入口。WE 的全局帧率优先，属性可以在画布就绪前分次到达。
   不读取网络、不捕获键盘、不取消桌面鼠标事件，也不含音频。 */
(function(P){
 'use strict';
 const params=new URLSearchParams(location.search),frame=document.getElementById('art');
 const panel=document.body.dataset.preview==='yes';
 const opt={...P.options},max={motion:125,environment:120};
 const pauses=new Set(),single=params.has('capture'),seed=params.has('seed')?Number(params.get('seed')):undefined;
 let engine=0,stage=null,request=0,last=null,due=0,dirty=true,actor=new P.Actor(seed),state=P.rest();
 let demo=null,filmTime=0,snapshot=0,recovering=false;
 const size=()=>{
   const d=Math.min(devicePixelRatio||1,3840/innerWidth,2160/innerHeight);
   const w=Math.max(1,Math.round(d*innerWidth)),h=Math.max(1,Math.round(d*innerHeight));
   if(frame.width!==w||frame.height!==h){frame.width=w;frame.height=h;dirty=true}
 };
 function set(values){
   for(const [k,input] of Object.entries(values||{})){
     if(!Object.prototype.hasOwnProperty.call(opt,k))continue;
     const value=input&&typeof input==='object'?input.value:input;
     if(k==='mouse'){
       opt.mouse=value===true||value==='true'||value===1;
       if(!opt.mouse)actor.leave();
     }else if(k==='fps'&&Number(value)>0)opt.fps=Math.max(1,Math.min(120,Math.round(Number(value))));
     else if(k in max&&Number.isFinite(+value))opt[k]=Math.max(0,Math.min(+value,max[k]));
   }
   dirty=true;due=0;wake();
 }
 function cap(){return Math.min(opt.fps,engine>0?engine:Infinity)}
 function wake(){
   if(!request&&stage&&!pauses.size&&!single)request=requestAnimationFrame(loop);
 }
 function pause(name,flag){
   if(flag){
     pauses.add(name);if(request)cancelAnimationFrame(request);request=0;
   }else pauses.delete(name);
   due=0;last=null;wake();
 }
 window.wallpaperPropertyListener={
   applyGeneralProperties(value){
     if(value?.fps!==undefined){engine=Number(value.fps)||0;due=0;wake()}
   },
   applyUserProperties:set,
   setPaused(v){pause('host',v)}
 };
 function show(pose,cam){
   state=pose;stage.render(pose,cam);
 }
 function draw(dt){
   if(demo){
     filmTime+=dt;
     const shot=demo.at(filmTime);
     show(shot.s,shot.cam);
     if(api.frame)api.frame(shot,stage.view);
   }else{
     show(actor.step(dt,opt));
     if(api.frame)api.frame(null,stage.view);
   }
   if(api.measure)api.measure(performance.now(),state);
 }
 function loop(now){
   request=0;
   if(pauses.size)return;
   const interval=1000/cap();
   if(now+.64>=due||dirty){
     const dt=last===null?0:Math.min(.118,Math.max(0,(now-last)/1000));
     if(!due||now>due+interval*1.3)due=now;
     due+=interval;last=now;
     draw(dt);dirty=false;
   }
   if(opt.motion>0||opt.environment>0||demo)wake();else{last=null;due=0}
 }
 function input(kind,ev){
   if(!stage||pauses.size||!opt.mouse||demo||single||ev.target!==frame)return;
   const [x,y]=stage.world(ev.clientX,ev.clientY);
   if(kind==='move')actor.move(x,y);
   if(kind==='down'&&ev.button===0)actor.down(x,y);
 }
 function preview(movie){
   demo=movie;filmTime=0;actor=new P.Actor(seed);last=null;due=0;
   if(stage)draw(0);wake();
 }
 const api=window.arisu={
   config:opt,configure:set,cap,hold:f=>pause('local',f),preview,show,
   get stage(){return stage},get actor(){return actor},get state(){return state},
   get paused(){return pauses.has('local')},get playing(){return !!demo},
   get time(){return filmTime},frame:null,measure:null
 };
 frame.addEventListener('mousemove',e=>input('move',e),{passive:true});
 frame.addEventListener('mousedown',e=>input('down',e),{passive:true});
 frame.addEventListener('mouseleave',()=>actor.leave(),{passive:true});
 frame.addEventListener('touchstart',e=>{
   const q=e.changedTouches[0];
   if(q)input('move',{target:frame,clientX:q.clientX,clientY:q.clientY});
 },{passive:true});
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden)actor.leave();pause('hidden',document.hidden);
 });
 window.addEventListener('resize',()=>{
   size();
   if(stage&&!recovering){if(demo)draw(0);else show(state);wake()}
 });
 frame.addEventListener('webglcontextlost',e=>{
   e.preventDefault();pause('gpu',true);recovering=true;document.body.classList.remove('loaded');
 });
 frame.addEventListener('webglcontextrestored',async()=>{
   try{
     stage=await P.stage(frame,{capture:single,redraw:true});draw(0);
     document.body.classList.add('loaded');recovering=false;pause('gpu',false);
   }catch(e){console.error(e)}
 });
 async function start(){
   size();
   const prepared=await P.stage(frame,{cpu:params.has('cpu'),capture:single,redraw:params.has('draw')});
   stage=prepared;show(P.rest());
   document.body.classList.add('loaded');
   api.openMs=Math.round(performance.now());
   if(document.hidden)pauses.add('hidden');
   wake();
   return api;
 }
 api.ready=new Promise((resolve,reject)=>{
   const run=()=>start().then(resolve).catch(err=>{
     console.error(err);
     if(panel)document.body.classList.add('failed');
     reject(err);
   });
   if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run,{once:true});else run();
 });
})(window.ArisuPrint);