/* ===== Phase96：答えたあとの表示・解説の強調・設定画面の手直し（2026-11-29 Yuta） =====
   1) 答えたあとは解説へ飛ばず、一番上に「正解／まちがい」の帯を出す。
      解説が画面の下にあるときは「↓ 解説を読む」の小さなボタンを出す（押すと解説の先頭へ）。
      （スクロール位置そのものは phase71 / phase82 / phase86_trki で一番上にしている）
   2) 解説の大事なところを目立たせる（文字は減らさない）
      ・正解の語 …… 太字＋アクセント色
      ・語尾（-ла、-ой など） …… 太字＋だいだい色
      ・結論の文（「〜なので」「〜だから」を含む文） …… 蛍光ペンのような帯
      ※ 下線は「押すと意味が出る単語」の印として使っているので、ここでは使わない
      ※ 「ほかの選択肢」「単語の一覧」は、強調が多くなりすぎるので結論の帯はつけない
   3) 設定画面
      ・左上に「‹ もどる」（設定を開く前の画面にもどる）
      ・読み方（カタカナ）・こどもモードを「設定」の見出しの下へ移し、ボタンを ON/OFF に
      ・今の「次の1つだけ」ホームでは効かない項目（ホーム画面の形・絵・冒険の続き）を隠す
      ・中身が空の「詳細設定」を隠す
      ・せまい画面（320px）で文字がはみ出す・切れるところを直す */
(function(){
var LANG=(typeof P47_LANG!=="undefined"&&P47_LANG==="ky")?"ky":"ru";
function nrm(s){return String(s||"").replace(/\u0301/g,"").toLowerCase().trim();}
function esc2(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}

/* ---------- 2) 解説の強調 ---------- */
var CY="А-Яа-яЁёҢңӨөҮү";
/* 正解の語（アクセント記号のありなしは区別しない）を探す正規表現 */
function ansRe(ans){var a=nrm(ans);if(!a||/\s/.test(a)||a.length<2)return null;
  var body=a.split("").map(function(ch){return ch.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+"\u0301?";}).join("");
  return new RegExp("(^|[^"+CY+"\u0301])("+body+")(?![" +CY+"])","i");}
var END_RE=new RegExp("(^|[\\s（(、・,:：/／])(-["+CY+"]{1,4})(?![" +CY+"])");
/* テキストノードの中で、正規表現に合った部分を要素で包む */
function wrapIn(root,re,make,skip){
  var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),list=[],n;
  while((n=tw.nextNode())){if(skip&&n.parentNode.closest&&n.parentNode.closest(skip))continue;if(re.test(n.nodeValue))list.push(n);}
  list.forEach(function(t){var guard=0;
    while(t&&guard++<20){var m=re.exec(t.nodeValue);if(!m)break;var st=m.index+m[1].length,len=m[2].length;
      var mid=t.splitText(st),rest=mid.splitText(len),el=make();mid.parentNode.replaceChild(el,mid);el.appendChild(mid);t=rest;}});
}
/* 段落の中の「結論の文」に帯をつける（文が複数のノードにまたがっても、ノードごとに包む） */
var KEY_RE=/ので|だから|のため|が必要です/;
function markKey(p){
  if(p.querySelector(".p96-key"))return;
  var tw=document.createTreeWalker(p,NodeFilter.SHOW_TEXT,null),nodes=[],n,txt="";
  while((n=tw.nextNode())){if(n.parentNode.closest&&n.parentNode.closest("rt,button.p86-chb,svg"))continue;nodes.push({n:n,s:txt.length});txt+=n.nodeValue;}
  if(!txt)return;
  /* 「。」で文に分ける。結論の文は1段落に1つだけ（いちばん最後の文を選ぶ＝まとめの文であることが多い） */
  var re=/[^。！？]+[。！？]?/g,m,best=null;
  while((m=re.exec(txt))){var sent=m[0];if(KEY_RE.test(sent)&&sent.replace(/\s/g,"").length>=6)best={s:m.index,e:m.index+sent.length};}
  if(!best)return;
  /* 文頭の空白・改行は帯に入れない */
  while(best.s<best.e&&/\s/.test(txt[best.s]))best.s++;
  nodes.forEach(function(o){var a=Math.max(best.s,o.s),b=Math.min(best.e,o.s+o.n.nodeValue.length);if(a>=b)return;
    var t=o.n,x=a-o.s,y=b-o.s;if(x>0)t=t.splitText(x);if(y-x<t.nodeValue.length)t.splitText(y-x);
    if(!/\S/.test(t.nodeValue))return;var sp=document.createElement("mark");sp.className="p96-key";t.parentNode.replaceChild(sp,t);sp.appendChild(t);});
}
window.p96Mark=function(root,ans){
  if(!root||root.getAttribute("data-p96"))return;root.setAttribute("data-p96","1");
  var SKIP="button,summary,svg,rt,.p71-chg,.p72-end,.p71-tbl,.p96-ans,.p96-end";
  /* 結論の文：説明の段落だけ（ほかの選択肢・単語一覧・表は除く） */
  [].forEach.call(root.querySelectorAll(".p86-wr p,.p71-hint,.p71-det,.p72-sec>p,.p71-rule,.p86-exp>p"),function(p){
    if(p.closest("details,.p86-chl,.p71-tbl,.p72-end"))return;
    var lab=p.parentNode&&p.parentNode.querySelector&&p.parentNode.querySelector(":scope>span");
    /* 「なぜこの形？」の表では、②（この文での役目＝決め手）の段落だけ。①の一般的な見方や④ほかの選択肢には帯をつけない */
    if(lab&&!/②|役目|手がかり|言い方|使い分け/.test(lab.textContent))return;
    try{markKey(p);}catch(_){}});
  /* 正解の語 */
  var ar=ansRe(ans);if(ar)try{wrapIn(root,ar,function(){var b=document.createElement("b");b.className="p96-ans";return b;},SKIP+",details,.p71-sent");}catch(_){}
  /* 語尾（-ла など） */
  try{wrapIn(root,END_RE,function(){var b=document.createElement("b");b.className="p96-end";return b;},SKIP);}catch(_){}
};

/* ---------- 1) 正解／まちがいの帯と「解説を読む」ボタン ---------- */
function verdict(scroll,optSel){
  var body=scroll.querySelector(":scope>.p71-body")||scroll;if(scroll.querySelector(".p96-verdict"))return;
  var right=scroll.querySelector(optSel+".right"),wrong=scroll.querySelector(optSel+".wrong");if(!right&&!wrong)return;
  var ans=right?(right.querySelector("span")||right).textContent.trim():"";
  var h=wrong?'<div class="p96-verdict ng" role="status"><i>×</i><span>まちがい</span>'+(ans?'<em>正解は <b>'+esc2(ans)+'</b></em>':'')+'</div>'
             :'<div class="p96-verdict ok" role="status"><i>✓</i><span>正解</span></div>';
  body.insertAdjacentHTML("afterbegin",h);
}
function jumpBtn(scroll,exp){
  if(!exp||scroll.querySelector(".p96-jump"))return;
  exp.insertAdjacentHTML("beforebegin",'<button type="button" class="p96-jump" data-act="p96jump">↓ 解説を読む</button>');
  /* 解説がもう画面に見えているなら出さない */
  setTimeout(function(){var b=scroll.querySelector(".p96-jump");if(!b)return;var sr=scroll.getBoundingClientRect(),er=exp.getBoundingClientRect();
    if(er.top<sr.bottom-90)b.remove();},0);
}
window.p96After=function(m){
  if(!m)return;
  /* 一歩レッスン・文法の練習・お気に入り（#p71） */
  var sc=m.querySelector(".p71-scroll");
  if(sc){var exp=sc.querySelector(".p71-exp");if(exp){
      var r=sc.querySelector(".p71-opt.right");p96Mark(exp,r?(r.querySelector("span")||r).textContent:"");
      verdict(sc,".p71-opt");jumpBtn(sc,exp);
      /* phase82 の「正解は 〜」の行を色分け */
      var f=exp.querySelector(":scope>p:first-child>b");if(f&&/^正解/.test(f.textContent))f.className=/^正解は/.test(f.textContent)?"p96-ng":"p96-ok";}}
  /* 検定対策の練習（#p86） */
  var s2=m.querySelector(".p86-scroll");
  if(s2){var e2=s2.querySelector(".p86-exp");if(e2){var r2=s2.querySelector(".p86-opt.right");p96Mark(e2,r2?r2.textContent:"");verdict(s2,".p86-opt");jumpBtn(s2,e2);}}
};
if(typeof p71Render==="function"){var _r71=p71Render;p71Render=function(){var o=_r71.apply(this,arguments);try{p96After(document.getElementById("p71"));}catch(_){}return o;};}
document.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target.closest('[data-act="p96jump"]'):null;if(!el)return;
  e.stopImmediatePropagation();e.preventDefault();var sc=el.closest(".p71-scroll,.p86-scroll"),ex=el.nextElementSibling;
  if(sc&&ex){var y=sc.scrollTop+ex.getBoundingClientRect().top-sc.getBoundingClientRect().top-8;try{sc.scrollTo({top:y,behavior:"smooth"});}catch(_){sc.scrollTop=y;}}},true);

/* ---------- 3) 設定画面 ---------- */
var P96_PREV=null;
if(typeof render==="function"){var _rd=render;render=function(){
  /* 設定以外の画面にいる間は、その画面を覚えておく（「もどる」の行き先） */
  try{if(ui.bnav!=="settings")P96_PREV={bnav:ui.bnav,learnOpen:ui.learnOpen,view:ui.view};}catch(_){}
  return _rd.apply(this,arguments);};}
function backTo(){
  var p=P96_PREV||{bnav:"home",learnOpen:false};
  try{clearTransientUI();}catch(_){}
  ui.bnav=p.bnav||"home";ui.learnOpen=!!p.learnOpen;if(p.view)ui.view=p.view;
  try{saveUI();}catch(_){}render();window.scrollTo(0,0);
  /* 戻った先が空なら（練習の途中など）ホームへ */
  var mm=document.getElementById("main");if(mm&&!mm.textContent.trim()){ui.bnav="home";ui.learnOpen=false;render();}
}
document.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target.closest('[data-act="p96back"]'):null;if(!el)return;e.stopImmediatePropagation();e.preventDefault();backTo();},true);
/* 設定画面の「読み方」ON/OFF（切りかえたあと、ボタンの表示も変える） */
document.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target.closest('[data-act="p96rk"]'):null;if(!el)return;e.stopImmediatePropagation();e.preventDefault();
  try{ruKanaToggle();}catch(_){}render();},true);

function homeIsBasic(){try{return !settings.p62Home||settings.p62Home==="basic";}catch(_){return true;}}
if(typeof renderSettings==="function"){var _rs=renderSettings;renderSettings=function(embed){
  var h=String(_rs.apply(this,arguments));if(embed)return h;
  var box=document.createElement("div");box.innerHTML=h;
  /* 先頭に積まれた「読み方」「こどもモード」の行を取り出す */
  var rows=[].slice.call(box.children).filter(function(c){return c.classList&&c.classList.contains("p83-setrow");});
  rows.forEach(function(r){r.parentNode.removeChild(r);
    /* 読み方のボタンを ON/OFF に（「ロシア語の読み」の文字が枠からはみ出していた） */
    var rk=r.querySelector(".rk-btn");if(rk){var on=rk.classList.contains("on");rk.className="p83-kbtn p96-rk"+(on?" on":"");rk.textContent=on?"ON":"OFF";rk.setAttribute("aria-pressed",on?"true":"false");rk.setAttribute("data-act","p96rk");}});
  /* 見出し「設定」に、もどるボタン */
  var hero=box.querySelector(".hero");
  var head='<div class="p96-head"><button type="button" class="p96-back" data-act="p96back" aria-label="前の画面にもどる">‹ もどる</button><b>設定</b></div>';
  if(hero)hero.outerHTML=head;else box.insertAdjacentHTML("afterbegin",head);
  /* 読み方・こどもモードは「クイズの出し方」の前に「練習の画面」としてまとめる */
  if(rows.length){var grp=document.createElement("div");grp.className="p96-grp";grp.innerHTML='<div class="p60-dirl">練習の画面</div>';rows.forEach(function(r){grp.appendChild(r);});
    var dir=box.querySelector(".p60-setdir");if(dir)dir.parentNode.insertBefore(grp,dir);else{var hd=box.querySelector(".p96-head");hd.parentNode.insertBefore(grp,hd.nextSibling);}}
  /* 今のホーム（次の1つだけ）では効かない項目を隠す。ほかの形を選んでいる人には、標準にもどすボタンを出す */
  var opts=box.querySelector(".p62-opts");
  if(opts){var lab=opts.previousElementSibling;
    if(homeIsBasic()){opts.remove();if(lab&&/ホーム画面の形/.test(lab.textContent))lab.remove();
      [].forEach.call(box.querySelectorAll('[data-act="p63art"],[data-act="p81road"]'),function(b){b.remove();});}
    else{opts.outerHTML='<button type="button" class="p96-home" data-act="p62home" data-val="basic"><b>ホームを標準の形にもどす</b><small>いまは古い形のホームです。標準は「次にやること1つ」を大きく出す1画面のホームです。</small></button>';}}
  /* 中身が空の「詳細設定」を隠す */
  var adv=box.querySelector("details.p47-adv");if(adv){var inner=adv.querySelector(".p51-adv");if(!inner||!inner.textContent.trim())adv.remove();}
  return box.innerHTML;};}

/* ---------- 見た目 ---------- */
var css=
/* 正解・まちがいの帯 */
'.p96-verdict{display:flex;align-items:center;flex-wrap:wrap;gap:4px 10px;margin:0 0 12px;padding:10px 14px;border-radius:12px;border:1.5px solid;font-size:16px;font-weight:800;line-height:1.4}'+
'.p96-verdict i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50%;color:#fff;font-size:15px;flex:none}'+
'.p96-verdict em{font-style:normal;font-weight:700;font-size:15px}.p96-verdict em b{font-size:17px}'+
'.p96-verdict.ok{border-color:#2FA35A;color:#2FA35A;background:rgba(47,163,90,.10)}.p96-verdict.ok i{background:#2FA35A}'+
'.p96-verdict.ng{border-color:#E0503F;color:#E0503F;background:rgba(224,80,63,.10)}.p96-verdict.ng i{background:#E0503F}'+
'.p96-verdict.ng em{color:var(--ink)}'+
'body.p69-light .p96-verdict.ok{color:#1E7A41}body.p69-light .p96-verdict.ng{color:#B8372A}'+
/* 解説を読むボタン（画面の下にくっついて見え、解説の位置まで来るとその上に止まる） */
'.p96-jump{position:sticky;bottom:10px;z-index:2;display:block;margin:14px auto 0;min-height:40px;padding:0 18px;border-radius:999px;border:1px solid var(--accent);background:var(--card);color:var(--accent);font:inherit;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.25)}'+
'.p96-jump+.p71-exp,.p96-jump+.p86-exp{margin-top:10px}'+
/* 解説の強調 */
'.p96-key{font-size:inherit;color:var(--ink)!important;font-weight:700;background:rgba(255,196,0,.20);border-radius:2px;padding:1px 0;-webkit-box-decoration-break:clone;box-decoration-break:clone}'+
'body.p69-light .p96-key{background:rgba(255,208,0,.38)}'+
'.p96-ans{color:var(--accent);font-weight:800}'+
'.p96-end{color:#FF9F43;font-weight:800}body.p69-light .p96-end{color:#C25A00}'+
'.p96-ok{color:#2FA35A}.p96-ng{color:#E0503F}body.p69-light .p96-ok{color:#1E7A41}body.p69-light .p96-ng{color:#B8372A}'+
/* 設定：見出しともどる */
'.p96-head{display:flex;align-items:center;gap:10px;margin:0 0 14px}.p96-head b{font-size:22px;font-weight:800;letter-spacing:-.01em}'+
'.p96-back{flex:none;min-height:40px;padding:0 14px 0 10px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:14.5px;font-weight:700;cursor:pointer}'+
'.p96-grp{margin:0 0 16px}.p96-grp .p83-setrow{margin:0 0 8px}.p96-grp .p83-kbtn{margin-right:0;min-width:56px}'+
'.p83-setrow>div{min-width:0;flex:1}'+
'.p96-home{display:block;width:100%;text-align:left;margin:0 0 14px;padding:12px 14px;border-radius:14px;border:1px solid var(--accent);background:var(--card);color:var(--ink);font:inherit;cursor:pointer}.p96-home b{display:block;font-size:15px}.p96-home small{display:block;font-size:12.5px;color:var(--muted);margin-top:2px;line-height:1.5}'+
/* デザインのカード：説明文が下で切れていたので、高さを中身に合わせる */
'.p70-sty{height:auto!important;min-height:0;min-width:0;overflow:visible}.p70-sty small{white-space:normal;overflow:visible;display:block}'+
/* クイズの出し方：3つの文字がつながって読めなかったので、せまい画面では2行に折り返す */
'.p60-seg button{min-height:40px;padding:6px 4px!important}'+
/* 単語の答え合わせなどのボタン：文字が枠いっぱいだったので折り返しを許す */
'.p47-seg button,.p60-seg button{white-space:normal!important;word-break:keep-all;overflow-wrap:anywhere;line-height:1.3;min-width:0}'+
'.p47-seg button{padding:10px 3px}@media (max-width:360px){.p47-seg button{font-size:13px;padding:10px 2px}}'+
/* 詳細設定：中身のない行が空白になっていた */
'.p51-adv .setrow:empty{display:none}'+
'.p50-btns button{white-space:normal;line-height:1.35}';
try{var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);}catch(_){}
})();

/* ===== Phase96 その2（2026-11-29 Yuta）=====
   1) 問題を解く画面を1画面に収める：下の「選んでください」の帯を細く、上の案内・ボタン・選択肢を少し詰める
   2) 押した言葉を読む：p96Say2(a,b) … a を読み、b があれば少しあけて b も読む（まちがえたときの正しい形・文）
   3) 解説の「③ 主格の作り方」で、男性・女性・中性がすべて「辞書の形」だけの表は役に立たないので出さない */
(function(){
var T=null;
/* 次の問題へ進む・やめる・閉じるを押したら、「少しあけて読む」予約を取り消す（前の問題の文が、次の問題の上で鳴らないように。2026-12-25） */
window.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target.closest("[data-act]"):null;
  if(el&&/next$|quit|close|again/i.test(el.getAttribute("data-act"))){clearTimeout(T);try{clearTimeout(P52_SAYT);}catch(_){}}},true);
window.p96Say2=function(a,b){try{clearTimeout(T);
  /* キルギス語版：録音のない形（まちがいの選択肢など）は、別の言語の声で読まずに、正しい文だけを読む */
  if(b&&P47_LANG==="ky"&&typeof p61Has==="function"&&P61.idx&&!p61Has(a)){speak(b);return;}
  if(a)speak(a);if(b){var ms=1200+String(a||"").length*90;T=setTimeout(function(){try{speak(b);}catch(_){}},ms);}}catch(_){}};
/* 2段階の案内（「2回選ぶ問題です」）を1行に */
function tidy(m){if(!m)return;
  var how=m.querySelector(".p83-how");if(how){var b=how.querySelector(":scope>b");if(b&&/^2回選ぶ問題です$/.test(b.textContent))b.textContent="2回選ぶ：";how.classList.add("p96-how");}
  /* 役に立たない「主格の作り方」の表（すべて辞書の形） */
  [].forEach.call(m.querySelectorAll(".p72-sec"),function(sec){var cells=sec.querySelectorAll(".p72-end>div span");if(cells.length&&[].every.call(cells,function(c){return /^辞書の形$/.test(c.textContent.trim());}))sec.remove();});
}
if(typeof p71Render==="function"){var _r=p71Render;p71Render=function(){var o=_r.apply(this,arguments);try{tidy(document.getElementById("p71"));}catch(_){}return o;};}
var css=
/* 答える前の「選んでください」：高さ 75px → 約 34px（＋iPhone の下の余白） */
'.p71-foot:has(.p71-wait){padding:6px 16px calc(env(safe-area-inset-bottom) + 6px)}'+
'.p71-wait{min-height:22px!important;font-size:12px!important}'+
'.p86-foot:has(.p86-wait){padding:6px 16px calc(env(safe-area-inset-bottom) + 6px)}'+
'.p86-wait{min-height:22px!important;display:flex;align-items:center;justify-content:center;color:var(--muted);font-size:12px}'+
/* 上の「ふりがな・読み・お気に入り」のボタンを小さく */
'#p71 .p72-tagrow{margin-bottom:8px;row-gap:6px}#p71 .p72-tagrow .p83-kbtn,#p71 .p72-tagrow .rk-btn,#p71 .p72-tagrow .p72-fav{min-height:30px;padding:0 10px;font-size:12px}'+
'#p86 .p86-tagrow .rk-btn{min-height:30px;padding:0 10px;font-size:12px}'+
/* 2回選ぶの案内を1行に */
'.p96-how{flex-direction:row!important;flex-wrap:wrap;align-items:center;gap:4px 6px!important;padding:6px 10px!important;margin-bottom:8px!important}.p96-how>b{font-size:12.5px!important}.p96-how .p83-steps{font-size:12px}.p96-how .p83-steps>span{padding:3px 8px}'+
/* 選択肢を少し詰める（押しやすさは保つ：高さ 46px 以上） */
'.p71-opts{gap:6px!important}.p71-opt{min-height:46px!important;padding:8px 14px!important}'+
'.p86-opts{gap:6px!important;margin-top:10px!important}.p86-opt{min-height:46px!important;padding:8px 14px!important}'+
'.p71-paper{margin-bottom:10px!important}';
try{var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);}catch(_){}
})();
