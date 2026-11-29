/* ===== PHASE100：今日の単語をまとめて復習（2026-11-29 Yuta の要望） =====
   ねらい：その日に解いた問題に出てきた単語（新しい単語も、復習で出た単語も）を自動でためておき、
          一日の終わりにまとめて「思い出す練習」をする。
   - ためる元：AI学習コーチの1問ごとの記録（phase85 の P85.log）。今日の日付の記録から単語IDを拾う。
     → 新しい保存は増やさない。別の端末で解いた分も、クラウドの記録が読み込まれれば入る。
     → 拾うのは単語の問題（レッスン・冒険・カード・4択・到達テスト・検定対策でまちがえた単語）。瞬間作文の文や文法の問題は入らない。
   - 出し方（設定で選べる）：単語→意味／意味→単語／まぜる。答えを見て、自分で「覚えてた／あやしい／忘れてた」を押す。
     あやしい・忘れてたは、同じ回の少しあと（3枚後・6枚後）にもう一度出す（1語につき2回まで）。
   - 記録：その日の結果は settings.ptw.h {"YYYY-MM-DD":{単語ID:[最初の評価,最後の評価]}}（3日分。設定と一緒にクラウドにも保存）。
     途中でやめたときの続きは、端末の localStorage（K.set+"_ptw"）に。閉じても、次に開くと「続きから」。
   - 復習の間隔（phase88）との関係：
     ・同じ日のうちに正解しても間隔は長くならない（phase88 と同じ考え）ので、「覚えてた」は間隔を変えない。
     ・最初に「忘れてた」を押した単語は、すでに習った単語なら「次の復習」を明日にくり上げる（それより先の予定だったときだけ）。
       記憶の強さ（fs）は下げない。自分でつけた評価なので、強さの計算は本番の問題の答えにまかせる。
     ・正答率・弱点の集計（コーチの記録）には入れない（自己評価で数字がゆがまないように）。
   - 勉強時間：1枚ごとに、カードが出てから評価を押すまで（最大60秒、ほかのアプリにいた時間は引く）を
     「読む・覚える時間」（settings.p85.rt）に足す。今日の勉強・累計・100日コースの時間に入る。 */
var PTW={open:0,view:"top",dk:"",cur:null,t0:0,hid:0,hidAt:0,flip:0};
var PTW_KEY=(typeof K!=="undefined"&&K.set?K.set:"app")+"_ptw";
var PTW_MAXSEC=60;
function ptwLang(){return (typeof P47_LANG!=="undefined"&&P47_LANG==="ky")?"キルギス語":"ロシア語";}
function ptwSet(){
  if(!settings.ptw||typeof settings.ptw!=="object")settings.ptw={};
  var s=settings.ptw;if(["rj","jr","mix"].indexOf(s.dir)<0)s.dir="rj";
  if(!s.h||typeof s.h!=="object")s.h={};
  return s;
}
function ptwDayKey(off){var d=new Date();d.setDate(d.getDate()+(off||0));return todayKey(d);}
/* ---- その日に出てきた単語（出てきた順）。miss はその日に1回でもまちがえた単語 ---- */
function ptwWords(dk){
  var ids=[],seen={},miss={};
  try{
    p85Recent(3).forEach(function(e){
      if(todayKey(new Date(e[0]*1000))!==dk)return;
      var list=[e[2]].concat(Array.isArray(e[6])?e[6]:[]);
      list.forEach(function(id){
        if(!id||!WMAP[id])return;
        if(!e[3])miss[id]=1;
        if(!seen[id]){seen[id]=1;ids.push(id);}
      });
    });
  }catch(_){}
  return {ids:ids,miss:miss};
}
function ptwRes(dk){var s=ptwSet();return s.h[dk]||{};}
/* 「覚えてた」で終わった単語の数 */
function ptwDoneN(dk,ids){var r=ptwRes(dk),n=0;ids.forEach(function(id){if(r[id]&&r[id][1]===3)n++;});return n;}
/* ---- 途中の状態（端末だけ） ---- */
function ptwLoadRun(){var o=null;try{o=JSON.parse(localStorage.getItem(PTW_KEY)||"null");}catch(_){}return (o&&o.dk&&Array.isArray(o.q))?o:null;}
function ptwSaveRun(o){try{if(o)localStorage.setItem(PTW_KEY,JSON.stringify(o));else localStorage.removeItem(PTW_KEY);}catch(_){}}
/* 続きがある（その日のもので、まだ最後まで行っていない） */
function ptwResume(dk){var o=ptwLoadRun();return (o&&o.dk===dk&&o.pos<o.q.length)?o:null;}
function ptwShuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
/* ---- 1回分を作る：only="todo"（まだ覚えてたになっていない単語）/ "all" / "again"（この回のあやしい・忘れてた） ---- */
function ptwBuild(dk,only,list){
  var W=ptwWords(dk),r=ptwRes(dk),ids=list||W.ids.slice();
  if(only==="todo")ids=ids.filter(function(id){return !(r[id]&&r[id][1]===3);});
  var dir=ptwSet().dir;
  var q=ptwShuffle(ids.slice()).map(function(id){return [id,dir==="mix"?(Math.random()<0.5?"rj":"jr"):dir];});
  return {dk:dk,q:q,pos:0,rep:{},g:{},n:q.length};
}
/* ---- 単語の表示に使う小物 ---- */
function ptwW(id){return WMAP[id]||{};}
function ptwWord(w){return w.accent||w.word||"";}
function ptwMean(w){return String(w.meaning||"");}
function ptwSpk(t){return '<button type="button" class="ptw-spk" data-act="ptwsay" data-val="'+esc(t)+'" aria-label="読み上げ"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>';}
function ptwSay(t){try{speak(t);}catch(_){}}
var PTW_IC='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="6" width="13" height="14" rx="2.2"/><path d="M7.5 3.5h11a2 2 0 0 1 2 2V17"/><path d="M7 11.5l2 2 3.5-4"/></svg>';

/* ===== 勉強時間（カードが出てから評価を押すまで） ===== */
document.addEventListener("visibilitychange",function(){
  if(document.visibilityState==="hidden"){PTW.hidAt=Date.now();}
  else if(PTW.hidAt){PTW.hid+=Date.now()-PTW.hidAt;PTW.hidAt=0;}
});
function ptwStartClock(){PTW.t0=Date.now();PTW.hid=0;PTW.hidAt=document.visibilityState==="hidden"?Date.now():0;}
function ptwStopClock(){
  if(!PTW.t0)return 0;var now=Date.now(),hid=PTW.hid+(PTW.hidAt?now-PTW.hidAt:0);
  var sec=Math.max(1,Math.min(PTW_MAXSEC,Math.round((now-PTW.t0-hid)/1000)));PTW.t0=0;
  try{if(typeof P85!=="undefined"){P85.racc=(P85.racc||0)+sec;if(typeof p85SessAdd==="function")p85SessAdd(sec,1);if(P85.racc>=30&&typeof p85RtFlush==="function")p85RtFlush();}}catch(_){}
  return sec;
}
/* 「今回の勉強時間」の小さなお知らせ（phase85）：この画面でカードを見ている間は「勉強中」とみなす */
if(typeof p85Active==="function"){var _ptwActive=p85Active;p85Active=function(){if(PTW.open&&PTW.view==="card")return true;return _ptwActive.apply(this,arguments);};}

/* ===== 復習の間隔（phase88）に反映：最初に「忘れてた」→ 明日の復習にくり上げ ===== */
function ptwTomorrow(){var d=new Date();d.setDate(d.getDate()+1);d.setHours(4,0,0,0);return d.getTime();}
function ptwSrs(id){
  try{
    var p=progress[id];if(!p||p.status==="new"||!p.lastReviewed)return;
    var t=ptwTomorrow();if(!p.nextReview||p.nextReview>t){p.nextReview=t;saveAll();}
  }catch(_){}
}
/* ---- 評価を押した ---- */
function ptwRate(g){
  var o=PTW.cur;if(!o||o.pos>=o.q.length)return;
  ptwStopClock();
  var it=o.q[o.pos],id=it[0],s=ptwSet(),day=s.h[o.dk]||(s.h[o.dk]={});
  var first=!o.g[id];/* この回で、この単語に最初につけた評価か */
  if(!day[id])day[id]=[g,g];else day[id][1]=g;/* [その日に最初につけた評価, 最後の評価] */
  if(first)o.g[id]=g;
  /* 同じ日の結果だけ残す（3日分） */
  var ks=Object.keys(s.h).sort();while(ks.length>3)delete s.h[ks.shift()];
  if(g===1&&first)ptwSrs(id);
  /* あやしい・忘れてたは、少しあとにもう一度（1語2回まで） */
  if(g<3){var n=o.rep[id]||0;if(n<2){o.rep[id]=n+1;var at=Math.min(o.q.length,o.pos+1+(g===1?3:6));o.q.splice(at,0,[id,it[1]]);}}
  o.last=g;o.pos++;PTW.flip=0;
  try{saveAll();}catch(_){}
  ptwSaveRun(o);
  if(o.pos>=o.q.length){PTW.view="done";}
  ptwRender();
}

/* ===== 画面 ===== */
function ptwEl(){var m=document.getElementById("ptw");if(!m){m=document.createElement("div");m.id="ptw";document.body.appendChild(m);}return m;}
function ptwDayLabel(dk){return dk===ptwDayKey(0)?"今日":"きのう";}
/* はじめの画面：単語の一覧・出し方・始めるボタン */
function ptwTopHtml(){
  var dk=PTW.dk,W=ptwWords(dk),ids=W.ids,r=ptwRes(dk),done=ptwDoneN(dk,ids),todo=ids.length-done,s=ptwSet(),run=ptwResume(dk);
  var h='';
  /* きのうの単語に切りかえ（夜中をすぎてから復習するときのため） */
  var y=ptwDayKey(-1),Y=dk===y?null:ptwWords(y),yTodo=Y?Y.ids.length-ptwDoneN(y,Y.ids):0;
  h+='<div class="ptw-card"><div class="ptw-k">'+ptwDayLabel(dk)+'出てきた単語</div><div class="ptw-big"><b>'+ids.length+'</b>個<span>覚えてた '+done+' ・ まだ '+todo+'</span></div>'+
     '<div class="ptw-meter"><i style="width:'+(ids.length?Math.round(done/ids.length*100):0)+'%"></i></div>';
  if(!ids.length){
    h+='<p class="ptw-p">'+ptwDayLabel(dk)+'はまだ単語の問題を解いていません。レッスン・カード・4択などで解いた単語が、ここに自動でたまります。</p></div>';
    if(Y&&Y.ids.length)h+='<button type="button" class="ptw-sub" data-act="ptwday" data-val="y">きのうの単語（'+Y.ids.length+'個）を復習する</button>';
    return h;
  }
  h+='<p class="ptw-p">一日の終わりに、もう一度思い出してみると忘れにくくなります。答えを見る前に、声に出すか心の中で言ってみてください。</p></div>';
  /* 出し方 */
  h+='<div class="ptw-lab">出し方</div><div class="ptw-seg" role="radiogroup" aria-label="出し方">'+
    [["rj",ptwLang()+" → 意味"],["jr","意味 → "+ptwLang()],["mix","まぜる"]].map(function(o){return '<button type="button" role="radio" aria-checked="'+(s.dir===o[0])+'" class="'+(s.dir===o[0]?"on":"")+'" data-act="ptwdir" data-val="'+o[0]+'">'+o[1]+'</button>';}).join("")+'</div>';
  /* 始める */
  if(run){
    h+='<button type="button" class="ptw-pri" data-act="ptwresume">続きから（'+(run.pos+1)+' / '+run.q.length+'）</button>';
    h+='<button type="button" class="ptw-sub" data-act="ptwstart" data-val="'+(todo?"todo":"all")+'">最初から</button>';
  }else if(todo){
    h+='<button type="button" class="ptw-pri" data-act="ptwstart" data-val="todo">始める（'+todo+'語）</button>';
    if(done)h+='<button type="button" class="ptw-sub" data-act="ptwstart" data-val="all">全部（'+ids.length+'語）をもう一度</button>';
  }else{
    h+='<div class="ptw-ok">'+ptwDayLabel(dk)+'の単語は全部「覚えてた」になりました。</div>';
    h+='<button type="button" class="ptw-sub" data-act="ptwstart" data-val="all">全部（'+ids.length+'語）をもう一度</button>';
  }
  if(Y&&yTodo>0)h+='<button type="button" class="ptw-link" data-act="ptwday" data-val="y">きのうの単語（まだ '+yTodo+'個）</button>';
  if(dk===y)h+='<button type="button" class="ptw-link" data-act="ptwday" data-val="t">今日の単語にもどる</button>';
  /* 単語の一覧 */
  h+='<div class="ptw-lab">単語（'+ids.length+'）<small>● 覚えてた　● あやしい　● 忘れてた　○ まだ</small></div><div class="ptw-list">'+
    ids.map(function(id){var w=ptwW(id),x=r[id],c=x?(x[1]===3?"g3":x[1]===2?"g2":"g1"):"";
      return '<div class="ptw-li '+c+'"><i></i><b>'+esc(ptwWord(w))+'</b><span>'+esc(ptwMean(w))+'</span>'+(W.miss[id]?'<em>まちがえた</em>':'')+'</div>';}).join("")+'</div>';
  h+='<p class="ptw-foot">「忘れてた」を押した単語は、明日の復習にも出します。ここでの答えは自分でつける印なので、正答率には入れません。かかった時間は勉強時間に入ります。</p>';
  return h;
}
/* カード */
function ptwCardHtml(){
  var o=PTW.cur,it=o.q[o.pos],id=it[0],dir=it[1],w=ptwW(id),word=ptwWord(w),mean=ptwMean(w);
  var pct=Math.round(o.pos/o.q.length*100),again=o.g[id]?'<span class="ptw-again">もう一度</span>':'';
  var h='<div class="ptw-prog"><span>'+(o.pos+1)+' / '+o.q.length+'</span><div class="ptw-meter"><i style="width:'+pct+'%"></i></div></div>';
  h+='<div class="ptw-fc">'+again;
  if(dir==="rj"){
    h+='<div class="ptw-q">この意味は？</div><div class="ptw-wd">'+esc(word)+'</div>'+(w.kana?'<div class="ptw-kn">'+esc(w.kana)+'</div>':'')+'<div class="ptw-sp">'+ptwSpk(word)+'</div>';
  }else{
    h+='<div class="ptw-q">'+ptwLang()+'で言うと？</div><div class="ptw-mn">'+esc(mean)+'</div>';
  }
  if(PTW.flip){
    h+='<div class="ptw-ans">';
    h+='<div class="p59-pic ptw-pic" data-pic="'+esc(id)+'"></div>';
    if(dir==="rj")h+='<div class="ptw-mn">'+esc(mean)+'</div>';
    else h+='<div class="ptw-wd">'+esc(word)+'</div>'+(w.kana?'<div class="ptw-kn">'+esc(w.kana)+'</div>':'')+'<div class="ptw-sp">'+ptwSpk(word)+'</div>';
    if(w.exRu)h+='<div class="ptw-ex"><p>'+esc(w.exRu)+'</p>'+(w.exJa?'<small>'+esc(w.exJa)+'</small>':'')+'</div>';
    h+='</div>';
  }
  h+='</div>';
  /* いちばん下のボタン（スクロールしなくても届く位置に固定） */
  h+='<div class="ptw-foot2">'+(PTW.flip?
     '<div class="ptw-rate"><button type="button" class="r1" data-act="ptwrate" data-val="1"><b>忘れてた</b><small>少しあとにもう一度</small></button>'+
     '<button type="button" class="r2" data-act="ptwrate" data-val="2"><b>あやしい</b><small>少しあとにもう一度</small></button>'+
     '<button type="button" class="r3" data-act="ptwrate" data-val="3"><b>覚えてた</b><small>この回はおわり</small></button></div>'
     :'<button type="button" class="ptw-pri" data-act="ptwflip">答えを見る</button>')+'</div>';
  return h;
}
/* おわりの画面 */
function ptwDoneHtml(){
  var o=PTW.cur||{g:{}},ids=Object.keys(o.g),c={1:0,2:0,3:0},r=ptwRes(o.dk||PTW.dk);
  ids.forEach(function(id){c[o.g[id]]=(c[o.g[id]]||0)+1;});
  var weak=ids.filter(function(id){return o.g[id]<3;});
  var h='<div class="ptw-card ptw-end"><div class="ptw-k">おつかれさまでした</div><div class="ptw-big"><b>'+ids.length+'</b>語を復習しました</div>'+
    '<div class="ptw-sum"><span class="g3">覚えてた <b>'+c[3]+'</b></span><span class="g2">あやしい <b>'+c[2]+'</b></span><span class="g1">忘れてた <b>'+c[1]+'</b></span></div>'+
    '<p class="ptw-p">はじめの答えの数です。'+(c[1]?'忘れてた単語は、明日の復習にも出します。':'')+'</p></div>';
  if(weak.length){
    h+='<div class="ptw-lab">はじめに思い出せなかった単語</div><div class="ptw-list">'+weak.map(function(id){var w=ptwW(id),x=r[id];return '<div class="ptw-li '+(x&&x[1]===3?"g3":(o.g[id]===2?"g2":"g1"))+'"><i></i><b>'+esc(ptwWord(w))+'</b><span>'+esc(ptwMean(w))+'</span></div>';}).join("")+'</div>';
    h+='<button type="button" class="ptw-pri" data-act="ptwagain">この'+weak.length+'語だけもう一度</button>';
    h+='<button type="button" class="ptw-sub" data-act="ptwclose">終わる</button>';
  }else h+='<button type="button" class="ptw-pri" data-act="ptwclose">終わる</button>';
  return h;
}
function ptwRender(){
  var m=ptwEl();if(!PTW.open){m.className="";m.innerHTML="";return;}
  m.className="show";
  var title=PTW.view==="card"?ptwDayLabel(PTW.cur.dk)+"の単語":(ptwDayLabel(PTW.dk)+"の単語をまとめて復習");
  var body=PTW.view==="card"?ptwCardHtml():(PTW.view==="done"?ptwDoneHtml():ptwTopHtml());
  m.innerHTML='<div class="ptw-top"><button type="button" class="ptw-x" data-act="ptwclose" aria-label="閉じる">‹</button><b>'+title+'</b></div>'+
    '<div class="ptw-body'+(PTW.view==="card"?" is-card":"")+'">'+body+'</div>';
  /* 絵（ほかの画面と同じ描き方） */
  try{var pd=m.querySelector(".ptw-pic");if(pd){var pic=p59Pic(pd.getAttribute("data-pic"));if(pic)p66Fill(pd,pic);else pd.remove();}}catch(_){}
  /* 単語→意味のときは、カードが出たら読み上げる。意味→単語は答えを見たときに */
  if(PTW.view==="card"){
    var it=PTW.cur.q[PTW.cur.pos];
    if(!PTW.flip){ptwStartClock();if(it[1]==="rj"&&settings.ptwmute!==1)ptwSay(ptwWord(ptwW(it[0])));}
    else if(it[1]==="jr"&&settings.ptwmute!==1)ptwSay(ptwWord(ptwW(it[0])));
  }
  var b=m.querySelector(".ptw-body");if(b)b.scrollTop=0;
}
function ptwOpen(dk){
  PTW.open=1;PTW.view="top";PTW.dk=dk||ptwDayKey(0);PTW.flip=0;
  /* 今日が0個で、きのうの単語がまだ残っているとき（夜中をすぎた）は、きのうを開く */
  if(!dk){var T=ptwWords(PTW.dk);if(!T.ids.length){var y=ptwDayKey(-1),Y=ptwWords(y);if(Y.ids.length&&ptwDoneN(y,Y.ids)<Y.ids.length)PTW.dk=y;}}
  document.body.classList.add("p81-open");ptwRender();
}
function ptwClose(){
  if(PTW.view==="card")ptwStopClock();
  try{if(typeof p85RtFlush==="function")p85RtFlush();}catch(_){}
  PTW.open=0;PTW.cur=null;document.body.classList.remove("p81-open");ptwRender();try{render();}catch(_){}
}
function ptwBegin(o){PTW.cur=o;PTW.flip=0;PTW.view=o.q.length?"card":"top";ptwSaveRun(o);ptwRender();}
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;
  var a=el.getAttribute("data-act"),v=el.getAttribute("data-val");
  if(a==="ptwopen"){e.stopImmediatePropagation();e.preventDefault();ptwOpen();return;}
  if(!/^ptw/.test(a))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(a==="ptwclose")ptwClose();
  else if(a==="ptwdir"){ptwSet().dir=v;try{saveAll();}catch(_){}ptwRender();}
  else if(a==="ptwday"){PTW.dk=v==="y"?ptwDayKey(-1):ptwDayKey(0);ptwRender();}
  else if(a==="ptwstart")ptwBegin(ptwBuild(PTW.dk,v));
  else if(a==="ptwresume"){var o=ptwResume(PTW.dk);if(o)ptwBegin(o);else ptwRender();}
  else if(a==="ptwagain"){var c=PTW.cur;if(!c){ptwRender();return;}var weak=Object.keys(c.g).filter(function(id){return c.g[id]<3;});ptwBegin(ptwBuild(c.dk,"list",weak));}
  else if(a==="ptwflip"){PTW.flip=1;ptwRender();}
  else if(a==="ptwrate")ptwRate(+v);
  else if(a==="ptwsay")ptwSay(v);
},true);

/* ===== ホーム：大きなカードの「このあと」のすぐ下に「今日の単語 ○個」 =====
   ホームは1画面に収めたいので、「このあと」と同じ形の横長ボタン1本だけ（高さ約48px）。
   今日やることが全部終わったら、大きな「始める」ボタンをこの復習に変える（一日のしめくくり）。 */
function ptwHomeRow(){
  var dk=ptwDayKey(0),W=ptwWords(dk),n=W.ids.length,done=ptwDoneN(dk,W.ids),run=ptwResume(dk),sub;
  if(!n)sub='解いた単語がここにたまります';
  else if(run)sub='続きから '+(run.pos+1)+' / '+run.q.length;
  else if(done>=n)sub='全部「覚えてた」になりました';
  else sub=(done?'あと '+(n-done)+'個 ・ ':'')+'一日の終わりにまとめて思い出す';
  return '<button type="button" class="p87-more p87-mrow ptw-row" data-act="ptwopen"><span class="p87-mic">'+PTW_IC+'</span>'+
    '<span class="p87-mtx"><b>今日の単語 '+n+'個 ・ まとめて復習</b><small>'+sub+'</small></span>'+
    '<span class="p87-mgo">'+p81Ic("go",16)+'</span></button>';
}
if(typeof renderHome==="function"){
  var _ptwHome=renderHome;
  renderHome=function(){
    var h=String(_ptwHome.apply(this,arguments));
    try{
      var i=h.indexOf('<div class="p87-main">');if(i<0)return h;
      /* 大きなカードの中の、最初の横長ボタン（このあと／問題の数を変える）の後ろに入れる */
      var j=h.indexOf('p87-mrow',i);if(j<0)return h;
      var k=h.indexOf('</button>',j);if(k<0)return h;k+=9;
      h=h.slice(0,k)+ptwHomeRow()+h.slice(k);
      /* 今日やることが全部終わったあとの「始める」を、まとめ復習に */
      var dk=ptwDayKey(0),W=ptwWords(dk),left=W.ids.length-ptwDoneN(dk,W.ids);
      if(left>0&&h.indexOf('今日やることは全部できました')>=0){
        h=h.replace('<span>もう少しやるなら、今日のチャレンジがおすすめです。</span>','<span>しめくくりに、今日出てきた単語（'+left+'個）を思い出してみましょう。</span>')
           .replace(/(<button type="button" class="p87-cta" data-act=")p47chal(">[\s\S]*?<\/svg>)今日のチャレンジ/,'$1ptwopen$2今日の単語を復習');
      }
    }catch(_){}
    return h;
  };
}

(function(){
  var css='#ptw{display:none}#ptw.show{display:flex;flex-direction:column;position:fixed;inset:0;z-index:212;background:var(--bg);color:var(--ink)}'+
  '.ptw-top{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 6px}.ptw-top b{font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.ptw-x{flex:none;width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:24px;line-height:1;cursor:pointer}'+
  '.ptw-body{flex:1;overflow-y:auto;padding:4px 16px calc(28px + env(safe-area-inset-bottom));max-width:600px;width:100%;margin:0 auto;box-sizing:border-box}'+
  '.ptw-body.is-card{display:flex;flex-direction:column;padding-bottom:0}'+
  '.ptw-card{border:1px solid var(--line);border-radius:16px;background:var(--card);padding:14px;margin-bottom:12px}'+
  '.ptw-k{font-size:12.5px;color:var(--muted);font-weight:700}.ptw-big{display:flex;align-items:baseline;gap:4px;flex-wrap:wrap;font-size:14px;font-weight:700;margin-top:2px}.ptw-big b{font-size:30px;font-weight:800;line-height:1.1}.ptw-big span{margin-left:auto;font-size:12.5px;color:var(--muted)}'+
  '.ptw-meter{height:6px;border-radius:3px;background:var(--card2);overflow:hidden;margin-top:8px}.ptw-meter i{display:block;height:100%;background:var(--good,#1E9152);border-radius:3px;transition:width .3s}'+
  '.ptw-p{margin:10px 0 0;font-size:13.5px;line-height:1.7;color:var(--ink)}'+
  '.ptw-lab{display:flex;align-items:baseline;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--muted);font-weight:700;margin:14px 2px 6px}.ptw-lab small{font-size:11px;font-weight:600}'+
  '.ptw-seg{display:grid;grid-template-columns:1fr 1fr .8fr;gap:4px;padding:3px;border:1px solid var(--line);border-radius:12px;background:var(--card)}'+
  '.ptw-seg button{min-height:44px;border:0;border-radius:9px;background:none;color:var(--muted);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;line-height:1.25;padding:2px 4px}.ptw-seg button.on{background:var(--accent);color:#fff}'+
  '.ptw-pri{display:block;width:100%;min-height:52px;border:0;border-radius:14px;background:var(--accent);color:#fff;font:inherit;font-size:16.5px;font-weight:800;cursor:pointer;margin-top:12px}'+
  '.ptw-sub{display:block;width:100%;min-height:46px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font:inherit;font-size:14px;font-weight:700;cursor:pointer;margin-top:8px}'+
  '.ptw-link{display:block;margin:6px auto 0;border:0;background:none;color:var(--accent);font:inherit;font-size:13.5px;font-weight:700;cursor:pointer;min-height:44px;padding:0 10px}'+
  '.ptw-ok{margin-top:12px;padding:12px;border-radius:12px;border:1.5px solid var(--good,#1E9152);font-size:14px;font-weight:700;line-height:1.6}'+
  '.ptw-list{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}'+
  '.ptw-li{display:flex;align-items:baseline;gap:8px;padding:9px 12px;border-top:1px solid var(--line);font-size:13px;min-width:0}.ptw-li:first-child{border-top:0}'+
  '.ptw-li i{flex:none;width:9px;height:9px;border-radius:50%;border:1.5px solid var(--lineStrong,#999);box-sizing:border-box;align-self:center}.ptw-li.g3 i{background:var(--good,#1E9152);border-color:var(--good,#1E9152)}.ptw-li.g2 i{background:#D89614;border-color:#D89614}.ptw-li.g1 i{background:#D2553F;border-color:#D2553F}'+
  '.ptw-li b{font-size:15px;font-weight:700;flex:none;max-width:52%;overflow-wrap:anywhere}.ptw-li span{flex:1;min-width:0;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ptw-li em{flex:none;font-style:normal;font-size:10.5px;font-weight:800;color:#D2553F}'+
  '.ptw-foot{font-size:12px;color:var(--muted);line-height:1.7;margin:12px 2px 0}'+
  /* カード */
  '.ptw-prog{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;color:var(--muted);font-variant-numeric:tabular-nums}.ptw-prog .ptw-meter{flex:1;margin:0}.ptw-prog .ptw-meter i{background:var(--accent)}'+
  '.ptw-fc{position:relative;flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;border:1px solid var(--line);border-radius:18px;background:var(--card);padding:18px 14px 14px;margin:12px 0 0;overflow-y:auto;min-height:0}'+
  '.ptw-again{position:absolute;top:10px;left:12px;font-size:11px;font-weight:800;color:var(--accent);border:1px solid var(--accent);border-radius:99px;padding:1px 8px}'+
  '.ptw-q{font-size:12.5px;font-weight:700;color:var(--muted);margin-top:6px}'+
  '.ptw-wd{font-size:32px;font-weight:800;line-height:1.25;margin-top:8px;overflow-wrap:anywhere}.ptw-kn{font-size:14px;color:var(--muted);margin-top:2px}'+
  '.ptw-mn{font-size:22px;font-weight:800;line-height:1.4;margin-top:8px;overflow-wrap:anywhere}'+
  '.ptw-sp{margin-top:8px}.ptw-spk{width:48px;height:48px;border-radius:50%;border:1px solid var(--line);background:var(--card2);color:var(--accent);display:inline-flex;align-items:center;justify-content:center;cursor:pointer}'+
  '.ptw-ans{width:100%;margin-top:14px;padding-top:12px;border-top:1px dashed var(--lineStrong,#999);display:flex;flex-direction:column;align-items:center}'+
  '.ptw-pic{display:flex;justify-content:center;font-size:54px;line-height:1;margin:0 0 4px}#ptw .p59-pic.ptw-pic{width:auto!important;height:auto!important}#ptw .p59-pic.ptw-pic>svg,#ptw .p59-pic.ptw-pic>img{width:min(128px,17vh)!important;height:min(128px,17vh)!important}'+
  '.ptw-ex{margin-top:12px;padding:10px 12px;border-radius:12px;background:var(--card2);width:100%;box-sizing:border-box;text-align:left}.ptw-ex p{margin:0;font-size:15px;line-height:1.6}.ptw-ex small{display:block;font-size:12.5px;color:var(--muted);line-height:1.6;margin-top:2px}'+
  '.ptw-foot2{flex:none;padding:10px 0 calc(14px + env(safe-area-inset-bottom));background:var(--bg)}.ptw-foot2 .ptw-pri{margin-top:0}'+
  '.ptw-rate{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px}.ptw-rate button{min-height:58px;border-radius:14px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px}'+
  '.ptw-rate b{font-size:15px;font-weight:800}.ptw-rate small{font-size:10.5px;color:var(--muted);font-weight:600;white-space:nowrap}'+
  '.ptw-rate .r1{border-color:#D2553F}.ptw-rate .r1 b{color:#D2553F}.ptw-rate .r2{border-color:#D89614}.ptw-rate .r2 b{color:#B57A08}.ptw-rate .r3{border-color:#1C8048;background:#1C8048}.ptw-rate .r3 b,.ptw-rate .r3 small{color:#fff}'+
  'body.dark .ptw-rate .r2 b,[data-theme=dark] .ptw-rate .r2 b{color:#E8A93A}'+
  /* おわり */
  '.ptw-sum{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.ptw-sum span{flex:1;min-width:84px;text-align:center;padding:8px 4px;border-radius:12px;background:var(--card2);font-size:12px;font-weight:700}.ptw-sum b{display:block;font-size:20px}.ptw-sum .g3 b{color:var(--good,#1E9152)}.ptw-sum .g2 b{color:#D89614}.ptw-sum .g1 b{color:#D2553F}'+
  /* ホームの行：「このあと」と同じ形 */
  '.p87-main .ptw-row{margin-top:6px}'+
  '@media (max-width:350px){.ptw-seg button{font-size:11.5px}.ptw-rate small{display:none}.ptw-wd{font-size:28px}}';
  try{var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);}catch(_){}
})();
