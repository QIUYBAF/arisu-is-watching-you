/* 05 / 学生会的午后。把版心当成一张摊开的大幅格纸，
   尺线的远近变化和左右露出的封皮沿同一组曲线展开。 */
(function(P){
 'use strict';
 function tintDots(b,x,y,rx,ry,angle,step,tint,strength=.196){
   b.move(x,y,()=>{
     const plate=new Path2D();
     for(let i=-Math.floor(rx/step);i<=rx/step;i++){
       for(let j=-Math.floor(ry/step);j<=ry/step;j++){
         const u=i*step,v=(j+(i%2)*.5)*step;
         const r=1-(u/rx)**2-(v/ry)**2;
         if(r<=0)continue;
         const d=step*(.033+strength*Math.pow(r,.57));
         plate.moveTo(u+d,v);plate.arc(u,v,d,0,2*Math.PI);
       }
     }
     b.f(tint,plate);
   },angle);
 }
 function field(b,view){
   const {c,f,s,l,p,clip,move,dash,save}=b;
   c.fillStyle=l(110,157,2061,926,'#ffd9c3','#f9c7ce','#debff0','#ffd6d5');
   c.fillRect(-800,-800,3900,3000);
   // 书缝反折，留出干净的低密度边栏
   const leaf='M342 -244 C68 323 54 850 80 1361 H1594 Q2103 784 2141 -243Z';
   const edge='M342 -244 C68 323 54 850 80 1361 M1594 1361 Q2103 784 2141 -243';
   const margins='M280 -244 C4 322 -9 859 15 1361 M1664 1361 Q2165 784 2206 -243';
   f('#fa9cb8','M-218 590 L-1 184 L270 -135 H97 L-298 486Z');
   f('#fde8d8','M1828 1312 L2258 862 L2273 629 L1661 1314Z');
   f('#fc9bb2','M1940 1287 L2128 1004 L2253 1013 L1911 1362Z');
   s('#fff9e8',85,edge);
   s('#f2a0b0',64,edge);
   s('#855d8e85',2.1,margins);
   s('#fff5db',4,margins);
   dash('#fff7edbd',7,margins,1.9,29);
   f(l(429,42,710,1175,'#dbf9f1',[.27,'#c9f8f1'],[.67,'#9beee8'],'#7fdfdb'),leaf);
   clip(leaf,()=>{
     f(l(292,149,1325,499,'#fbffdba9','#f6fff35a','#e0fff440'),
       'M-140 440 L775 -154 L1182 -160 L-118 698Z');
     f('#f9fff43a','M-33 728 L1282 -151 L1324 -147 L-42 796Z');
     f(l(901,1018,2064,308,'#51c5cd45','#61dbd435','#adede94c'),
       'M229 1335 L2250 10 L2281 361 L793 1350Z');
     f(l(1534,737,2024,935,'#e7faf032','#b8f5ec8c'),
       'M941 1319 L2206 454 L2216 815 L1291 1370Z');
     f('#efffdb38','M1126 -60 L1741 895 L2276 701 L1801 -136Z');
     // 两组带轻微弧度的格线，转折只服从纸面，不跟随人物
     const rules='M778 -141 Q410 556 310 1318 M1240 -143 Q1051 434 742 1298 M1765 -161 Q1581 576 1237 1291 M2132 -140 Q2051 639 1652 1321 M-171 238 Q719 932 1808 1326 M-160 843 Q325 1231 762 1340 M-103 -74 Q936 365 2167 1123 M464 -217 Q1490 174 2222 829 M1332 -169 Q1968 167 2190 528';
     s('#2b89955d',2.1,rules);
     move(1.5,1.62,()=>s('#f7fff780',1.16,rules));
     tintDots(b,318,713,224,383,.34,9.4,'#fffde891');
     tintDots(b,1863,344,232,363,.31,9.5,'#fef7dcb1');
     tintDots(b,726,38,255,147,-.28,8.4,'#31bcc845',.17);
     tintDots(b,1481,1037,432,158,-.51,9.3,'#44b1ba54',.164);
     tintDots(b,96,1189,266,79,-.43,11,'#fff6cc53',.154);
     // 从画面两端切进来的弧形刻度，避免过多圆形装饰
     const arc='M-14 836 C71 1307 917 1421 1838 810 M1185 103 Q1823 -82 2191 494';
     s('#fbfff340',31,arc);
     s('#fbfff0b8',2.14,arc);
     save(()=>{
       c.lineCap='butt';
       dash('#fcffef9c',13,arc,1.25,17.2);
       dash('#fcffeea8',25,arc,1.82,90.43);
     });
     p('#fff4c5',1.98,[1151,121,1497,-3,1876,47,2027,294],.21,.03);
     p('#ffffe87d',6.21,[79,393,222,343,369,183,501,82],.06,.02);
   });
   s('#467485b0',2.5,edge);
   // 封面边线上的油墨和纸张白芯
   move(-5,0,()=>s('#fffae2d4',1.7,edge));
   const line='M249 -109 C-6 458 -1 868 9 1245 M1721 1314 Q2142 743 2195 -100';
   s('#c4678c64',2.6,line);
 }
 function splinters(b){
   const {f,p,move,s,star}=b;
   // 数量很少的印刷符号，横竖边都在格纸方向上
   function cross(x,y,z,col,a){
     move(x,y,()=>f(col,'M-3 -13 H3 V-3 H13 V3 H3 V13 H-3 V3 H-13 V-3 H-3Z'),a,z);
   }
   cross(216,407,.87,'#fffbde',.51);
   cross(764,51,.52,'#ffffff',.11);cross(1864,636,.89,'#fff8cf',.21);
   cross(1167,1053,.71,'#fffbf1',.36);
   f('#8392cb','M483 76 L498 54 L518 81Z M1653 1080 L1681 1096 L1659 1107Z');
   f('#ffd974','M1113 78 L1130 56 L1146 76Z M333 960 L351 935 L353 969Z');
   f('#fc91ad','M156 921 L180 907 L186 937Z');
   star(1518,1073,18,'#fff6cf',.36,.77);
   star(1182,952,11,'#fff7dc',.27,.67);
 }
 P.field=field; P.splinters=splinters;
})(window.ArisuPrint);
