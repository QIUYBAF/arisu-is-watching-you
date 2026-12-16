/* 从 V4 的笔触生成透明原画层。每一层都能单独重绘，不读取平面原图。
   坐标 2096 × 1179。主画幅按 4K 像素栅格对齐；旋转的五官使用转正坐标。 */
(function(P){
 'use strict';
 const W=P.W,H=P.H;
 const density=3840/W;
 P.canvas=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a};
 P.localFace=(x,y)=>{
   const a=Math.PI/3+P.angle,u=(x-300)*P.size,v=(y-400)*P.size;
   const X=194*Math.cos(P.angle)-11*Math.sin(P.angle),Y=194*Math.sin(P.angle)+11*Math.cos(P.angle);
   return [P.position[0]+P.size*X+u*Math.cos(a)-v*Math.sin(a),P.position[1]+P.size*Y+u*Math.sin(a)+v*Math.cos(a)]
 };
 P.sheet=function(wide=0,proof=false){
   const list=[];
   function layer(name,box,kind,draw,axis='world',group='',pivot,scale=density){
     if(proof&&(axis==='body'||axis==='head'))scale*=1.6;
     const [x,y,w,h]=box;
     const u=Math.floor(x*scale),v=Math.floor(y*scale),iw=Math.ceil((x+w)*scale)-u,ih=Math.ceil((y+h)*scale)-v;
     list.push({name,kind,axis,group,pivot:pivot||[x+w*.5,y+h*.5],draw,
       x:u/scale,y:v/scale,w:iw/scale,h:ih/scale,iw,ih,scale});
   }
   layer('paper',[0,0,W,H],'paper',b=>{P.field(b);P.splinters(b)});
   if(wide>0)for(const x of [-wide,W])layer('margin'+x,[x,0,wide,H],'paper',P.field);
   const letters=[
     [1700,92,304,288,1846,241],[1692,388,244,212,1813,492],[1624,68,100,100,1662,143],
     [168,424,252,232,308,549],[124,632,256,216,265,747],[192,864,148,140,277,925]
   ];
   letters.forEach(([x,y,w,h,px,py],i)=>layer('type'+i,[x,y,w,h],'prop',b=>P.printText(b,{i}),'world','type',[px,py]));
   const props=[
     [208,24,316,404,357,204],[612,72,308,128,775,137],[512,112,84,92,553,160.5],[-12,500,140,136,67.5,584],
     [908,20,136,124,988,92.5],[2000,372,144,128,2072,434.5],[1452,1064,84,84,1499,1107],[124,344,80,92,172.5,400.5],
     [172,1000,156,140,270.5,1073.5],[1924,968,168,152,2012,1063],[860,864,820,268,1272.5,994.5],[1524,716,500,344,1779,887]
   ];
   const names=['book','pencil','clipA','listA','listB','noteA','clipB','clipC','noteB','listC','trail','plane'];
   props.forEach(([x,y,w,h,u,v],i)=>{
     if(i===0)layer('bookShade',[209,33,342,378],'prop',P.bookShade,'world','prop',[357,204]);
     if(i===11)layer('airShade',[1513,745,506,350],'prop',P.airShade,'world','prop',[1779,887]);
     layer(names[i],[x,y,w,h],'prop',b=>P.objects(b,{i}),'world','prop',u?[u,v]:null);
   });
   const papers=[[153,567],[532,36],[783,199],[1333,48],[1931,414],[1745,1084],[1155,980],[1222,876],[1597,684],[398,722],[1215,194],[1811,757],[171,166],[1932,1123]];
   papers.forEach(([x,y],i)=>layer('paper'+i,[x-51,y-51,102,102],'prop',b=>P.objects(b,{i:i+12}),'world','small'));
   const art=(name,bounds,motion,paint)=>layer(name,bounds,motion,paint,'body');
   const head=(name,bounds,motion,paint)=>layer(name,bounds,motion,paint,'head');
   const {skirt,lowerHand,cotton,collar,elbow,tie}=P.parts;
   const cast=(name,bounds,dst,source,ink,mask,axis='body')=>{
     layer(name,bounds,dst,ink,axis);
     Object.assign(list[list.length-1],{caster:source,mask});
   };
   const L=P.shadows;
   head('back',[940,76,768,740],'back',P.back);
   art('pleats',[324,604,676,656],'anchor',skirt);
   art('lowerHand',[680,1008,192,252],'other',lowerHand);
   art('cotton',[620,216,740,912],'shirt',cotton);
   art('collar',[848,216,532,588],'collar',collar);
   cast('chinLight',[1040,388,220,296],'collar','head',L.jaw,L.neck);
   cast('curlLight',[972,388,192,280],'collar','curl',L.locks,L.neck);
   art('collarStitch',[980,412,256,288],'collar',L.rim);
   cast('tieLight',[912,692,188,432],'shirt','tie',L.tie,L.tieMask);
   art('tie',[924,664,152,496],'tie',tie);
   cast('armLight',[600,284,336,408],'shirt','sleeve',L.arm,L.shirt);
   cast('palmLight',[832,268,356,432],'collar','joint',L.palm,L.lapel);
   art('sleeve',[456,312,520,336],'sleeve',elbow);
   head('nearLock',[1000,232,200,404],'curl',P.nearLocks);
   head('farLock',[1320,492,172,524],'tress',P.farLocks);
   head('head',[1080,140,508,516],'head',b=>{P.ear(b);P.complexion(b)});
   cast('fringeLight',[1088,152,524,512],'head','bang',P.sunFringe,P.skinMask,'head');
   // 眼睛和唇部逐笔作画，身后的皮肤完整连续。局部透明纸没有裁切旧眼睛。
   const feature=(n,box,fn)=>layer(n,box,'feature',fn,'feature','',null,3.75);
   feature('eyes',[140,346,346,106],P.eyes);
   feature('expression',[226,469,150,120],P.mouth);
   feature('lines',[259,353,119,102],P.hatch);
   head('hand',[840,212,380,416],'joint',P.hand);
   head('bangs',[1120,112,568,516],'bang',P.fringe);
   cast('window',[1316,88,352,432],'bang','gloss',P.luster,P.glintsMask,'head');
   head('strands',[1112,112,572,520],'bang',P.interlace);
   feature('brows',[133,229,363,114],P.brows);
   art('cuff',[768,468,196,180],'wrist',P.coda);
   [[-113,772,252,207],[979,1105,275,201],[1919,595,245,209]].forEach((box,i)=>
      layer('front'+i,box,'prop',b=>P.frontObjects(b,{i}),'world','front'));
   return list;
 };
 P.asMask=d=>({...d,name:d.name+'@matte',draw:d.mask,mask:null});
 P.sources=()=>P.sheet().filter(d=>d.axis!=='feature').flatMap(d=>d.mask?[d,P.asMask(d)]:[d]);
 P.raster=function(d,ss=2){
   const w=d.iw,h=d.ih,a=P.canvas(w*ss,h*ss);
   const c=a.getContext('2d',{willReadFrequently:true,alpha:d.kind!=='paper'});
   c.scale(d.scale*ss,d.scale*ss);c.translate(-d.x,-d.y);
   if(d.axis==='head'||d.axis==='body')P.place(c);
   if(d.axis==='head')P.headAxes(c);
   d.draw(P.pen(c));
   if(ss===1)return a;
   const z=P.canvas(w,h),g=z.getContext('2d',{willReadFrequently:true,alpha:d.kind!=='paper'});
   g.imageSmoothingQuality='high';g.drawImage(a,0,0,w,h);a.width=1;
   return z;
 };
 P.paintFace=function(d,s){
   if(!d.plate){
     d.plate=P.canvas(d.iw,d.ih);
     d.ctx=d.plate.getContext('2d',{willReadFrequently:true});d.b=P.pen(d.ctx);
   }
   const g=d.ctx;
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,d.iw,d.ih);
   g.setTransform(d.scale,0,0,d.scale,-d.x*d.scale,-d.y*d.scale);d.draw(d.b,s);
   return d.plate;
 };
})(window.ArisuPrint);
