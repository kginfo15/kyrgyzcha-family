/* ===== PHASE103：単語カードの音声・例文タップ・辞書の表示（2026-12-02 Yuta の iPhone で見つかった3件） =====
   1) 新しい単語カードで自動の読み上げが鳴らない
      原因：設定の「音を出せないとき＝文字で見る」（settings.noSound）がオンのままだった。
      このモードでは自動の読み上げを止めるが、新しい単語カードには切りかえボタンが出ていなかったので、
      なぜ鳴らないのか画面から分からなかった。
      → 文字で見るモードのときは、カードの上に「自動では音が出ません」と「音で聞くにもどす」ボタンを出す。
   2) 新しい単語カードの例文・ひとこと解説のロシア語を押しても意味が出ない
      → ほかの画面と同じ単語の小窓（phase72 の p72Wrap）をつける。
   3) 辞書の検索結果で、見出し語が1文字ずつ縦に並んで崩れる
      原因：ロシア語の読み（カタカナ）の <ruby class="rk"> が、元のアプリの「.toprow .rk」
      （順位を出す小さな丸、幅22px）と同じクラス名で、丸の形に押しこまれていた。
      → 一覧の中の ruby.rk だけ、丸の指定を打ち消す。 */

/* ---------- 1) 文字で見るモードのときの案内 ---------- */
function p103NsBar(){
  if(typeof nsOn!=="function"||!nsOn()||typeof nsBtn!=="function")return "";
  return '<div class="p86-nsbar p103-nsbar"><span>いまは「文字で見る」モードなので、自動では音が出ません。</span>'+nsBtn()+'</div>';
}
if(typeof p52Render==="function"){var _p103P52=p52Render;p52Render=function(s){
  var h=_p103P52.apply(this,arguments);
  try{var q=s&&s.p52;
    /* 聞き取り問題（listen）にはもともと切りかえボタンがあるので、それ以外のカードに出す */
    if(h&&q&&q.type!=="listen"){var bar=p103NsBar();if(bar)h=String(h).replace('<div class="p52-card">',bar+'<div class="p52-card">');}}catch(_){}
  return h;};}
/* 一歩レッスンの「新しい言葉」カードにも同じ案内 */
if(typeof p71Render==="function"){var _p103P71=p71Render;p71Render=function(){
  var r=_p103P71.apply(this,arguments);
  try{var S=P71,x=S&&!S.confirm&&S.steps[S.pos],m=document.getElementById("p71");
    if(x&&x.t==="card"&&m&&!m.querySelector(".p103-nsbar")){var bar=p103NsBar(),b=m.querySelector(".p71-body");if(bar&&b)b.insertAdjacentHTML("afterbegin",bar);}}catch(_){}
  return r;};}

/* ---------- 2) 新しい単語カードの例文・解説の語を押すと意味の小窓 ---------- */
var P103_TAPSEL=".p52-dex>b,.p52-dexp";
function p103WrapCard(){
  try{var m=document.getElementById("main");if(!m||typeof p72Wrap!=="function")return;
    if(m.querySelector(".p52-dex>b:not([data-p103]),.p52-dexp:not([data-p103])")){
      p72Wrap(m,P103_TAPSEL);
      [].forEach.call(m.querySelectorAll(P103_TAPSEL),function(e){e.setAttribute("data-p103","1");});}}catch(_){}
}
if(typeof render==="function"){var _p103Render=render;render=function(){var r=_p103Render.apply(this,arguments);p103WrapCard();return r;};}

/* ---------- 見た目 ---------- */
(function(){var c=document.createElement("style");c.textContent=
 /* 3) 辞書・一覧の見出し語の読み：順位の丸（.toprow .rk）の指定を打ち消して、ふつうのルビにもどす */
 '.toprow ruby.rk{display:ruby;width:auto;height:auto;border-radius:0;background:none;color:inherit;font-size:inherit;font-weight:inherit;flex:none;align-items:normal;justify-content:normal}'+
 '.toprow .w>b{display:inline-block;max-width:100%;word-break:normal;overflow-wrap:break-word;margin-right:6px}'+
 '.p103-nsbar{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 10px;padding:6px 10px;border:1px dashed var(--line);border-radius:12px;font-size:12.5px;line-height:1.5;color:var(--muted);text-align:left}.p103-nsbar .ns-btn{margin:0}'+
 /* 例文の訳（.p52-dex span）は「1行の小さい灰色の文字」の指定なので、単語の小窓用の span には効かないようにもどす */
 '.p52-dex>b .p72-w{display:inline;font-size:inherit!important;color:inherit;margin-top:0;line-height:inherit}'+
 '.p52-dex .p72-w,.p52-dexp .p72-w{cursor:pointer}';
 document.head.appendChild(c);})();
