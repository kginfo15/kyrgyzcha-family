/* ===== PHASE101：覚えにくい言葉に、自分でマーク（蛍光ペン）をつける（接頭辞 p101） =====
   2026-12-02 Yuta：「わからない単語、覚えられなかった単語には自分の手でハイライトをつける機能。次に出てきた時わかる」。
   ・マークのつけ方：単語を押して出る小窓／辞書の単語のページ／レッスンの「新しい言葉」カードと、答えたあとの画面 の「🖍 マーク」ボタン。もう一度押すと外れる。
   ・マークした言葉は、アプリのどの画面に出てきても、蛍光ペンの色（文字の下半分）で目立つ。変化した形（книгу など）も、辞書の変化形の表から見つける。
   ・一覧：「このあと」シートの「マークした言葉」から。押すと辞書のページ、「外す」で外せる。
   ・保存：progress[単語id].hl＝マークした時刻（ミリ秒）。単語の記録と一緒にこの端末とクラウドに保存される（お気に入りと同じ場所）。
   ・出題への反映：下の「出題への反映」を参照（練習ボタンと、早めの復習）。
   しくみ：画面が書きかわるたびに（MutationObserver：画面の変化を知らせてくれるブラウザの機能）、増えた部分の文字を見て、マークした語に色をつける。
   マークが1つもないときは何もしないので、重くならない。 */
var P101={tok:{},q:[],raf:0,obs:null};
/* マークした語の id の集まり */
function p101Set(){var s={},n=0;try{Object.keys(progress).forEach(function(id){var p=progress[id];if(p&&p.hl&&WMAP[id]){s[id]=1;n++;}});}catch(_){}s._n=n;return s;}
function p101On(id){return !!(progress[id]&&progress[id].hl);}
function p101Count(){return p101Set()._n;}
/* 語（変化した形も）→ 単語 id の候補。辞書の形の表（p72Index）だけを使い、つづりからの推測はしない（まちがった語に色がつかないように） */
function p101Ids(tok){
  var n=p71N(tok);if(!n)return [];if(P101.tok[n])return P101.tok[n];
  var out=[];try{(p72Index()[n]||[]).forEach(function(h){if(h.id&&out.indexOf(h.id)<0)out.push(h.id);});}catch(_){}
  try{VOCAB.forEach(function(w){if(p71N(w.word)===n&&out.indexOf(w.id)<0)out.push(w.id);});}catch(_){}
  P101.tok[n]=out;return out;
}
function p101Hit(tok,S){var ids=p101Ids(tok);for(var i=0;i<ids.length;i++)if(S[ids[i]])return ids[i];return null;}
var P101_RE=/([А-Яа-яЁёҢңӨөҮү́\-]*[А-Яа-яЁёҢңӨөҮү][А-Яа-яЁёҢңӨөҮү́\-]*)/;
var P101_SKIP="script,style,textarea,input,select,svg,.p101-hl,.p101-btn,.p101-list,[contenteditable],.p72-endg";
/* 2026-12-02 Yuta：「マークした語が次の問題でも色つきで出て、答えが分かってしまう」。
   ・問題（4択・穴埋め・検定対策・到達テスト）は、答える前は問題の部分に色をつけない。
   ・答えたあとも、答えそのもの（空欄・選択肢・選んだ言葉・「正解は〜」の帯）には色をつけない。解説の中はつける。 */
var P101_QROOT="#p71 .p71-body,#p86 .p86-scroll,.p52-card";
var P101_ANS=".p71-opts,.p52-opts,.p86-opts,.p71-blank,.p53-blank,.p71-chosen,.p96-verdict,.p71-orow";
var P101_DONE='.p96-verdict,.p71-blank.ok,.p71-blank.ng,.p71-opt.right,.p71-opt.wrong,.p52-opt.right,.p52-opt.wrong,.p86-opt.right,.p86-opt.wrong,.p86-opt.ok,.p86-opt.ng';
/* その要素に色をつけてよいか（問題の中なら、答えたあとの解説だけ） */
function p101Ok(el,C){
  if(!el||!el.closest)return true;var q=el.closest(P101_QROOT);if(!q)return true;
  if(el.closest(P101_ANS))return false;
  var k=C.get(q);if(k===undefined){var ov=q.closest("#p71,#p86")||q;k=!!(q.querySelector(P101_DONE)||ov.querySelector(P101_DONE));C.set(q,k);}
  return k;
}
/* root の中の文字を見て、マークした語に色をつける */
function p101Paint(root,S){
  if(!root||!S._n)return;
  if(root.nodeType===3)root=root.parentNode;if(!root||!root.querySelectorAll)return;
  if(root.closest&&root.closest(P101_SKIP))return;
  /* 単語を押せる形（.p72-w）になっている語は、その語に印をつける */
  var spans=root.matches&&root.matches(".p72-w")?[root]:[].slice.call(root.querySelectorAll(".p72-w"));
  var C=new Map();
  spans.forEach(function(sp){if(sp.classList.contains("p101-hl")||!p101Ok(sp,C))return;var id=p101Hit(sp.getAttribute("data-val")||sp.textContent,S);if(id){sp.classList.add("p101-hl");sp.setAttribute("data-hl",id);}});
  /* ふつうの文字は、語を <mark> で包む */
  var tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),list=[],nd;
  while((nd=tw.nextNode())){var pa=nd.parentNode;if(!pa||(pa.closest&&pa.closest(P101_SKIP+",.p72-w"))||!p101Ok(pa,C))continue;if(/[А-Яа-яЁёҢңӨөҮү]/.test(nd.nodeValue))list.push(nd);}
  list.forEach(function(t){
    var parts=t.nodeValue.split(P101_RE),hit=false,ids=[];
    for(var i=1;i<parts.length;i+=2){ids[i]=p101Hit(parts[i],S);if(ids[i])hit=true;}
    if(!hit)return;
    var fr=document.createDocumentFragment();
    parts.forEach(function(p,i){if(!p)return;if(i%2&&ids[i]){var m=document.createElement("mark");m.className="p101-hl";m.setAttribute("data-hl",ids[i]);m.textContent=p;fr.appendChild(m);}else fr.appendChild(document.createTextNode(p));});
    t.parentNode.replaceChild(fr,t);
  });
}
/* 外したときは色を消す（id を指定しなければ全部） */
function p101Unpaint(id){
  document.querySelectorAll(".p101-hl").forEach(function(el){
    if(id&&el.getAttribute("data-hl")!==id)return;
    if(el.tagName==="MARK"){var p=el.parentNode;if(!p)return;p.replaceChild(document.createTextNode(el.textContent),el);p.normalize();}
    else{el.classList.remove("p101-hl");el.removeAttribute("data-hl");}
  });
}
function p101PaintAll(){var S=p101Set();if(S._n)p101Paint(document.body,S);}
/* 画面が書きかわったら、増えた部分だけを次の描画のときにまとめて見る */
function p101Watch(){
  if(P101.obs||typeof MutationObserver!=="function")return;
  P101.obs=new MutationObserver(function(recs){
    if(!p101Count())return;
    recs.forEach(function(r){r.addedNodes.forEach(function(n){if(n.nodeType===1||n.nodeType===3)P101.q.push(n);});});
    if(!P101.q.length||P101.raf)return;
    P101.raf=requestAnimationFrame(function(){P101.raf=0;var q=P101.q;P101.q=[];var S=p101Set();
      q.forEach(function(n){if(n.isConnected)try{p101Paint(n,S);}catch(_){}});});
  });
  P101.obs.observe(document.body,{childList:true,subtree:true});
}
/* マークをつける・外す */
function p101Toggle(id){
  if(!WMAP[id])return;var p=(typeof P==="function")?P(id):(progress[id]||(progress[id]={}));
  if(p.hl){delete p.hl;p101Unpaint(id);toast("マークを外しました");}
  else{p.hl=Date.now();p101PaintAll();toast("マークしました。この言葉は、次から蛍光ペンの色で出ます");}
  try{saveAll();}catch(_){}
  /* ボタンの文字を今の状態に */
  document.querySelectorAll('.p101-btn[data-val="'+id+'"]').forEach(function(b){p101BtnSet(b,!!p.hl);});
  var L=document.querySelector(".p101-list");if(L)L.outerHTML=p101ListHtml();
}
function p101BtnSet(b,on){b.classList.toggle("on",on);b.setAttribute("aria-pressed",on?"true":"false");b.innerHTML='<span aria-hidden="true">🖍</span>'+(on?'マーク中（押すと外す）':'覚えにくい言葉にマーク');}
function p101Btn(id,cls){var on=p101On(id);return '<button type="button" class="p101-btn'+(on?" on":"")+(cls?" "+cls:"")+'" data-act="p101hl" data-val="'+id+'" aria-pressed="'+(on?"true":"false")+'"><span aria-hidden="true">🖍</span>'+(on?'マーク中（押すと外す）':'覚えにくい言葉にマーク')+'</button>';}

/* ---------- ボタンを置く場所 ---------- */
/* 1) 単語を押して出る小窓 */
if(typeof p72InfoHtml==="function"){var _p101Info=p72InfoHtml;p72InfoHtml=function(tok,ctx,full){
  var h=_p101Info.apply(this,arguments);try{var r=p72Look(tok,ctx);if(r&&r.id&&!r.guess&&WMAP[r.id]){var b=p101Btn(r.id,"p101-pop"),k=h.indexOf('<button type="button" class="p72-pfav');h=k>=0?h.slice(0,k)+b+h.slice(k):h+b;}}catch(_){}
  return h;};}
/* 2) 辞書の単語のページ（お気に入りボタンの上） */
if(typeof renderWordDetailSheet==="function"){var _p101Wd=renderWordDetailSheet;renderWordDetailSheet=function(){
  var h=String(_p101Wd.apply(this,arguments));try{var id=ui.searchDetailId;if(id&&WMAP[id]){var k=h.indexOf('<div style="display:flex;gap:10px;margin-top:16px">');var b='<div class="p101-wd">'+p101Btn(id)+'</div>';h=k>=0?h.slice(0,k)+b+h.slice(k):h;}}catch(_){}
  return h;};}
/* 3) レッスン：新しい言葉のカードと、答えたあと（その問題の言葉） */
if(typeof p71Render==="function"){var _p101R71=p71Render;p71Render=function(){
  var r=_p101R71.apply(this,arguments);
  try{var S=P71,x=S&&S.steps&&S.steps[S.pos];if(x&&x.id&&WMAP[x.id]&&!S.confirm){var m=document.getElementById("p71"),box=null;
    if(x.t==="card")box=m&&m.querySelector(".p71-card");
    else if(x.t==="pick"&&S.picked!==null)box=m&&m.querySelector(".p71-q");
    else if((x.t==="cloze"||x.t==="form")&&m&&m.querySelector(".p71-exp"))box=m.querySelector(".p71-paper");
    if(box&&!box.querySelector(".p101-btn")){var d=document.createElement("div");d.className="p101-in";d.innerHTML=p101Btn(x.id,"sm");box.appendChild(d);}}}catch(_){}
  return r;};}

/* ---------- マークした言葉の一覧 ---------- */
function p101ListHtml(){
  var ids=Object.keys(p101Set()).filter(function(k){return k!=="_n";}).sort(function(a,b){return (progress[b].hl||0)-(progress[a].hl||0);});
  if(!ids.length)return '<div class="p101-list"><p class="p101-empty">まだありません。単語を押して出る小窓や、辞書の単語のページの「🖍 覚えにくい言葉にマーク」でつけられます。</p></div>';
  return '<div class="p101-list"><button type="button" class="p47-btn primary p101-go" data-act="p101go">マークした言葉を練習する（'+Math.min(15,ids.length)+'語）</button><p class="p101-lead">'+ids.length+'語。アプリのどこに出てきても、<mark class="p101-hl">この色</mark>で目立ちます。覚えたら「外す」を押してください。</p>'+ids.map(function(id){var w=WMAP[id],d=new Date(progress[id].hl);
    return '<div class="p101-li"><button type="button" class="p101-lw" data-act="p101dict" data-val="'+id+'"><b>'+esc(w.accent||w.word)+'</b><span>'+esc(w.meaning||"")+'</span></button><small>'+(d.getMonth()+1)+'/'+d.getDate()+'</small><button type="button" class="p101-lx" data-act="p101hl" data-val="'+id+'">外す</button></div>';}).join("")+'</div>';
}
function p101Open(){if(typeof p85Sheet==="function")p85Sheet("マークした言葉",p101ListHtml());}
/* 「このあと」シートの「ほかのやり方」に入口（ホームのカードは増やさない） */
if(typeof p87PlanHtml==="function"){var _p101Plan=p87PlanHtml;p87PlanHtml=function(){var h=String(_p101Plan.apply(this,arguments)),n=p101Count();
  return h.replace(/(<\/div>)$/,'<button type="button" class="p81-row" data-act="p87go" data-val="p101list"><span class="p81-ric p101-ric" aria-hidden="true">🖍</span><span class="p81-rtx"><b>マークした言葉</b><small>'+(n?n+'語・覚えにくい言葉に自分でつけた印':'覚えにくい言葉に自分で印をつけられます')+'</small></span><span class="p81-rgo">'+p81Ic("go",16)+'</span></button></div>');};}

/* ---------- 操作 ---------- */
window.addEventListener("click",function(e){
  var el=e.target&&e.target.closest?e.target.closest("[data-act]"):null;if(!el)return;var a=el.getAttribute("data-act"),v=el.getAttribute("data-val");
  if(a==="p101hl"){e.stopImmediatePropagation();e.preventDefault();p101Toggle(v);return;}
  if(a==="p101dict"){e.stopImmediatePropagation();e.preventDefault();try{if(typeof p85CloseExam==="function")p85CloseExam();}catch(_){}
    document.body.classList.add("p72-dictup");ui.searchDetailId=v;ui.sheet="worddetail";try{saveUI();}catch(_){}renderSheetHost();return;}
  if(a==="p101go"){e.stopImmediatePropagation();e.preventDefault();p101Start();return;}
  if(a==="p101list"){e.stopImmediatePropagation();e.preventDefault();p101Open();return;}
},true);

(function(){
  var css=
    /* 蛍光ペン：文字の下半分だけに色（押せる語の下線や、解説の黄色い帯と見分けがつくように、ピンク系） */
    '.p101-hl{background:linear-gradient(transparent 52%,rgba(255,92,170,.42) 52%);color:inherit;border-radius:2px;padding:0 1px}'+
    'body.p69-light .p101-hl{background:linear-gradient(transparent 52%,rgba(255,64,150,.30) 52%)}'+
    '.p101-btn{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;min-height:40px;margin-top:8px;padding:8px 12px;border:1.5px dashed var(--line);border-radius:10px;background:none;color:var(--ink);font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}'+
    '.p101-btn.on{border-style:solid;border-color:rgba(255,92,170,.75);background:rgba(255,92,170,.12)}'+
    '.p101-btn.sm{width:auto;min-height:36px;margin:10px auto 0;font-size:12.5px;padding:6px 12px}.p101-in{display:flex;justify-content:center}'+
    '.p101-wd{margin-top:12px}'+
    '.p101-list{display:grid;gap:6px}.p101-lead,.p101-empty{font-size:13px;line-height:1.7;color:var(--muted);margin:0 0 4px}'+
    '.p101-li{display:flex;align-items:center;gap:8px;padding:6px 8px 6px 0;border-bottom:1px solid var(--line)}'+
    '.p101-lw{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;border:0;background:none;color:var(--ink);font:inherit;text-align:left;padding:6px 4px;cursor:pointer;min-height:44px}'+
    '.p101-lw b{font-size:16px;background:linear-gradient(transparent 52%,rgba(255,92,170,.42) 52%)}.p101-lw span{font-size:12.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}'+
    '.p101-li small{font-size:11.5px;color:var(--muted);font-variant-numeric:tabular-nums}'+
    '.p101-lx{min-height:36px;min-width:52px;border:1px solid var(--line);border-radius:8px;background:none;color:var(--ink);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}'+
    '.p101-ric{font-size:18px;line-height:1}.p101-go{width:100%;min-height:46px;margin:0 0 8px}';
  var s=document.createElement("style");s.textContent=css;document.head.appendChild(s);
  if(document.body)p101Watch();else document.addEventListener("DOMContentLoaded",p101Watch);
  setTimeout(p101PaintAll,800);
})();

/* ===== 出題への反映（2026-12-02 Yuta：決定カードで「練習ボタン＋早めに復習」を選択） =====
   ① マークした言葉だけの練習：一覧の上のボタンから。お気に入りの練習と同じ形（意味で選ぶ・穴埋め）で、最大15語。
      答えは記録（復習の間隔）にも入る。
   ② 早めに復習：マークした語は、正解したあとの次の復習までの日数を 0.6倍（最低1日）にする。
      まちがえたときは、もともとすぐに出し直すので変えない。マークを外すと元の間隔の計算にもどる。 */
var P101_SOON=0.6;
if(typeof p88Apply==="function"){var _p101Apply=p88Apply;p88Apply=function(p,g,prevLast){
  var d=_p101Apply.apply(this,arguments);
  try{if(p&&p.hl&&d>1){var nd=Math.max(1,Math.round(d*P101_SOON));p.intervalDays=nd;p.nextReview=now()+nd*P88_DAY;d=nd;}}catch(_){}
  return d;};}
function p101Start(){
  var ids=Object.keys(p101Set()).filter(function(k){return k!=="_n";});
  if(!ids.length){toast("マークした言葉がまだありません");return;}
  ids=shuffle(ids).slice(0,15);var steps=[];ids.forEach(function(id){try{var s=p72FavStep({id:id});if(s)steps.push(s);}catch(_){}});
  if(!steps.length){toast("練習の問題を作れませんでした");return;}
  try{if(typeof p85CloseExam==="function")p85CloseExam();}catch(_){}try{p70ClosePage();}catch(_){}try{p72GuideClose();}catch(_){}
  P71={fav:1,p101:1,ti:-1,li:0,n:1,ids:steps.map(function(s){return s.id;}),steps:steps,pos:0,stage:0,picked:null,picked2:null,mist:{},retried:{},ok:0,ng:0,rv:[],before:p47DoneToday(),confirm:false};
  p71Render();
}
/* 結果画面の「もう一度」は、お気に入りの練習ではなくマークの練習をやり直す */
if(typeof p71Render==="function"){var _p101R2=p71Render;p71Render=function(){var r=_p101R2.apply(this,arguments);
  try{var S=P71;if(S&&S.p101&&!S.steps[S.pos]){var mb=document.querySelector('#p71 .p71-main[data-act="p72fav"]');if(mb)mb.setAttribute("data-act","p101go");}}catch(_){}return r;};}
/* 見出しと結果の文字を「マークした言葉の練習」に */
if(typeof p71Head==="function"){var _p101Head=p71Head;p71Head=function(){var h=_p101Head.apply(this,arguments);return (P71&&P71.p101)?String(h).replace("お気に入りの練習","マークした言葉の練習"):h;};}
if(typeof p71Result==="function"){var _p101Res=p71Result;p71Result=function(){var h=String(_p101Res.apply(this,arguments));if(!(P71&&P71.p101))return h;
  return h.replace("お気に入りの練習 完了","マークした言葉の練習 完了").replace("お気に入りは、外すまで何度でも練習できます。","覚えたと思ったら、「このあと」→「マークした言葉」で外してください。マークしている間は、復習も早めに出ます。");};}

/* ===== 問題が出たら、ロシア語の問題文を自動で読む（2026-12-02 Yuta：「ロシア語の問題が出たとき自動的に読み上げて」） =====
   ・穴埋め（レッスン・文法の練習・検定対策）、到達テストの文法と「意味はどれ？」は、問題が出たときに文を読む。
     空欄は読まずに「…」（少し間をあける）にするので、答えは分からない。
   ・新しい言葉のカード・単語クイズ・聞き取り問題は、前から自動で読んでいる（phase89 autoSay）ので、ここでは触らない。
   ・答えたときの読み上げ（押した言葉 → 正しい言葉・文）は、前からある各画面の処理のまま。
   ・設定の「自動音声」がオフのとき、「文字で見る」モードのときは読まない（autoOk）。
   ・画面が書きかわった直後（押した操作の流れの中）に読むので、iPhone でも鳴りやすい。 */
var P101Q={k:null,busy:0};
function p101QText(el){
  var c=el.cloneNode(true);
  c.querySelectorAll("rt,rp").forEach(function(b){b.remove();});
  c.querySelectorAll(".p71-blank:not(.ok):not(.ng),.p53-blank").forEach(function(b){b.replaceWith(" … ");});
  return c.textContent.replace(/́/g,"").replace(/[^А-Яа-яЁёҢңӨөҮү\s.,!?;:—\-…«»]/g,"").replace(/\s+/g," ").replace(/\s+([.,!?;:])/g,"$1").trim();
}
function p101AutoQ(){
  var el=null,pos="";
  try{var m=document.getElementById("p71");
    if(m&&m.classList.contains("show")&&typeof P71!=="undefined"&&P71&&!P71.confirm){var x=P71.steps[P71.pos];
      if(x&&!x.m&&(x.t==="cloze"||x.t==="form"||x.t==="gq")&&(x.t==="form"?P71.picked2===null:P71.picked===null)){el=m.querySelector(".p71-sent");pos="71:"+P71.pos;}}
    if(!el){var p86=document.getElementById("p86");
      if(p86&&p86.classList.contains("show")){var q=p86.querySelector(".p86-q");if(q&&q.querySelector(".p71-blank:not(.ok):not(.ng)")&&!p86.querySelector(".p96-verdict"))el=q;pos="86";}}
    if(!el&&typeof ui!=="undefined"&&ui.view==="p58test"&&ui.p58&&!ui.p58.done){el=document.querySelector("#main .p53-cloze")||document.querySelector("#main .p52-card .p52-q:not(.ja)");pos="58:"+ui.p58.pos;}
  }catch(_){el=null;}
  if(!el){P101Q.k=null;return;}
  var t=p101QText(el);if(!/[А-Яа-яЁёҢңӨөҮү]/.test(t))return;
  var key=pos+"|"+t;if(P101Q.k===key)return;P101Q.k=key;
  if(typeof autoOk==="function"&&!autoOk())return;
  /* 到達テストは、答えると前の問題の答えの言葉を読む（phase102）ので、それが終わってから次の問題を読む */
  if(pos.indexOf("58:")===0&&ui.p58.pos>0){var pp=ui.p58.pos;setTimeout(function(){try{if(ui.view==="p58test"&&ui.p58&&ui.p58.pos===pp&&P101Q.k===key&&!(P47_LANG==="ky"&&/…/.test(t)&&p61Gap()))speak(t);}catch(_){}},1500);return;}
  /* キルギス語版：録音の、答えの部分だけを無音にして読む（phase61） */
  try{if(P47_LANG==="ky"&&/…/.test(t)&&typeof p61Gap==="function"){var kk=key,go=function(){if(P101Q.k===kk&&!p61Gap())speak(t);};
    if(!P61.idx&&P61.ready&&!P61.gave)P61.ready.then(go);else go();return;}}catch(_){}
  try{speak(t);}catch(_){}
}
(function(){
  if(typeof MutationObserver!=="function")return;
  var go=function(){if(P101Q.busy)return;P101Q.busy=1;Promise.resolve().then(function(){P101Q.busy=0;p101AutoQ();});};
  var start=function(){new MutationObserver(go).observe(document.body,{childList:true,subtree:true});};
  if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
})();
