/* ===== Phase111：ホームの「育てる」カードに、日替わりの一言（2026-12-03 Yuta）=====
   要望：ホームに村・仲間が出ているが説明がなく、なぜトップにあるのか分からない。
         「頑張れば成長します」のような注釈を日ごとに変えて入れてほしい。ただしうるさくならないように。
   作り：カードの「今日 +N」の横に、小さな灰色の文字で1行だけ。行は増やさない（ホームは1画面の決まり）。
         日付で順番に入れかわる。長すぎるときは「…」で切る（全文はカードの読み上げ用ラベルに入れる）。
   点の決まり（phase85_grow）：1問1点・覚えた単語1語3点・勉強した日10点・文法の章を読むと5点。
   村の物は力（レベルの進み）に合わせて増える（phase110_village）。 */
var P111_NOTES=[
  "勉強した分だけ村が育つ",
  "1問解くと1点、仲間が育つ",
  "覚えた単語は1語3点",
  "毎日続けると1日10点",
  "文法の章を読むと5点",
  "力がつくと村に新しい物",
  "村の物はみんな単語つき"
];
function p111Note(){
  var k="";try{k=todayKey();}catch(_){k=new Date().toISOString().slice(0,10);}
  var d=Math.floor(Date.parse(k+"T00:00:00Z")/864e5)||0;
  return P111_NOTES[((d%P111_NOTES.length)+P111_NOTES.length)%P111_NOTES.length];
}
if(typeof pGrCard==="function"){
  var _p111Card=pGrCard;
  pGrCard=function(){
    var h=String(_p111Card.apply(this,arguments));
    try{var n=p111Note(),m=h.match(/<span class="pgr-today[^"]*">[^<]*<\/span>/);
      if(m){h=h.replace(m[0],'<span class="pgr-trow">'+m[0]+'<span class="pgr-note">'+esc(n)+'</span></span>');
        h=h.replace('aria-label="育てるモードを開く"','aria-label="育てるモードを開く。'+esc(n)+'"');}
    }catch(_){}
    return h;
  };
}
(function(){
  var css='.pgr-trow{display:flex;flex-wrap:wrap;align-items:baseline;column-gap:8px;row-gap:2px;min-width:0}.pgr-trow .pgr-today{flex:0 0 auto}'+
    '.pgr-note{flex:1 1 11.5em;min-width:0;font-size:11.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}';
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
