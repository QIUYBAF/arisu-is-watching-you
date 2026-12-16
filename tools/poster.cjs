/* 可选。封面和首帧均由公开的笔刷及人偶绘出。 */
'use strict';
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url');
const {app,launch}=require('./browser.cjs');
(async()=>{
 const browser=await launch();
 try {
  const page=await browser.newPage({viewport:{width:3840,height:2160}});
  await page.context().setOffline(true);
  await page.goto(pathToFileURL(path.join(app,'index.html')).href+'?capture&draw');
  const data=await page.evaluate(async()=>{
   const a=await arisu.ready;
   const P=ArisuPrint,c=document.getElementById('art');
   const encode=(w,h,x,y,dx,dy,q)=>{
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
    g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
    g.drawImage(c,x,y,dx,dy,0,0,w,h);
    return canvas.toDataURL('image/jpeg',q).split(',')[1];
   };
   a.show(P.rest());
   const poster=encode(1600,900,0,0,3840,2160,.94);
   const expression={...P.rest(),brow:.23,smile:.51,hatch:.32};
   a.show(expression,{zoom:1.26,x:1261,y:486});
   const preview=encode(720,720,840,0,2160,2160,.955);
   return {poster,preview};
  });
  for(const [name,src] of Object.entries(data))fs.writeFileSync(path.join(app,name+'.jpg'),Buffer.from(src,'base64'));
 } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});