'use strict';
// npm test 测 dist。也可将已解压、带 project.json 的文件夹作为命令行参数传入。
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {launch,root,files,out}=require('./browser.cjs');
const dir=path.resolve(process.argv[2]||out);
async function run(){
 const meta=JSON.parse(fs.readFileSync(path.join(dir,'project.json'),'utf8'));
 assert.equal(String(meta.type).toLowerCase(),'web');assert.equal(meta.file,'index.html');
 for(const file of files)assert.ok(fs.statSync(path.join(dir,file)).size>0,file);
 const br=await launch(),errors=[],net=[];
 try{
  const p=await br.newPage({viewport:{width:1920,height:1080}});
  await p.context().setOffline(true);
  p.on('pageerror',err=>errors.push(err.message));
  p.on('request',req=>{if(/^https?:/.test(req.url()))net.push(req.url())});
  p.on('requestfailed',req=>errors.push(req.url().split('/').pop()));
  await p.goto(pathToFileURL(path.join(dir,meta.file)).href+'?seed=55');
  await p.waitForFunction(()=>!!window.arisu?.stage,null,{timeout:90000});
  const info=await p.evaluate(()=>({mode:arisu.stage.mode,cache:arisu.stage.stat.cache,start:arisu.openMs,loads:arisu.stage.stat.loads}));
  console.log('offline',info);
  const move=(x,y)=>p.mouse.move(x*1920/2096,y*1080/1179);
  const click=async(x,y,k)=>{
   await move(x,y);await p.mouse.down();await p.mouse.up();
   assert.equal(await p.evaluate(()=>arisu.actor.lastKind),k);
   await p.waitForTimeout(240);
  };
  await move(1260,566);
  await p.waitForFunction(()=>arisu.state.hatch>.24,null,{timeout:13000});
  await click(1410,345,'forehead');
  await click(360,198,'book');await click(1820,872,'plane');
  await click(272,732,'chuckle');await click(1827,307,'watch');
  await p.evaluate(()=>{
   const h=wallpaperPropertyListener;
   h.applyGeneralProperties({fps:48});h.applyUserProperties({mouse:{value:false},fps:{value:'30'}});
  });
  await click(300,680,'watch');
  assert.equal(await p.evaluate(()=>arisu.cap()),30);
  await p.evaluate(()=>wallpaperPropertyListener.setPaused(true));
  const t=await p.evaluate(()=>arisu.actor.t);
  await p.waitForTimeout(230);assert.equal(await p.evaluate(()=>arisu.actor.t),t);
  await p.evaluate(()=>{
    const h=wallpaperPropertyListener;
    h.applyGeneralProperties({fps:60});h.applyUserProperties({mouse:{value:true},fps:{value:'60'}});h.setPaused(false);
  });
  await p.waitForFunction(t=>arisu.actor.t>t+.09,t);assert.equal(await p.evaluate(()=>arisu.cap()),60);
  await p.setViewportSize({width:3840,height:2160});
  await p.waitForFunction(()=>arisu.stage.canvas.width===3840);
  assert.equal(await p.evaluate(()=>arisu.stage.canvas.height),2160);
  await p.mouse.click(655,392);assert.equal(await p.evaluate(()=>arisu.actor.lastKind),'book');
  await p.setViewportSize({width:1280,height:720});
  await p.addScriptTag({path:path.join(root,'preview','reel.js')});
  const reel=await p.evaluate(()=>{
    const r=new ArisuPrint.Reel(),a=r.at(0),frames=Array.from({length:2159},(_,i)=>r.at((i+1)/60)),b=frames.at(-1),c=r.at(36);
    const ok=frames.every(o=>Object.values(o.s).every(x=>typeof x!=='number'||Number.isFinite(x)));
    const glue=JSON.stringify(a.s)===JSON.stringify(b.s)&&JSON.stringify(a.s)===JSON.stringify(c.s);
    return {ok,glue,blink:frames.some(o=>o.s.left>.92),plane:frames.some(o=>o.s.flight<.02)};
  });
  console.log('real input, 4K, suspend/resume, 36 s',reel);
  assert.ok(Object.values(reel).every(Boolean));assert.deepEqual(net,[]);assert.deepEqual(errors,[]);
 } finally{await br.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});