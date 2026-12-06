/* ===== PHASE120 「覚えた」の数え方と、できてきた単語の軽い確認（2026-12-06 Yuta） =====
   Yuta：「できるようになってきた単語は4択じゃなくて、音を聞いて答えるだけ、単語を出して分かるか分からないかを選ぶだけに。
          それが最終的に覚えたかどうかの判定。1回ではダメで、何回か答えられると覚えた、というロジックに」
   いままで：どこかで1回正解すると、すぐ「覚えた」（phase47 の p47Known）に入っていた（レッスン初日でも）。
   これから：
     ・初めて習った日の正解は数えない（その日のうちは誰でも覚えている）
     ・数えるのは1日1回（その日の最初の答え）。同じ日に何度正解しても1回
     ・段階（progress[id].mk.n）：
         0 … 練習中。4択で出す
         1 … 別の日に4択（またはレッスン・カード）で正解 → ここから「軽い確認」に変わる
         2 … 軽い確認①「見て分かる？」（ロシア語を見て意味が分かる）で分かった
         3 … 軽い確認②「聞いて分かる？」（音だけで意味が分かる）で分かった
         4 … 軽い確認③「日本語から言える？」（日本語を見てロシア語が出てくる）で分かった → 「覚えた」
       別々の日に、まちがえずに続けて分かったときだけ進む。分からなかったら 0 に戻る（4択から）
     ・「覚えた」の単語も復習の時期には軽い確認で出る。分からなかったら「覚えた」から外れる（前からの決まりと同じ）
     ・前のやり方ですでに「覚えた」に入っている単語はそのまま（数が急に減らないように）。次の確認で分からなければ外れる
     ・「分かる」を押したら答えを見せて、合っていたか自分で確かめる（「ちがってた」を押せる）。自己申告だけだと甘くなりやすいため
   保存：progress[id].mk = {n:段階, d:最後に数えた日, f:初めて習った日, c:1（新しい数え方で覚えた）}
         progress（クラウドの prog 文書）にそのまま入る。古い版のアプリはこの項目を読まずに無視するので、前の記録はそのまま読める
   設定：settings.p120 = {off:1}（軽い確認を使わず、いつも4択にする。数え方は変わらない） */
var P120_NEED=4; /* 「覚えた」に必要な段階（4択1回＋軽い確認3回）。ここを変えれば回数が変わる */
function p120Set(){if(!settings.p120||typeof settings.p120!=="object")settings.p120={};return settings.p120;}
function p120On(){return !p120Set().off;}
function p120Mk(id){var p=progress[id];return (p&&p.mk&&typeof p.mk==="object")?p.mk:null;}
function p120N(id){var m=p120Mk(id);return m?(m.n|0):0;}

/* ---- 数える：answer（単語カード・4択・レッスンの終わり）を包む ---- */
var _p120Answer=answer;
answer=function(id,kind){
  var p0=progress[id],wasNew=!p0||p0.status==="new",wasKnown=false,lastDay=null;
  try{wasKnown=!!p47Known[id];}catch(_){}
  try{if(p0&&p0.lastReviewed)lastDay=todayKey(new Date(p0.lastReviewed));}catch(_){}
  var r=_p120Answer.apply(this,arguments);
  try{p120Count(id,kind,wasNew,wasKnown,lastDay);}catch(_){}
  return r;
};
function p120Count(id,kind,wasNew,wasKnown,lastDay){
  var p=progress[id];if(!p||!WMAP[id])return;
  var t=todayKey(),m=p.mk;
  /* この版に変わる前の記録しかない単語：今日すでに答えていたら、今日はもう数えたことにする（同じ日に二重に数えない） */
  if(!m||typeof m!=="object"){m=p.mk={n:0};if(lastDay===t)m.d=t;}
  if(wasNew){m.f=t;m.n=0;m.d=t;}                            /* 初めて習った日：数えない */
  else if(kind==="no"){m.n=0;m.d=t;delete m.c;}              /* 分からなかった：最初から */
  else if(kind==="maybe"){if((m.n|0)>=P120_NEED)m.n=P120_NEED-1;m.d=t;delete m.c;} /* うろ覚え（カードの自己採点）：進めない。覚えた単語はあと1回に */
  else if(m.d!==t&&m.f!==t){m.n=(m.n|0)+1;m.d=t;}           /* 別の日の最初の正解だけ1つ進む */
  /* 「覚えた」の判定（phase47 は正解で入れ・まちがいで外す。正解のときだけここで上書きする） */
  if(kind==="ok"){
    if((m.n|0)>=P120_NEED){p47Known[id]=1;m.c=1;}
    else if(!wasKnown)delete p47Known[id]; /* まだ回数が足りない。前から覚えていた単語はそのまま */
    try{p47SaveKnown();}catch(_){}
  }
  try{saveAll();}catch(_){}
}

/* ---- 出題：できてきた単語は軽い確認にする ---- */
function p120Light(s,id){
  if(!p120On()||!s||s.origin==="levelTest"||settings.p52Mode!=="quiz")return false;
  return p120N(id)>=1||p47IsKnown(id);
}
/* どの確認にするか：段階で順番に（見る→聞く→言う）。覚えた単語は日ごとに入れかえる */
function p120Kind(id){
  var n=p120N(id),k,d=settings.p60Dir||"mix",canHear=!!window.speechSynthesis&&!(typeof nsOn==="function"&&nsOn());
  if(n>=P120_NEED||(p47IsKnown(id)&&n<1))k=["see","hear","say"][(p50Hash(id+todayKey()))%3];
  else k=n<=1?"see":n===2?"hear":"say";
  if(d==="ja2ru")k="say";                       /* 出題の向き「日本語→外国語」だけのとき */
  else if(d==="ru2ja"&&k==="say")k=canHear?"hear":"see"; /* 「外国語→日本語」だけのとき */
  if(k==="hear"&&!canHear)k="see";
  return k;
}
var _p120Make=p52Make;
p52Make=function(s){
  var q=_p120Make(s);
  try{if(q&&q.type!=="intro"&&p120Light(s,q.id))return {id:q.id,type:"chk",k:p120Kind(q.id),st:0,pick:null,opts:[q.id],at:Date.now()};}catch(_){}
  return q;
};

/* 「覚えたまで ●●○○ あと2回」 */
function p120Dots(id){
  var n=Math.min(P120_NEED,p120N(id)),known=p47IsKnown(id),m=p120Mk(id),h='';
  if(known&&(n>=P120_NEED||!(m&&m.c)))return '<div class="p120-prog known">「覚えた」の単語です。分からなければ「覚えた」から外れます</div>';
  for(var i=0;i<P120_NEED;i++)h+='<i class="'+(i<n?"on":"")+'"></i>';
  return '<div class="p120-prog"><span>覚えたまで</span><span class="p120-dots" aria-label="'+n+' / '+P120_NEED+'">'+h+'</span><span>あと'+(P120_NEED-n)+'回</span></div>';
}
/* 「合ってた」を押したらどうなるか（押す前に正直に見せる） */
function p120After(id){
  var m=p120Mk(id)||{},t=todayKey(),n=m.n|0;
  if(m.d===t||m.f===t)return "今日はもう数えました。続きは次の日の確認で数えます";
  if(p47IsKnown(id)&&(n>=P120_NEED||!m.c))return "このまま「覚えた」に残ります";
  if(n+1>=P120_NEED)return "合っていたら、この単語は「覚えた」になります";
  return "合っていたら、覚えたまで あと"+(P120_NEED-n-1)+"回（別の日に）";
}
var P120_LAB={see:"見て、意味が分かる？",hear:"聞いて、意味が分かる？",say:"日本語から言える？"};
function p120Html(s,q){
  var w=WMAP[q.id],fav=progress[q.id]&&progress[q.id].favorite,word=w.accent||w.word;
  var h='<div class="p52 p120">'+p52Header(s),bar='';
  try{if(typeof p103NsBar==="function")bar=p103NsBar();}catch(_){}
  h+=bar+'<div class="p52-card">'+'<button type="button" class="p52-bm'+(fav?" on":"")+'" data-act="fav" data-val="'+q.id+'" aria-label="ブックマーク">'+p47Icon("bookmark",20)+'</button>';
  h+='<div class="p52-tag">'+P120_LAB[q.k]+'</div>';
  if(q.st===0){
    if(q.k==="see")h+='<div class="p52-q">'+esc(word)+'</div><button type="button" class="p52-spk big" data-act="say" data-say="'+esc(word)+'" aria-label="聞く">'+P52_SPK+'</button>';
    else if(q.k==="hear")h+='<button type="button" class="p52-listen" data-act="say" data-say="'+esc(word)+'">'+P52_SPK.replace('width="20" height="20"','width="40" height="40"')+'<span>もう一度聞く</span></button>';
    else h+='<div class="p52-q ja">'+esc(p52Short(w.meaning))+'</div><div class="p120-hint">'+esc(p47L().name)+'で、声に出すか頭の中で言ってみてください</div>';
    h+=p120Dots(q.id)+'</div>';
    h+='<div class="p52-foot"><div class="p120-two"><button type="button" class="p120-b no" data-act="p120k" data-val="0">分からない</button><button type="button" class="p52-next p120-b" data-act="p120k" data-val="1">分かる</button></div></div></div>';
    return h;
  }
  /* 答えを見せる（小さい画面でも見えるよう、確かめの文は答えの上に置く） */
  var top=h.indexOf('<div class="p52-card">')>=0?h.lastIndexOf('<div class="p52-card">'):h.length;
  var res=q.st===1?'<div class="p52-res ok p120-res"><b>答えと合っていましたか？</b><span>'+esc(p120After(q.id))+'</span></div>'
                  :'<div class="p52-res ng p120-res"><b>答えを確認しましょう</b><span>このあと少しして、4択でもう一度出ます</span></div>';
  h=h.slice(0,top)+res+h.slice(top)+p52Detail(w)+'</div>';
  if(q.st===1){
    h+='<div class="p52-foot"><div class="p120-two"><button type="button" class="p120-b no" data-act="p120g" data-val="no">ちがってた</button><button type="button" class="p52-next p120-b" data-act="p120g" data-val="ok">合ってた・次へ'+p47Icon("chev",18)+'</button></div></div></div>';
  }else{
    h+='<div class="p52-foot"><button type="button" class="p52-next" data-act="p120g" data-val="no">次へ'+p47Icon("chev",18)+'</button></div></div>';
  }
  return h;
}
var _p120Render=p52Render;
p52Render=function(s){
  var q=s&&s.p52;
  if(!q||q.id!==s.list[s.pos]){q=s.p52=p52Make(s);try{saveUI();}catch(_){}}
  if(q&&q.type==="chk"&&!WMAP[q.id]){q=s.p52=null;} /* 単語データが変わって見つからないとき：4択で作り直す */
  if(q&&q.type==="chk"&&WMAP[q.id]){
    /* 「聞いて分かる？」は出たときに自動で1回読む（音なしモードではこの形を出さない） */
    if(q.k==="hear"&&q.st===0){try{if(typeof autoSay==="function")autoSay("p120:"+q.id+":"+(s.pos||0),WMAP[q.id].accent||WMAP[q.id].word);else speak(WMAP[q.id].accent||WMAP[q.id].word);}catch(_){}}
    return p120Html(s,q);
  }
  return _p120Render.apply(this,arguments);
};
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;
  var a=el.getAttribute("data-act");if(a!=="p120k"&&a!=="p120g")return;
  e.stopImmediatePropagation();e.preventDefault();
  var s=ui.session,q=s&&s.p52;if(!q||q.type!=="chk")return;
  var w=WMAP[q.id];
  if(a==="p120k"){if(q.st!==0||(q.at&&Date.now()-q.at<400))return; /* 前の「次へ」を2回押したときに、次の答えが開かないように */q.st=el.getAttribute("data-val")==="1"?1:2;q.pick=0;saveUI();render();
    /* 答えを見せたら単語を読む（「日本語から言える？」は答え合わせになる） */
    try{if(w)speak(w.accent||w.word);}catch(_){}return;}
  /* 採点：4択の採点（p52Grade）にまかせる。先に s.p52 を外すと、記録（phase85）では「カード（自己採点）」として残る */
  var kind=el.getAttribute("data-val")==="ok"?"ok":"no";
  s.p52=null;p52Grade(kind);
},true);

/* ---- 設定：説明と、軽い確認のオン／オフ ---- */
var _p120Settings=renderSettings;
renderSettings=function(embed){
  var h=String(_p120Settings.apply(this,arguments)),on=p120On();
  h=h.replace("4択クイズは正解したときだけ「覚えた」になります。",
    "別々の日に続けて答えられたら「覚えた」になります（初めて習った日は数えません）。4択で1回正解すると、次からは「見て分かる？」「聞いて分かる？」「日本語から言える？」の軽い確認になり、3回続けて分かれば「覚えた」です。分からなかったら4択からやり直します。");
  var row='<div class="p47-set p120-set"><div class="p47-setrow"><div><b>できてきた単語は軽い確認にする</b><small>オフにすると、いつも4択で出します（「覚えた」の数え方は同じです）</small></div></div>'+
    '<div class="p47-seg" style="grid-template-columns:1fr 1fr"><button type="button" data-act="p120on" data-val="1" class="'+(on?"on":"")+'">軽い確認</button><button type="button" data-act="p120on" data-val="0" class="'+(on?"":"on")+'">いつも4択</button></div></div>';
  var i=h.indexOf('<div class="p47-set"><div class="p47-setrow"><div><b>読み上げの声</b>');
  return i<0?h:h.slice(0,i)+row+h.slice(i);
};
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("[data-act]");if(!el||el.getAttribute("data-act")!=="p120on")return;
  e.stopImmediatePropagation();e.preventDefault();
  var S=p120Set();if(el.getAttribute("data-val")==="1")delete S.off;else S.off=1;
  if(ui.session)ui.session.p52=null;try{saveAll();saveUI();}catch(_){}render();
},true);

/* マーク（phase101）：答えを見せたあとの説明では、マークした言葉に色をつける */
try{if(typeof P101_DONE==="string")P101_DONE+=",.p120-res";}catch(_){}
/* ---- 見た目 ---- */
(function(){
  var css=
  '.p120-two{display:grid;grid-template-columns:1fr 1.4fr;gap:10px}'+
  '.p120-two .p52-next{padding:12px 8px}'+
  '.p120-b{min-height:56px;font-size:16px;font-weight:800;border-radius:14px;cursor:pointer}'+
  '.p120-b.no{border:1px solid var(--lineStrong,var(--line));background:var(--card);color:var(--ink);box-shadow:none}'+
  '.p120-hint{font-size:13px;color:var(--muted);line-height:1.6;margin-top:2px}'+
  '.p120-prog{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:14px;font-size:12.5px;color:var(--muted);font-weight:700;flex-wrap:wrap}'+
  '.p120-prog.known{font-weight:600;line-height:1.6}'+
  '.p120-dots{display:inline-flex;gap:5px}.p120-dots i{width:10px;height:10px;border-radius:50%;border:1.5px solid var(--muted);display:block}.p120-dots i.on{background:var(--accent);border-color:var(--accent)}'+
  '.p120 .p52-card .p52-detail{margin-top:4px}'+
  '.p120-res{margin:0 0 10px!important}.p120-res span{line-height:1.55}body .p120 .p120-res span{display:block!important}';
  try{var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);}catch(_){}
})();
