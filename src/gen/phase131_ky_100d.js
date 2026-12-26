/* ===== Phase131-C：キルギス語版：1日3時間×100日のコースと、章の練習のまぜ方・読み上げ 2026-12-25 =====
   Yuta：「私のキルギス語のレベルを毎日3時間100日で B1 まで上げる、ということに貢献してほしい」。
   1) 100日コースに「1日3時間」を足す（文法47章・約2,400語・瞬間作文30文・聞く・話すを毎日）。
   2) レベルの目安の文を、国の検定 Kyrgyztest（kyrgyztest.gov.kg）の数字で書き直す（前は「公式の表がない」と書いていた。誤り）。
   3) 章の練習は、手書きの問題のあとに、作文の文から作る「形を選ぶ」問題を足して10問ほどにする。
   4) 文の意味を選ぶ問題は、選ぶ前に文を読み上げる（空欄の問題は、答えの所を無音にして読む：phase61・phase101）。
   保存：settings.p85.course.min に 180 が入るだけ。古い画面で開いてもこわれない（コースが出ないだけ）。 */
(function(){
if(typeof P47_LANG==="undefined"||P47_LANG!=="ky")return;
var RU="ロシア"+"語";

/* ---------- 1) 1日3時間のコース ---------- */
try{
  P85_CRS[180]={h:300,lv:"B1",words:2400,goal:"A2到達と、B1の中ほどまで（文法書47章と約2,400語）",trki:0};
  P85_PUR.talk.g[180]="A2に到達し、B1の中ほどまで（B1の文法を全部と、約2,400語をひと通り）";
  P85_CRS_MINS=[30,60,90,120,180];
  P90_MINS=[10,30,60,90,120,180];/* 幅320pxでも1行に入る6つ */
}catch(_){}
/* 3時間のコースは B1 の言葉も数える */
if(typeof p85CWords==="function"){var _w=p85CWords;p85CWords=function(c){if(!c||c.min!==180)return _w.apply(this,arguments);
  var n=0;Object.keys(progress).forEach(function(id){var p=progress[id];if(WMAP[id]&&p&&p.status&&p.status!=="new")n++;});return n;};}
/* 節目の到達テストのレベル：25日目 A1、50・75日目 A2、100日目 B1 */
if(typeof p85CState==="function"){var _st=p85CState;p85CState=function(){var X=_st.apply(this,arguments);
  if(X&&X.c.min===180)X.C=Object.assign({},X.C,{lv:X.d<50?"A1":X.d<100?"A2":"B1"});return X;};}
/* 3時間ぶんのメニュー：もとの項目を増やし、聞く・話すを毎日、前の章の解き直しを2つ */
if(typeof p85CPlan==="function"){var _pl=p85CPlan;p85CPlan=function(base){
  var it=_pl.apply(this,arguments);
  try{var c=p85Crs();if(!c||c.min!==180||!Array.isArray(it))return it;
    var X=p85CState(),L=p85TodayLog(),per=p85SecPerQ(),has=function(k){return it.some(function(x){return x.k===k;});};
    var due=0;try{due=p85DueIds().length;}catch(_){}
    it.forEach(function(x){
      if(x.k==="compose"){x.title="瞬間作文 30文（話す練習）";x.amt="30文 ・ 約15分";x.sec=900;x.done=L.filter(function(e){return e[1]==="compose";}).length>=30;x.why="日本語を見て、すぐキルギス語で言う練習です。10文を3回に分けて、朝・昼・夜にやると覚えやすくなります。";}
      if(x.k==="rev"&&due>0){var n=Math.min(due,Math.floor(2700/per));if(n>(+String(x.act).split(":")[1]||0)){x.act="rev:"+n;x.amt=n+"語 ・ 約"+Math.max(1,Math.round(n*per/60))+"分";}}
      if(x.k==="talk"||x.k==="listen"){x.amt="約20分";x.sec=1200;}});
    if(!has("listen"))it.push({k:"listen",act:"listening",title:"リスニング（聞き流し）",amt:"約20分",sec:1200,why:"習った言葉を音で聞いて、耳を慣らします。家事や移動のあいだでもできます。",done:p85CTapped(c,"listening")});
    if(!has("talk"))it.push({k:"talk",act:"p55talk",title:"AI会話（場面のロールプレイ）",amt:"約20分",sec:1200,why:"お店や道案内などの場面で、AIと短いやりとりをします。",done:p85CTapped(c,"p55talk")});
    /* まだ時間が余る日（はじめのころ）は、次の章も */
    var tot=0;it.forEach(function(x){tot+=p90Sec(x,per);});
    if(tot<7200&&X.next){var nx=X.ch.filter(function(id){return !p85ChDone(c,id);})[1];
      if(nx)it.splice(it.map(function(x){return x.k;}).lastIndexOf("ch")+1,0,{k:"ch",act:"ch:"+nx,title:"文法書 "+(X.ch.indexOf(nx)+1)+"章「"+p85ChName(nx)+"」"+(c.rd&&c.rd[nx]?"の練習":"を読む"),amt:"読む 約10分 ＋ 練習10問",sec:600+10*per,why:"時間に余裕があるので、次の章まで進めます。早く終えた分は、解き直しに使えます。",done:false});}
    /* 前の章の解き直し：終えた章を順番に、1日2章 */
    var D=X.chDone,m=D.length;
    for(var j=0;j<Math.min(2,m-1);j++){var id=D[(X.d*2+j)%m],act="ch:"+id;if(it.some(function(x){return x.act===act;}))continue;
      it.push({k:"weak",act:act,title:"前の章の解き直し「"+p85ChName(id)+"」",amt:"10問 ・ 約"+Math.max(3,Math.round(10*per/60))+"分",sec:10*per,why:"一度やった章を、日をあけてもう一度解くと、語尾が自動で出るようになります。",
        done:L.filter(function(e){return e[1]==="gp"&&e[5]&&e[5].indexOf(id)>=0;}).length>=10});}
  }catch(_){}
  return it;};}
if(typeof p90Sec==="function"){var _sec=p90Sec;p90Sec=function(it,per){var c=null;try{c=p85Crs();}catch(_){}
  return c&&c.min===180&&it.sec&&/^(compose|talk|listen)$/.test(it.k)?it.sec:_sec.apply(this,arguments);};}

/* ---------- 2) 目安の文（国の検定の数字） ---------- */
var OFF="国の検定 Kyrgyztest の目安では、授業の時間は A1 が100〜120時間、A2 と B1 がそれぞれ100〜150時間で、B1 までに合わせて300〜420時間です。必要な単語は A1 が900語、A2 が約1,300語、B1 が約3,000語です。";
if(typeof p85CourseHtml==="function"){var _ch=p85CourseHtml;p85CourseHtml=function(edit){
  var h=String(_ch.apply(this,arguments));
  h=h.replace(/<div class="p85c-honest">[\s\S]*?<\/div>/,'<div class="p85c-honest"><b>正直な見積もり</b><p>'+OFF+'</p><p>自習の時間も入れると、このアプリでは A1 約110・A2 約270・B1 約550時間と見積もっています。<b>1日3時間（合計300時間）</b>なら、A2 に届き、B1 の文法をひと通り終えるところまでが現実的です。いちばん足りなくなるのは単語です（このアプリにあるのは約2,990語で、100日でひと通り習うのは約2,400語です）。授業や実際の会話も合わせれば B1 に近づきますが、合格を約束するものではありません。</p><p>3時間は1回でやらず、朝・昼・夜に分けるのがおすすめです。</p></div>');
  return h;};}
if(typeof p90Html==="function"){var _ph=p90Html;p90Html=function(){var h=String(_ph.apply(this,arguments));
  return h.replace(/<p class="p85c-fnote">参考：[\s\S]*?<\/p>/,'<p class="p85c-fnote">参考：'+OFF+'これは授業の時間なので、自習を入れた時間として、B1 まで約550時間と見積もっています（語順が日本語と同じで語尾も規則的なので、'+RU+'の約700時間より少なめ）。</p>');};}

/* ---------- 3) 章の練習：手書きの問題＋作文の文の問題 ---------- */
if(typeof p77GpStart==="function"){var _gs=p77GpStart;p77GpStart=function(t){var r=_gs.apply(this,arguments);
  try{var S=P71;if(S&&S.gq&&S.gp===t&&!S.p131){S.p131=1;var n=Math.min(4,10-S.steps.length);
    if(n>0){var ex=p77GpSteps(t).filter(function(x){return x.t==="form";}).slice(0,n);if(ex.length){S.steps=S.steps.concat(ex);p71Render();}}}}catch(_){}
  return r;};}
if(typeof p71Result==="function"){var _rs=p71Result;p71Result=function(){var S=P71;if(!S||!S.gq||S.steps.every(function(x){return x.t==="gq";}))return _rs.apply(this,arguments);
  var all=S.steps,mi=S.mist;try{S.steps=all.filter(function(x){return x.t==="gq";});S.mist={};S.steps.forEach(function(x){if(mi[x.id])S.mist[x.id]=1;});return _rs.apply(this,arguments);}finally{S.steps=all;S.mist=mi;}};}

/* ---------- 4) 文の意味を選ぶ問題は、選ぶ前に読み上げる ---------- */
if(typeof p71Render==="function"){var _r=p71Render;p71Render=function(){var x0=_r.apply(this,arguments);
  try{var S=P71,x=S&&!S.confirm&&S.steps[S.pos];
    if(x&&x.t==="gq"&&x.q[0].indexOf("＿")<0){var m=document.getElementById("p71"),tg=m&&m.querySelector(".p71-tag");if(tg)tg.textContent=(x.again?"もう一度・":"")+x.q[1];
      var bl=m&&m.querySelector(".p71-sent .p71-blank");if(bl)bl.remove();
      var ja=m&&m.querySelector(".p71-paper .p71-ja");if(ja)ja.remove();
      m.querySelectorAll(".p71-ospk").forEach(function(b){b.remove();});/* 日本語の答えに読み上げボタンは不要 *//* 読み上げは phase101 の p101AutoQ */}}catch(_){}
  return x0;};}
/* ---------- 5) 単語クイズの穴埋めも、選ぶ前に文を読む（答えの所は無音） ---------- */
if(typeof p52Render==="function"){var _q=p52Render;p52Render=function(s){var h=_q.apply(this,arguments);
  try{var q=s&&s.p52;if(q&&q.type==="cloze"&&q.pick===null)autoSay("p131c:"+q.id+":"+(s.pos||0),null,p61Gap);}catch(_){}
  return h;};}
/* 5) 4択の選択肢から、意味が重なる言葉をはずす（単語が約3,000語に増えて、正しい答えが2つ並ぶことがあるため）。
   「美しい・きれいな」と「美しい」のように、どれか1つの意味が同じ・片方がもう片方を含む・括弧の中の説明に出てくる場合にはずす。 */
if(typeof p52Pool==="function"){
  var segs=function(m){return String(m||"").replace(/（[^）]*）/g,"").split(/[／\/・、，,]/).map(function(t){return t.replace(/^[〜～]+(を|に|が|と|の|で)?|[〜～]/g,"").replace(/(する|な|い|だ|である)$/,"").trim();}).filter(function(t){return t.length>0;});};
  var near=function(a,b){for(var i=0;i<a.length;i++)for(var j=0;j<b.length;j++){var x=a[i],y=b[j];if(x===y)return true;if(x.length>1&&y.length>1&&(x.indexOf(y)>=0||y.indexOf(x)>=0))return true;}return false;};
  var _pool=p52Pool;
  p52Pool=function(w){var L=_pool.apply(this,arguments)||[],m=segs(w.meaning),k=L.filter(function(x){return !near(m,segs(x.meaning));});
    if(k.length>=6)return k;
    /* 分野の中だけでは足りないとき：同じ段階・同じ品詞から足す */
    var have={};k.forEach(function(x){have[x.id]=1;});
    return k.concat(VOCAB.filter(function(x){return !have[x.id]&&x.id!==w.id&&x.word!==w.word&&x.level===w.level&&x.pos===w.pos&&!near(m,segs(x.meaning));}));};
}
/* 6) 選択肢がキルギス語の問題（「キルギス語でどう言う？」・穴埋め・到達テスト）は、選ぶ前に聞けるスピーカーを各選択肢の横に置く（2026-12-26 Yuta）。
   押しても答えにはならない。4つとも同じ形で付くので、答えの手がかりにもならない。答えたあとは今までどおりの表示。 */
var optRe=/<button type="button" class="p52-opt" data-act="(?:p52|p58)pick"[^>]*>[\s\S]*?<\/button>/g;
var optSpk=function(h){h=String(h);
  /* 録音のない選択肢が1つでもあれば、どれにも付けない（1つだけボタンが無いと手がかりになる・別の言語の声で読んでしまう） */
  var all=(h.match(optRe)||[]).every(function(b){var m=b.match(/<span class="p52-t">([\s\S]*?)<\/span>/);return !P61.idx||!m||p61Has(m[1]);});if(!all)return h;
  return h.replace(optRe,function(b){
  var m=b.match(/<span class="p52-t">([\s\S]*?)<\/span>/),t=m&&m[1];if(!t||!/[А-Яа-яЁёҢңӨөҮү]/.test(t)||/[ぁ-んァ-ヶ一-龠]/.test(t))return b;
  return '<div class="p131-orow">'+b+'<button type="button" class="p52-spk p131-ospk" data-act="say" data-say="'+t.replace(/<[^>]*>/g,"").replace(/"/g,"&quot;")+'" aria-label="この選択肢を聞く">'+P52_SPK+'</button></div>';});};
if(typeof p52Render==="function"){var _o52=p52Render;p52Render=function(){var h=_o52.apply(this,arguments);return h?optSpk(h):h;};}
if(typeof renderP58==="function"){var _o58=renderP58;renderP58=function(){var h=_o58.apply(this,arguments);return h?optSpk(h):h;};}
try{var c7=document.createElement("style");c7.textContent=".p131-orow{display:flex;align-items:center;gap:8px}.p131-orow .p52-opt{flex:1;min-width:0;width:auto}.p131-orow .p52-t{overflow-wrap:anywhere;min-width:0}.p52-spk.p131-ospk{flex:none;width:48px!important;height:48px!important;margin:0!important}";document.head.appendChild(c7);}catch(_){}
/* 「今日は何分できる？」が6つになったので、せまい画面で「180」がはみ出さないように見出しとボタンを2段に分ける */
try{var c6=document.createElement("style");c6.textContent="@media(max-width:360px){.p90-ask{flex-wrap:wrap!important}.p90-ask>span{flex:0 0 100%!important}.p90-ask button{flex:1 1 0!important}}";document.head.appendChild(c6);}catch(_){}
})();
