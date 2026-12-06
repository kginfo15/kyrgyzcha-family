/* ===== PHASE121 単語カードの自動読み上げと「画面のどこを押しても答え」（2026-12-06 Yuta） =====
   Yuta：「まとめて解いているとき、ロシア語の単語が出ても読み上げされない。問題が出たら自動で読んでほしい」
         「カードを触らなくても、画面を触ったら答えのページに行けるようにして」
   調べたこと（音を出すモードで、画面ごとに確認）：
     ・4択（意味はどれ？）・一歩レッスンの新しい言葉・今日の単語まとめ復習（単語→意味）… 出たときに読んでいた
     ・軽い確認「見て、意味が分かる？」（phase120）… 読んでいなかった → 出たときに読む
     ・カード形式（設定の「カード」）と「今日のチャレンジ」（元のアプリのカード）… 最初の1枚と、評価して次に進んだカードを
       読んでいなかった（チャレンジは「次 ›」のときだけ読んでいた） → ロシア語が出ているカードは、出たときに読む
     ・答えを先に聞かせてはいけない形（「日本語から言える？」・日本語→ロシア語のカード・穴埋め）は、いままでどおり答えを見せたときに読む
   なお、設定の「文字で見る」（settings.noSound）がオンのあいだは、自動の読み上げはすべて止まる（phase89 の決まり）。
   それに気づけるよう、カード形式と今日の単語まとめ復習にも「いまは文字で見るモード」の帯を出す（phase103 と同じ帯）。
   保存するデータは増やさない・変えない。 */

/* ---- 1) 軽い確認「見て、意味が分かる？」：出たときに単語を1回読む ---- */
if(typeof p52Render==="function"){
  var _p121P52=p52Render;
  p52Render=function(s){
    var h=_p121P52.apply(this,arguments);
    try{var q=s&&s.p52;
      if(q&&q.type==="chk"&&q.k==="see"&&q.st===0&&WMAP[q.id]&&typeof autoSay==="function")
        autoSay("p121see:"+q.id+":"+(s.pos||0),WMAP[q.id].accent||WMAP[q.id].word);
    }catch(_){}
    return h;
  };
}

/* ---- 2) カード形式・今日のチャレンジ：ロシア語が出ているカードは、出たときに読む ---- */
var P121={skipOnce:0,waitAt:0};
function p121Key(s,w){return "p121c:"+(s.startedAt||0)+":"+s.pos+":"+w.id;}
window.addEventListener("click",function(e){
  var t=e.target;if(!t||!t.closest)return;
  /* 「次 ›」（チャレンジ）・「もう一度見る」は元のアプリが描画のあとに読むので、そのときは二重に読まない */
  if(t.closest('[data-act="reinforcenav"],[data-act="lapreview"]')){P121.skipOnce=1;setTimeout(function(){P121.skipOnce=0;},0);}
  /* 答えを見る前に評価したときは、元のアプリがその単語（答え）を読む。次のカードの単語は、その音が終わってから読む */
  if(t.closest('[data-act="prereveal_grade"]'))P121.waitAt=Date.now();
},true);
/* チャレンジを始めたときの読み上げ（元のアプリ p32SpeakCurrent）：同じカードをもう読んでいたら読まない */
if(typeof p32SpeakCurrent==="function"){
  var _p121P32=p32SpeakCurrent;
  p32SpeakCurrent=function(){
    try{var s=ui.session,w=s&&byId(s.list[s.pos]);if(w&&typeof AUTO_KEY!=="undefined"&&AUTO_KEY===p121Key(s,w))return;}catch(_){}
    return _p121P32.apply(this,arguments);
  };
}
/* 前の読み上げが終わるのを待ってから読む（最大3秒）。そのあいだにカードが変わったり答えを開いたりしたら読まない */
function p121SayAfter(key,text){
  var t0=Date.now();
  (function tick(){
    var s=ui.session,w=s&&byId(s.list[s.pos]);
    if(!s||s.revealed||!w||p121Key(s,w)!==key)return;
    var busy=false;try{busy=!!(window.speechSynthesis&&(speechSynthesis.speaking||speechSynthesis.pending));}catch(_){}
    if((busy||Date.now()-t0<400)&&Date.now()-t0<3000){setTimeout(tick,150);return;}
    autoSay(key,text);
  })();
}
function p121CardOpen(){ /* いま、答えを見る前のカードが出ているか */
  var s=ui.session;
  if(!s||s.revealed||s.pos>=s.list.length)return false;
  if(typeof p52Applies==="function"&&p52Applies(s))return false; /* 4択などは phase52 の画面 */
  return !!document.querySelector('#main [data-act="reveal"]');
}
if(typeof renderStudy==="function"){
  var _p121Study=renderStudy;
  renderStudy=function(){
    var h=String(_p121Study.apply(this,arguments));
    try{
      var s=ui.session;
      var isCard=s&&!s.revealed&&s.pos<s.list.length&&!(typeof p52Applies==="function"&&p52Applies(s))&&h.indexOf('data-act="reveal"')>=0;
      if(isCard){
        /* 案内の文を「画面をタップ」に */
        h=h.replace("カードをタップして答えを見る","画面をタップして答えを見る");
        /* 文字で見るモードの帯（音が出ない理由が分かるように） */
        if(typeof p103NsBar==="function"){var bar=p103NsBar();if(bar){var i=h.indexOf('<div class="card qcard p8-wordcard"');if(i>=0)h=h.slice(0,i)+bar+h.slice(i);}}
        /* ロシア語が表に出ているカードだけ読む（日本語→ロシア語のカードは答えになるので、答えを見たときに元のアプリが読む） */
        var card=h.slice(h.indexOf('data-act="reveal"'));
        var ruShown=card.indexOf('<div class="accent"')>=0&&card.indexOf('<div class="jp"')<0;
        var w=byId(s.list[s.pos]);
        if(ruShown&&w&&!P121.skipOnce&&typeof autoSay==="function"){
          if(Date.now()-P121.waitAt<1500){P121.waitAt=0;p121SayAfter(p121Key(s,w),w.accent||w.word);}
          else autoSay(p121Key(s,w),w.accent||w.word);
        }
      }
    }catch(_){}
    return h;
  };
}

/* ---- 3) 画面のどこを押しても答えを見る（ボタンの上を押したときは、そのボタンを優先） ---- */
var P121_SKIP='button,a,input,select,textarea,label,[data-act],[role="button"],.p12-stickybar,.study>div:first-child,.ptw-foot2,.ptw-top,nav,.bnav,.p86-nsbar';
document.addEventListener("click",function(e){
  var t=e.target;if(!t||!t.closest)return;
  if(t.closest(P121_SKIP))return;
  /* 今日の単語まとめ復習：カード画面で、まだ答えを見ていないとき */
  if(typeof PTW!=="undefined"&&PTW.open&&PTW.view==="card"&&!PTW.flip){
    if(!t.closest("#ptw"))return;
    var fb=document.querySelector('#ptw [data-act="ptwflip"]');
    if(fb){e.preventDefault();fb.click();}  /* ボタンを押したのと同じ流れ（読み上げも phase102 のとおり） */
    return;
  }
  /* カード形式・今日のチャレンジ */
  var main=document.getElementById("main");
  if(main&&(main.contains(t)||t===document.body||t===document.documentElement)&&p121CardOpen()){
    /* 開いているシートや画面が上にあるときはしない */
    if(document.querySelector("#ptw.show,#p87sheet.show,#p85sheet.show,#p48modal.show"))return;
    var rv=document.querySelector('#main [data-act="reveal"]');
    if(rv&&rv!==t&&!rv.contains(t)){e.preventDefault();rv.click();}
  }
},false);

/* ---- 4) 今日の単語まとめ復習：文字で見るモードの帯と、「画面を押すと答え」の小さな案内 ---- */
if(typeof ptwCardHtml==="function"){
  var _p121Ptw=ptwCardHtml;
  ptwCardHtml=function(){
    var h=String(_p121Ptw.apply(this,arguments));
    try{
      if(typeof p103NsBar==="function"){var bar=p103NsBar();if(bar){var i=h.indexOf('<div class="ptw-fc">');if(i>=0)h=h.slice(0,i)+'<div class="p121-ns">'+bar+'</div>'+h.slice(i);}}
      if(!PTW.flip)h=h.replace('<div class="ptw-foot2">','<div class="p121-hint">画面のどこを押しても答えが出ます</div><div class="ptw-foot2">');
    }catch(_){}
    return h;
  };
}
(function(){
  var css='.p121-ns{margin-top:8px}.p121-ns .p86-nsbar{margin:0}'+
    '.p121-hint{flex:none;text-align:center;font-size:12px;color:var(--muted);padding-top:8px}';
  try{var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);}catch(_){}
})();
