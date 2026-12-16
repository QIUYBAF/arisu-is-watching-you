/* 手写拟声字。「ジッ」两短笔近横，末笔从左下提起。
   「ふふっ」四笔转肩，小假名分别按平假名和片假名处理。 */
(function(P){
  'use strict';
  const ji=[
    'M-97 -93 Q-51 -100 8 -86 L4 -52 Q-42 -65 -93 -57 Q-99 -75 -97 -93Z',
    'M-112 -23 Q-74 -31 -19 -18 L-25 17 Q-67 4 -108 12Z',
    'M-85 83 C-7 78 68 28 98 -48 Q114 -39 130 -22 C94 69 9 115 -78 127 Q-86 108 -85 83Z',
    'M37 -119 Q57 -108 76 -85 L61 -69 L21 -104Z',
    'M67 -144 Q88 -131 106 -109 L91 -93 L51 -129Z'
  ];
  const katakana=[
    'M-100 -61 Q-70 -35 -56 -4 L-85 12 Q-100 -19 -123 -42Z',
    'M-35 -91 Q-7 -65 3 -28 L-29 -16 Q-36 -44 -60 -76Z',
    'M67 -100 L103 -97 C110 -7 58 75 -39 100 Q-50 87 -59 67 C24 45 67 -21 67 -100Z'
  ];
  const fu=[
    'M-43 -120 C-19 -120 18 -112 48 -98 L45 -74 L14 -56 L-8 -64 L6 -77 Q-25 -86 -52 -88Z',
    'M-10 -36 L15 -17 Q-3 -5 12 7 C35 23 52 39 48 65 C43 99 3 110 -55 91 L-49 58 C-6 74 12 67 10 53 C9 42 -14 32 -24 16 Q-43 -9 -10 -36Z',
    'M-88 7 Q-74 11 -57 19 Q-70 61 -104 84 L-132 60 Q-102 38 -88 7Z',
    'M77 -1 Q118 22 132 62 L97 77 Q85 42 56 25Z'
  ];
  const hiragana=['M-108 -47 C-45 -75 43 -88 68 -37 C92 17 55 78 -50 83 L-57 49 C11 48 49 18 34 -19 C20 -47 -38 -38 -99 -11 Q-106 -30 -108 -47Z'];
  // 四枚印版按形状共用轮廓、侧面和一道斜切的亮面。笔形由手绘曲线给出。
  function glyph(b,strokes,tone,small){
    const {c,f,s,l,p,move,save,clip,star,dash}=b;
    const q=new Path2D(strokes.join(' '));
    const rose=tone==='rose', ink=tone==='ink', cream=tone==='vanilla'||tone==='peach';
    const face=rose?l(0,-92,0,98,'#ffb3bd','#ff92ad','#ff7d9d'):
      ink?l(-60,-90,21,120,'#8976be','#6557a4','#5d4e98'):
      tone==='peach'?l(12,-104,-7,102,'#ffe8d9','#ffd0c8','#ffb0b7'):cream?l(0,-83,0,105,'#fffcdb','#fffbd7','#fff7ab'):
      l(-75,-76,52,103,'#fff688','#ffef56','#ffe23e');
    const wall=rose?l(-71,-45,24,108,'#ba649a','#a366aa','#885bab'):
      ink?l(-89,-75,44,90,'#b892d9','#e8a4ca','#e995b7'):
      cream?l(-101,-70,27,140,'#c889a8','#b57ab2','#987ab4'):
      l(-65,-79,50,108,'#fbb25b','#ef8a62','#e27271');
    const rim=rose?'#86436b':ink?'#543170':cream?'#8f5a82':'#ad5b57';
    const side=r=>{move(-4.6*r,10*r,()=>{s(wall,4.1,q);f(wall,q)})};
    const paper='#fffef0';
    move(-5,10,()=>{s(paper,16,q);f(paper,q)});
    s(paper,16,q);
    move(-4.7,10.4,()=>s(rim,5,q));
    for(let j=9;j>0;j--)side(j/9);
    s(rim,4.1,q); f(face,q);
    clip(q,()=>{
      f(ink?'#fcd9e43c':'#fffee344','M-156 -11 L14 -129 L101 -113 L-137 30Z M-74 94 L164 -55 L151 -29 L-53 98Z');
      move(1.7,2.7,()=>s('#fffdefbd',3.73,q));
      move(-.6,-1.2,()=>s(ink?'#5f447b9e':'#b153553d',1.62,q));
    });
    if(strokes===ji){
      p('#fffdeb',2.32,[-64,91,-24,87,18,64,41,48],.79,.02);
      p('#fffdeb',1.93,[-84,-83,-68,-85,-41,-84,-28,-83],.5,.01);
    }else if(strokes===fu){
      p('#fffdec',2.08,[-40,-113,-29,-113,-8,-111,9,-105],.93,.02);
      p('#fffdec',2.23,[-16,10,3,32,22,40,12,59],.1,.05);
    }
  }
  function watch(b,view){
    const {move,f,p,s,l}=b;
    if(view.i===0)move(1846,241,()=>glyph(b,ji,view.eyesColor||'lemon'),.272,1.008);
    if(view.i===1)move(1813,492,()=>glyph(b,katakana,view.eyesColor||'lemon',true),.181,.813);
    // 视线方向的短促顿笔
    if(view.i===2)move(1662,154,()=>{
      f('#ff778d','M-22 -34 L-13 -88 L-1 -87 L-13 -33Z M-3 -27 L23 -73 L36 -65 L6 -21Z M16 -7 L48 -36 L58 -25 L20 -2Z');
      p('#fff4a5',2.44,[25,-65,19,-53,13,-43,9,-35],.67,.02);
    },-.09,.8);
  }
  function chuckle(b,view){
    const {move,f,p}=b, color=view.laughColor||'peach';
    if(view.i===3)move(308,549,()=>glyph(b,fu,color),.244,.778);
    if(view.i===4)move(265,747,()=>glyph(b,fu,color),.127,.724);
    if(view.i===5)move(277,925,()=>glyph(b,hiragana,color,true),-.24,.541);
    if(view.i!==4)return;
    p('#fffedc',3.4,[175,712,150,704,153,672,172,658],.14,.72);
    p('#9b77b6',6.4,[172,704,157,694,164,673,174,667],.44,.53);
    p('#a479bd',4.1,[151,706,139,692,142,679,146,672],.17,.62);
  }
  P.printText=function(b,view){
    if(view.manga===false)return;
    watch(b,view);
    if(view.laugh!==false)chuckle(b,view);
  };
})(window.ArisuPrint);
