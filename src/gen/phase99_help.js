/* ===== Phase99：解説を初めての人にも読みやすく ＋ 途中でやめても続きから（2026-11-29 Yuta） =====
   1) 文法の言葉（不定形・前置格・語尾 など）を押すと、その場で意味が出る小さな窓。
      講義・検定の「なぜこの形？」・文法書・一歩レッスンの解説の中で、言葉ごとに（段落ごとに最初の1回）点線を付ける。
      前は「不定形（辞書に載っている…（〜する（こと）））」のように、説明をカッコで文の中に入れていたので、
      カッコが何重にもなって読みにくかった。説明は押したときだけ出す。
   2) 単語の意味が見つからなかった語を、辞書の補足（P72_FN）に足す（比較級・接頭辞のついた動詞など）。
   3) 今日やることの「文法の練習」（章ごとの問題）を途中でやめても、次に同じ章を開くと続きから。
      レベル到達テストも、やめたところから続けられる（前は回答が消えていた）。 */

/* ---------- 1) 文法の言葉 ---------- */
var P99_TERMS=(function(){
  var ky=typeof P47_LANG!=="undefined"&&P47_LANG==="ky",L=ky?"キルギス語":"ロシア語";
  var T=[
    ["性・数・格","名詞や形容詞の語尾を決める3つの手がかりです。性＝男性・女性・中性のグループ、数＝1つ（単数）か2つ以上（複数）か、格＝文の中での役目（〜が・〜の・〜に・〜を など）。この3つが同じになるように、形容詞などの語尾をそろえます。"],
    ["主格","「〜が・〜は」の役目の形です。辞書に載っている形そのままです。"],
    ["生格","「〜の」の役目の形です。ほかに「〜がない（нет のあと）」「数（2・3・4、5以上）のあと」「у（〜のところに）のあと」でもこの形を使います。"],
    ["与格","「〜に」の役目の形です。物をあげる相手、話しかける相手、「〜にとって」に使います。"],
    ["対格","「〜を」の役目の形です。動作を受けるもの。в・на と組んで「〜へ（行き先）」を表すときもこの形です。"],
    ["造格","「〜で（道具）」「〜と一緒に（с のあと）」「〜として・〜になる」の役目の形です。"],
    ["前置格","「〜で（場所）」「〜について」の役目の形です。в・на・о などの前置詞のあとだけに出てきます。"],
    ["位格","「〜で・〜に（場所）」の役目の形です。"],["奪格","「〜から」の役目の形です。"],["属格","「〜の」の役目の形です。"],
    ["不完了体","動詞の2つのグループの1つ。「〜している（途中）」「いつも〜する（くり返し・習慣）」を表します。"],
    ["完了体","動詞の2つのグループの1つ。「1回でやり終える」「結果が出る」ことを表します。現在形がなく、人称の語尾をつけると「これから〜する（未来）」の意味になります。"],
    ["不定形",ky?"動詞の、主語や時を決めない形です。日本語の「〜すること」に当たります。":"動詞の、辞書に載っている形です。ふつう -ть で終わります（чита́ть＝読む）。だれがするか・いつするかを決めない形で、日本語の「〜する（こと）」に当たります。「できる・したい・必要だ・好きだ」などの語のうしろでは、この形をそのまま使います。"],
    ["原形","動詞の、辞書に載っている形（不定形）のことです。だれがするか・いつするかを決めない形です。"],
    ["命令形","「〜して」「〜してください」と頼むときの形です。"],
    ["比較級","「もっと〜」「〜より〜だ」とくらべるときの形です。"],["最上級","「いちばん〜」の形です。"],
    ["人称","だれがするか（私・あなた・彼 など）のことです。"+L+"では、だれがするかによって動詞の語尾が変わります。"],
    ["活用","動詞の語尾が、だれがするか・いつのことかによって変わることです。"],
    ["前置詞",ky?"名詞の前に置く短い語です。":"名詞の前に置く短い語（в・на・с・к・о など）です。日本語の「で・に・と・へ」に当たり、うしろの名詞をどの格にするかも決めます。"],
    ["後置詞","名詞のうしろに置く短い語です。日本語の「〜のために」「〜と一緒に」などに当たります。"],
    ["接尾辞","語のうしろにつけて、意味や役目を足す部分です。"],
    ["接頭辞","語の前につけて、意味を足す部分です（при- 来る、у- 去る など）。"],
    ["語尾","語のいちばん終わりの部分です。"+L+"では、ここが変わることで、だれが・いつ・何の役目か を表します。"],
    ["語幹","語尾を取ったあとに残る、語の中心の部分です。"],
    ["母音調和","語の中の母音（а・е・ы・и・о・ө・у・ү）の種類に合わせて、うしろにつく語尾の母音が決まるきまりです。"],
    ["一致","形容詞などの語尾を、説明する名詞の性・数・格にそろえることです。"],
    ["形容詞","「大きい・新しい」のように、ものの様子を表す語です。説明する名詞に合わせて語尾が変わります。"],
    ["副詞","「速く・よく・今日」のように、動作の様子・時・場所を表す語です。語尾は変わりません。"],
    ["代名詞","「私・あなた・彼・これ」のように、名詞の代わりに使う語です。"],
    ["所有代名詞","「私の・あなたの」のように、だれのものかを表す語です。説明する名詞に合わせて語尾が変わります。"],
    ["疑問詞","「だれ・何・どこ・いつ・どの」のように、たずねるときに使う語です。"],
    ["主語","文の中で「〜が・〜は」に当たる、その動作をする人やものです。"],
    ["目的語","文の中で「〜を」に当たる、動作を受けるものです。"],
    ["男性名詞","名詞の3つのグループの1つ。ふつう子音や -й で終わります（人の性別とは関係ありません）。"],
    ["女性名詞","名詞の3つのグループの1つ。ふつう -а・-я で終わります（人の性別とは関係ありません）。"],
    ["中性名詞","名詞の3つのグループの1つ。ふつう -о・-е で終わります。"],
    ["単数","1つのものを表す形です。"],["複数","2つ以上のものを表す形です。"],
    ["格","文の中での役目（〜が・〜の・〜に・〜を・〜で など）に合わせて、名詞などの終わりの形が変わることです。日本語は「が・を」などの助詞をつけますが、"+L+"は語の終わりを変えて表します。"]];
  return T;})();
var P99_TMAP={};P99_TERMS.forEach(function(t){P99_TMAP[t[0]]=t[1];});
var P99_RE=new RegExp("("+P99_TERMS.map(function(t){return t[0];}).sort(function(a,b){return b.length-a.length;}).map(function(s){return s.replace(/[・]/g,"\\u30fb");}).join("|")+")","g");
function p99Def(t){return P99_TMAP[t]||"";}
/* 段落ごとに、それぞれの言葉の最初の1回だけ点線を付ける */
var P99_SEEN=new WeakMap();
function p99Wrap(root){
  if(!root||!root.querySelectorAll)return;
  var blocks=root.querySelectorAll("p,li,dd,td,.p86-wr p,.p85c-lnote,.p72-pt,.p71-det");
  [].forEach.call(blocks,function(bk){
    if(bk.getAttribute("data-gt")||bk.closest("button,.p99-pop"))return;bk.setAttribute("data-gt","1");
    /* 同じ言葉に何度も点線が付くとうるさいので、1つの解説（記事）の中では最初の1回だけ */
    var sc=bk.closest(".p86-why,.p85c-lq,.p72-art,.p71-exp,.p71-note,.p85c-lsec")||bk,seen=P99_SEEN.get(sc);if(!seen){seen={};P99_SEEN.set(sc,seen);}
    [].forEach.call(bk.querySelectorAll(".g-term"),function(e){seen[e.getAttribute("data-term")]=1;});
    var tw=document.createTreeWalker(bk,NodeFilter.SHOW_TEXT,null),list=[],nd;
    while((nd=tw.nextNode())){var pe=nd.parentNode;if(pe.closest&&pe.closest("button,rt,.g-term,.p72-w,svg,b.p86-k,h1,h2,h3,summary"))continue;if(/[格性形詞体辞尾幹語数主目称用]/.test(nd.nodeValue))list.push(nd);}
    list.forEach(function(t){
      var s=t.nodeValue,out=[],last=0,m;P99_RE.lastIndex=0;
      while((m=P99_RE.exec(s))){var w=m[1],i=m.index,prev=s.charAt(i-1),next=s.charAt(i+w.length);
        if(seen[w])continue;
        if(w==="格"&&(/[一-鿿]/.test(prev)||/[一-鿿]/.test(next)))continue;
        if((w==="複数"||w==="単数")&&/[一-鿿]/.test(next))continue;
        if(w==="主語"&&next==="を"&&/決め/.test(s.slice(i,i+8)))continue;
        seen[w]=1;out.push([i,w]);}
      if(!out.length)return;var fr=document.createDocumentFragment();
      out.forEach(function(o){if(o[0]>last)fr.appendChild(document.createTextNode(s.slice(last,o[0])));var sp=document.createElement("span");sp.className="g-term";sp.setAttribute("data-term",o[1]);sp.setAttribute("role","button");sp.setAttribute("tabindex","0");sp.textContent=o[1];fr.appendChild(sp);last=o[0]+o[1].length;});
      if(last<s.length)fr.appendChild(document.createTextNode(s.slice(last)));t.parentNode.replaceChild(fr,t);});
  });
}
var P99_SEL=".p86-why,.p86x,.p72-art,#p85sheet .p81-pb,.p71-exp,.p71-note";
var P99_T=null;
function p99Scan(){P99_T=null;try{[].forEach.call(document.querySelectorAll(P99_SEL),function(r){p99Wrap(r);});}catch(_){}}
try{new MutationObserver(function(){if(!P99_T)P99_T=setTimeout(p99Scan,60);}).observe(document.body,{childList:true,subtree:true});}catch(_){}
function p99PopClose(){var p=document.getElementById("p99pop");if(p)p.remove();}
function p99Pop(el){
  p99PopClose();var t=el.getAttribute("data-term"),d=p99Def(t);if(!d)return;
  var p=document.createElement("div");p.id="p99pop";p.className="p99-pop";p.setAttribute("role","dialog");p.setAttribute("aria-label",t);
  p.innerHTML='<div class="p99-ph"><b>'+esc(t)+'</b><button type="button" class="p99-x" data-act="p99x" aria-label="閉じる">×</button></div><p>'+esc(d)+'</p>';
  document.body.appendChild(p);
  var r=el.getBoundingClientRect(),W=Math.min(320,window.innerWidth-24),x=Math.max(12,Math.min(window.innerWidth-W-12,r.left+r.width/2-W/2));
  p.style.width=W+"px";p.style.left=x+"px";var h=p.offsetHeight,below=r.bottom+8+h<window.innerHeight-8;
  p.style.top=(below?r.bottom+8:Math.max(8,r.top-8-h))+"px";
}
window.addEventListener("click",function(e){
  var t=e.target.closest&&e.target.closest(".g-term");
  if(t){e.stopImmediatePropagation();e.preventDefault();p99Pop(t);return;}
  var p=document.getElementById("p99pop");if(!p)return;
  if(e.target.closest("#p99pop")&&!e.target.closest('[data-act="p99x"]'))return;
  p99PopClose();if(e.target.closest('[data-act="p99x"]')){e.stopImmediatePropagation();e.preventDefault();}
},true);
document.addEventListener("keydown",function(e){var t=e.target&&e.target.classList&&e.target.classList.contains("g-term");if(t&&(e.key==="Enter"||e.key===" ")){e.preventDefault();p99Pop(e.target);}if(e.key==="Escape")p99PopClose();});
window.addEventListener("scroll",p99PopClose,true);
(function(){var c=document.createElement("style");c.textContent=
  '.g-term{text-decoration:underline dotted;text-decoration-color:var(--accent);text-underline-offset:3px;text-decoration-thickness:1.5px;cursor:pointer;color:inherit;border-radius:3px}.g-term:active{background:var(--accentSoft)}'+
  '.p99-pop{position:fixed;z-index:600;background:var(--card);color:var(--ink);border:1px solid var(--accent);border-radius:14px;padding:10px 12px 12px;box-shadow:0 10px 30px rgba(0,0,0,.35);font-size:14px;line-height:1.65}'+
  '.p99-ph{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px}.p99-ph b{font-size:15px;color:var(--accent)}.p99-pop p{margin:0}'+
  /* 講義（シート）の中の「文法書」ボタンで開いた文法書は、シートの上に出す（前はシートの下に開いて、押しても見えなかった） */
  'body.p72-gup.p81-open #p72g{z-index:240}'+
  '.p99-x{width:32px;height:32px;border-radius:10px;border:1px solid var(--line);background:none;color:var(--ink);font-size:20px;line-height:1;cursor:pointer;flex:none}';
  document.head.appendChild(c);})();

/* ---------- 2) 意味が見つからなかった語を、辞書の補足に足す ---------- */
(function(){if(typeof P72_FN!=="object")return;var add=function(k,v){var n=p71N(k);if(!P72_FN[n])P72_FN[n]=v;};
  if(typeof P47_LANG!=="undefined"&&P47_LANG==="ky"){
    [["чыкты","出た（чык＝出る の過去・彼/彼女が）"],["окудум","読んだ・勉強した（оку＝読む の過去・私が）"],["отур","すわれ・すわって（отуруу＝すわる）"]].forEach(function(r){add(r[0],r[1]);});return;}
  [["новее","より新しい（но́вый の比較級）"],["проще","より簡単に・より簡単だ（просто́й の比較級）"],["чаще","より多く・もっとよく（ча́сто の比較級）"],
   ["выехать","（乗り物で）出ていく・出発する（вы- ＝外へ）"],["въехать","（乗り物で）入っていく（в- ＝中へ）"],["подъехать","（乗り物で）近づく（под- ＝近くへ）"],
   ["отойти","（歩いて）少し離れる（от- ＝離れて）"],["отъехать","（乗り物で）少し離れる（от- ＝離れて）"],["заехать","（乗り物で）立ち寄る（за- ＝寄り道して）"],
   ["при","〜のときに・〜のそばで（前置格と組む）"],["обо","〜について（о の形。обо мне＝私について）"],
   ["кого-нибудь","だれか（を）"],["чего-нибудь","何か（の）"],["читающий","読んでいる〜（чита́ть からできた形容詞の形）"],["пришедший","来た〜（прийти́ からできた形容詞の形）"]].forEach(function(r){add(r[0],r[1]);});
})();

/* ---------- 3) 途中でやめても続きから ---------- */
var P99_GKEY=(typeof K!=="undefined"&&K.set?K.set:"app")+"_p77gp",P99_TKEY=(typeof K!=="undefined"&&K.set?K.set:"app")+"_p58run";
function p99Days(d){try{return Math.round((new Date(todayKey()+"T00:00:00")-new Date(d+"T00:00:00"))/86400000);}catch(_){return 99;}}
/* 文法の練習（章ごとの問題）：1問進むたびにこの端末に残す。最後まで解いたら消す */
function p99GpSave(){var S=P71;try{
  if(!S||!S.gp)return;
  if(S.fin||S.pos>=S.steps.length){localStorage.removeItem(P99_GKEY);return;}
  if(S.pos===0&&S.picked===null)return;
  var c={};for(var k in S)if(k!=="confirm"&&k!=="cur"&&k!=="_top"&&k!=="_said")c[k]=S[k];
  localStorage.setItem(P99_GKEY,JSON.stringify({d:todayKey(),t:S.gp,S:c}));}catch(_){}}
function p99GpLoad(t){try{var r=JSON.parse(localStorage.getItem(P99_GKEY)||"null");if(r&&r.S&&r.t===t&&r.S.steps&&r.S.steps.length&&r.S.pos<r.S.steps.length&&p99Days(r.d)<=7)return r.S;}catch(_){}return null;}
if(typeof p71Render==="function"){var _p99R=p71Render;p71Render=function(){var r=_p99R.apply(this,arguments);p99GpSave();return r;};}
if(typeof p77GpStart==="function"){var _p99Gp=p77GpStart;p77GpStart=function(t){
  var R=p99GpLoad(t);
  if(R){try{p70ClosePage();}catch(_){}try{p72GuideClose();}catch(_){}
    R.picked=null;R.picked2=null;R.stage=0;R.inp=[];R.confirm=false;R.fin=0;P71=R;p71Render();
    toast("前回やめたところから続けます（"+(R.pos+1)+"問目）");return;}
  return _p99Gp.apply(this,arguments);};}
/* やめる確認の文：文法の練習でも「続きから」になったので、そのまま使える。レッスン以外の練習（お気に入り）は残さない */
/* レベル到達テスト：やめても回答を残し、同じテストを開くと続きから */
window.addEventListener("click",function(e){var el=e.target.closest&&e.target.closest('[data-act="p58quitok"]');if(!el)return;
  try{var T=ui.p58;if(T&&!T.done&&T.pos>0&&T.pos<T.items.length)localStorage.setItem(P99_TKEY,JSON.stringify({d:todayKey(),T:T}));}catch(_){}},true);
if(typeof p58Start==="function"){var _p99T=p58Start;p58Start=function(lv){
  try{var r=JSON.parse(localStorage.getItem(P99_TKEY)||"null");
    if(r&&r.T&&r.T.lv===lv&&!r.T.done&&r.T.pos<r.T.items.length&&p99Days(r.d)<=3){localStorage.removeItem(P99_TKEY);ui.p58=r.T;
      clearTransientUI();ui.session=null;ui.composeSession=null;ui.mixQueue=null;ui.bnav="wordbook";ui.learnOpen=true;ui.view="p58test";saveUI();render();
      toast("前回やめたところから続けます（"+(r.T.pos+1)+"問目）");return;}}catch(_){}
  try{localStorage.removeItem(P99_TKEY);}catch(_){}
  return _p99T.apply(this,arguments);};
  try{p56StartTest=p58Start;}catch(_){}}
