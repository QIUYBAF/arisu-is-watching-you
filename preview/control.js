/* 浏览器独立预览的控制面板。正式壁纸不加载此文件。 */
(function(P,A){
 'use strict';
 const $=id=>document.getElementById(id),pane=$('controls'),button=$('switch');
 const arrow=$('cursor'),g=arrow.getContext('2d');
 const storage='arisu.preview.v5',params=new URLSearchParams(location.search);
 let timer=0;
 const flash=(ms=2300)=>{
   document.body.classList.add('reveal');clearTimeout(timer);
   timer=setTimeout(()=>document.body.classList.remove('reveal'),ms);
 };
 function toggle(open=pane.hidden){
   pane.hidden=!open;
   button.setAttribute('aria-expanded',String(open));
   if(open){A.actor.leave();sync()}
   else{document.activeElement.blur();document.body.classList.remove('reveal')}
 }
 function sync(){
   const cfg=A.config;
   for(const k of ['motion','environment','fps'])$(k).value=cfg[k];
   $('pctA').textContent=cfg.motion+'%';$('pctB').textContent=cfg.environment+'%';
   $('mouse').checked=cfg.mouse;
   $('demo').querySelector('span').textContent=A.playing?'回到交互':'循环演示';
   $('pause').querySelector('span').textContent=A.paused?'继续':'暂停';
   $('inputs').disabled=A.playing;$('reset').disabled=A.playing;
   $('hint').textContent=A.playing?'36 秒循环演示中。按 D 回到鼠标互动，按空格暂停细看。':
      '在脸旁停留片刻，或轻点额头。试试左上角的笔记本和右下角的纸飞机。';
   if(A.stage)$('size').textContent=A.stage.canvas.width+' × '+A.stage.canvas.height+'  ·  '+A.stage.mode;
 }
 function change(patch){
   A.configure(patch);
   try{localStorage.setItem(storage,JSON.stringify(A.config))}catch(e){}
   sync();
 }
 function movie(on){
   A.hold(false);A.preview(on?new P.Reel():null);
   document.body.classList.toggle('movie',on);
   sync();toggle(false);button.blur();
 }
 function still(){
   A.hold(!A.paused);sync();if(document.activeElement===$('pause'))$('pause').blur();
 }
 async function full(){
   try{
     if(document.fullscreenElement)await document.exitFullscreen();
     else await document.documentElement.requestFullscreen();
     toggle(false);
   }catch(e){$('hint').textContent='当前浏览器限制了全屏，可以使用 F11。'}
 }
 A.frame=(shot,view)=>{
   if(!shot)return;
   const z=A.stage.canvas;
   if(z.width!==arrow.width||z.height!==arrow.height){arrow.width=z.width;arrow.height=z.height}
   g.clearRect(0,0,arrow.width,arrow.height);
   P.drawCursor(g,shot,z.width,z.height,view);
 };
 for(const k of ['motion','environment','fps','mouse']){
   $(k).addEventListener('input',()=>change({[k]:k==='mouse'?$(k).checked:$(k).value}));
 }
 $('reset').onclick=()=>change(P.options);
 $('close').onclick=()=>toggle(false);
 button.onclick=()=>toggle();
 $('pause').onclick=still;$('demo').onclick=()=>movie(!A.playing);$('screen').onclick=full;
 addEventListener('resize',sync);
 addEventListener('pointermove',e=>{
   if(pane.hidden&&e.clientX<186&&e.clientY>innerHeight-93)flash(1803);
 },{passive:true});
 addEventListener('pointerdown',e=>{if(!pane.hidden&&!pane.contains(e.target)&&!button.contains(e.target))toggle(false)});
 addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
   if(e.code==='Escape'){if(!pane.hidden)toggle(false);else if(A.playing)movie(false);return}
   if(e.code==='KeyM'){toggle();return}
   if(e.code==='KeyD'){movie(!A.playing);return}
   if(e.code==='KeyF'){full();return}
   if(e.code==='Space'&&!e.target.closest('button,select,input')){e.preventDefault();still()}
 });
 if(!params.has('capture')&&!params.has('defaults')){
   try{const prefs=JSON.parse(localStorage.getItem(storage));if(prefs)A.configure(prefs)}catch(e){}
 }
 A.ready.then(()=>{
   sync();
   if(params.has('capture')){button.hidden=true;button.style.display='none';return}
   if(params.has('demo'))movie(true);
   else flash(3450);
 }).catch(()=>{document.body.classList.add('failed')});
})(window.ArisuPrint,window.arisu);
