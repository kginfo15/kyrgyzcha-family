/* ===== PHASE132：AIを学習の中心に（2026-12-26、ロシア語版だけ） =====
   Yuta の要望：単語の勉強などの基本は変えずに、①AIとの会話をトップ画面に出す ②今日やることは、AIが記録を全部見たうえで提案する
   ③リスニングは、これまでの学習をもとにAIが先に作っておく。

   ■ AIへの窓口は P132_AI の1か所だけ。いまは Claude の画面の中のAI（p55Sample）につながる。
     将来 GitHub などへ移すときは、P132_AI.text / P132_AI.json の中身（と p55Sample）だけを差しかえる。
     APIキーはこのファイルに書かないこと（移すときも、本人の端末に入れるか、中継サーバーに置く）。
   ■ アプリが決めること：問題の量、復習の日、勉強時間、%。
     AIが決めること：今日やることの順番と理由、ホームのひとこと、会話の話題、会話の返事、リスニングの文章。
     AIが使えないときは、今までどおりアプリの計算だけで動く（順番もひとことも）。
   ■ 保存
     ・会話のまとめ → settings.p98.h（phase98 と同じ形。src:"in" が印）。勉強時間・つまった言葉・次の会話の材料に入る。%は変えない。
     ・会話の全文（新しい20回）と今日の提案 → 端末 K.set+"_p132"、クラウドの文書 "ai"（端末どうしは足し合わせ）、バックアップ settings.p132bk。
       {day:{d,at,msg,basis,ord,why,talk}, tk:[{id,d,at,tp,role,min,up,m:[…]}], del:[id], wb:{言葉のid:1}（まとめが60件から消える前の、古い会話で使えた言葉）, cur:途中の会話（端末だけ）, ok:AIが初めて使えた時刻（端末だけ）}
     ・設定：settings.p132auto（0＝自動でAIを動かさない）、p132mute（1＝返事を自動で読み上げない）、p132fast（1＝速いAI）
   ■ 裏で動くのは、アプリを開いている間だけ。1日1回の提案と、1日1回のリスニング作り。失敗しても何も言わず、元の動きにもどる。
     最初の1回は、必ず本人がボタンを押したときに動かす（いきなり許可の画面を出さないため）。 */
var P132={st:null,open:0,v:"",busy:0,live:"",err:"",ask:0,mor:0,lis:null,act:0,tp:null,seen:""};
/* AIの返事が来ないまま固まらないように：5分半なにも届かなければ、あきらめる。
   （Claude の側にも約5分の上限がある。許可の画面を読んでいる時間も入るので、短くしないこと） */
function p132Limit(run,signal){
  return new Promise(function(ok,ng){
    var ab=typeof AbortController!=="undefined"?new AbortController():null,tm=null;
    var beat=function(){clearTimeout(tm);tm=setTimeout(function(){if(ab)try{ab.abort();}catch(_){}ng({code:"timeout"});},P132.wait||330000);};
    if(signal)signal.addEventListener("abort",function(){clearTimeout(tm);if(ab)try{ab.abort();}catch(_){}ng({code:"cancelled"});});
    beat();Promise.resolve().then(function(){return run(ab&&ab.signal,beat);}).then(function(r){clearTimeout(tm);ok(r);},function(e){clearTimeout(tm);ng(e);});
  });
}
var P132_AI={
  ready:async function(){return !!(await p55Sample());},
  /* input：文字列、または [{role,content}…]。opt：{fast＝速いAI, effort＝考える深さ（low/medium/high）, bg＝裏の仕事（急がない）, onText, signal} */
  _opt:function(o,sig,beat){o=o||{};var r={cache:false};if(o.fast)r.modelTier="quick";else r.effort=o.effort||"low";if(o.onText)r.onText=function(x){beat();o.onText(x);};if(sig)r.signal=sig;if(o.bg)r.fast=false;return r;},
  text:async function(input,opt){var s=await p55Sample();if(!s)throw {code:"none"};
    var r=await p132Limit(function(sig,beat){return s(input,P132_AI._opt(opt,sig,beat));},opt&&opt.signal);p132Ok();return String((r&&r.text)||"");},
  json:async function(input,opt){var s=await p55Sample();if(!s)throw {code:"none"};
    var r=await p132Limit(async function(sig,beat){var o=P132_AI._opt(opt,sig,beat);
      return s.json?await s.json(input,o):JSON.parse(String((await s(input,o)).text).replace(/^[^{]*/,"").replace(/[^}]*$/,""));},opt&&opt.signal);
    p132Ok();return r;}
};
(function(){
if(P47_LANG!=="ru"||typeof p98St!=="function"||typeof p97Load!=="function"||typeof p85Plan!=="function")return;

/* ================= 保存 ================= */
var KEY=K.set+"_p132",TKMAX=20,TKCHARS=150000,MSGMAX=120;
function fix(s){s=(s&&typeof s==="object")?s:{};if(!Array.isArray(s.tk))s.tk=[];if(!Array.isArray(s.del))s.del=[];return s;}
function load(){if(P132.st)return P132.st;var s=null;try{s=JSON.parse(localStorage.getItem(KEY)||"null");}catch(_){}return (P132.st=fix(s));}
/* 会話の全文は新しい20回まで。クラウドの1文書の上限（25万字）をこえないよう、合計15万字までにする */
function trim(s){s.tk.sort(function(a,b){return (b.at||0)-(a.at||0);});s.tk=s.tk.slice(0,TKMAX);
  /* 多すぎるときは、古い会話の解説の付け足し（例文・ポイント）を先に外し、それでも多ければ古い会話から消す */
  for(var i=s.tk.length-1;i>4&&JSON.stringify(s.tk).length>TKCHARS;i--){var T=s.tk[i];delete T.pt;Object.keys(T.fx||{}).forEach(function(k){delete T.fx[k].e;delete T.fx[k].ej;});}
  while(s.tk.length>1&&JSON.stringify(s.tk).length>TKCHARS)s.tk.pop();
  s.del=s.del.slice(-200);return s;}
function putLocal(){try{localStorage.setItem(KEY,JSON.stringify(load()));return true;}catch(_){return false;}}
function save(){trim(load());if(!putLocal())toast("端末の保存容量がいっぱいで、会話を保存できませんでした");try{p50Schedule();}catch(_){}}
function pub(){var s=load();return {day:s.day||null,tk:s.tk,del:s.del,wb:s.wb||null};}
function merge(a,b){
  a=fix(a);b=fix(b);var del={},by={},o={del:[]};
  a.del.concat(b.del).forEach(function(id){if(id&&!del[id]){del[id]=1;o.del.push(id);}});
  a.tk.concat(b.tk).forEach(function(x){if(!x||!x.id||del[x.id]||!Array.isArray(x.m))return;if(!by[x.id]||(x.up||0)>(by[x.id].up||0))by[x.id]=x;});
  o.tk=Object.keys(by).map(function(k){return by[k];});
  /* 今日の提案は、新しい日のもの。同じ日なら先に作ったほう（開くたびに順番が変わらないように） */
  var x=a.day,y=b.day;o.day=(x&&y)?(x.d===y.d?((x.at||0)<=(y.at||0)?x:y):(x.d>y.d?x:y)):(x||y||null);
  /* 古い会話で使えた言葉（増えるだけなので、両方を合わせる） */
  if(a.wb||b.wb){o.wb={};[a.wb,b.wb].forEach(function(w){Object.keys(w||{}).forEach(function(k){o.wb[k]=1;});});}
  ["cur","ok","try"].forEach(function(k){if(a[k]!=null)o[k]=a[k];});
  return trim(o);
}
var _pay=p50Payloads;p50Payloads=function(){var o=_pay.apply(this,arguments);o.ai=pub();return o;};
var _ad=p50Adopt;p50Adopt=function(id,obj){if(id==="ai"){P132.st=merge(load(),obj);putLocal();return;}return _ad.apply(this,arguments);};
/* 2台で同時に開いているとき、片方の会話を上書きで消さないように：クラウドへ書く直前に、会話の文書と設定を読み直して足し合わせる。
   （画面を閉じるときは、読み直しを待つ間に止められて保存できなくなるので、すぐ書く） */
var pulling=null;
async function pull(){
  var L=p50Payloads(),ids=["ai","settings"].filter(function(id){return JSON.stringify(L[id])!==P50.sent[id];});
  for(var i=0;i<ids.length;i++){try{
    var d=await P50.coll.doc(ids[i]).get(),b=d&&(typeof d.data==="function"?d.data():null);
    if(!b||typeof b.v!=="string"||b.v===P50.sent[ids[i]])continue;var o=JSON.parse(b.v);
    if(ids[i]==="ai"){P132.st=merge(load(),o);putLocal();}else{p85MergeSettings(o);_p50SaveAll();}
  }catch(_){}}
}
var _fl=p50Flush;
p50Flush=async function(){
  if(P50.coll&&P50.ready&&!P50.busy&&!document.hidden){if(!pulling)pulling=pull();try{await Promise.race([pulling,new Promise(function(r){setTimeout(r,6000);})]);}catch(_){}pulling=null;}
  return _fl.apply(this,arguments);
};
if(typeof exportData==="function"){var _ex=exportData;exportData=async function(){settings.p132bk=pub();try{return await _ex.apply(this,arguments);}finally{delete settings.p132bk;}};}
var _sa=saveAll;saveAll=function(){try{var b=settings.p132bk;if(b&&typeof b==="object"){delete settings.p132bk;P132.st=merge(load(),b);putLocal();}}catch(_){}return _sa.apply(this,arguments);};
/* 会話のまとめは、終わった直後に一度保存し、AIのふりかえりが届いたら書き足す。ほかの端末の古いほうで上書きしないよう、up が大きいほうを残す */
var _m98=p98Merge;p98Merge=function(a,b){var o=_m98.apply(this,arguments),by={};
  [a,b].forEach(function(s){((s&&s.h)||[]).forEach(function(r){if(r&&r.id&&(!by[r.id]||(r.up||0)>(by[r.id].up||0)))by[r.id]=r;});});
  o.h=o.h.map(function(r){return by[r.id]||r;});return o;};

window.p132Ok=function(){var s=load();if(!s.ok){s.ok=Date.now();putLocal();}};
function autoOn(){return settings.p132auto!==0;}
function cut(s,n){return s&&typeof s==="object"?"":p98Cut(s,n);}
function errMsg(e){var c=e&&e.code;
  if(c==="none")return "AIは、Claude のページとして開いたときに使えます";
  if(c==="cancelled")return "止めました";
  if(c==="timeout")return "AIの返事が届きませんでした。少し待ってから、もう一度試してください";
  if(!navigator.onLine)return "通信が切れています。つながったら、もう一度送ってください";
  return p55ErrMsg(e)||"うまくつながりませんでした";}
function ja1(w){return String(WMAP[w].meaning||"").split(/[、,;／]/)[0];}
/* 会話の「使ってみたい言葉」やひとことには、中身のある言葉を使う（彼ら・この・7 などは練習の目標にしにくい） */
var FUNC=/代名詞|疑問詞|前置詞|つなぎ|^数|数と名詞|時間・曜日|「私は|場所の言い方|基本表現|決まり文句/;
function content(id){return !!WMAP[id]&&!FUNC.test(WMAP[id].category||"");}
/* 場面に合う言葉の分野 */
var SCCAT={cafe:/食べ物|料理/,taxi:/交通|街|移動/,shop:/買い物|食べ物|服/,clinic:/身体|病院|健康/,home:/住居|住まい|台所/,intro:/人・家族|職業|人と人生/,free:/気持ち|基本動詞|趣味|余暇/};
var SCWORD=[[/病院|薬局|体の/,"clinic"],[/買|市場|店|値段/,"shop"],[/カフェ|レストラン|注文|ごはん|食/,"cafe"],[/駅|タクシー|バス|道|切符|旅/,"taxi"],[/家族|紹介|友だち|初めて/,"intro"],[/部屋|家|修理|ホテル/,"home"]];
function catOf(T){if(T.k)return SCCAT[T.k];for(var i=0;i<SCWORD.length;i++)if(SCWORD[i][0].test(T.t))return SCCAT[SCWORD[i][1]];return SCCAT.free;}

/* ================= 記録のまとめ（AIに渡すのは、ここで計算した数字と言葉だけ。名前などは入れない） ================= */
function dayDiff(k){return Math.round((new Date(todayKey()+"T12:00:00")-new Date(k+"T12:00:00"))/86400000);}
function chapters(){
  /* 全期間の、まとまり（文法の章・言葉の分野）ごとの正答率 */
  var B={},now=Date.now()/1000;
  Object.keys(P85.log).forEach(function(m){(P85.log[m]||[]).forEach(function(e){if(!Array.isArray(e))return;p85Keys(e).forEach(function(k){
    var b=B[k]||(B[k]={k:k,n:0,ok:0,rn:0,rok:0});b.n++;b.ok+=e[3]?1:0;if(now-e[0]<14*86400){b.rn++;b.rok+=e[3]?1:0;}});});});
  return Object.keys(B).map(function(k){return B[k];}).filter(function(b){return b.n>=8;}).sort(function(a,b){return a.ok/a.n-b.ok/b.n;});
}
function talkCand(){var m=p98Mat(p98DefRange()),a=[];m.miss.slice(0,8).concat(m.talkW,m.words.slice(0,40)).forEach(function(id){if(content(id)&&a.indexOf(id)<0)a.push(id);});return a.slice(0,16);}
function facts(P,cand){
  var L=[],pct=function(a,b){return b?Math.round(a/b*100)+"%":"なし";};
  try{var T=p85Totals();L.push("全期間：勉強した日 "+T.days+"日、解いた問題 "+T.n+"問、正答率 "+pct(T.ok,T.n)+"、勉強時間 "+p85HM(T.s)+"、習った言葉 "+T.learned+"語、覚えた言葉 "+T.known+"語");
    var W=T.W.slice(-6);if(W.length)L.push("週ごと（古い順）："+W.map(function(w){return w.k+"の週 "+w.n+"問・正答率"+(w.pct==null?"なし":w.pct+"%")+"・"+Math.round(w.s/60)+"分・"+w.days+"日";}).join(" ／ "));}catch(_){}
  try{var lv=p90Level();L.push("いまの現在地："+lv.cur.lv+" の "+lv.pct+"%");}catch(_){}
  try{var D=p85DaySecs(8);L.push("この7日の勉強（分）："+D.slice(0,7).map(function(x){return (x.d.getMonth()+1)+"/"+x.d.getDate()+" "+Math.round(x.s/60);}).join("、")+"。今日の予定 "+p85Goal()+"分");}catch(_){}
  try{var g=p112Gap();if(g>=2)L.push("前に勉強した日から "+g+"日あいている");}catch(_){}
  try{var pv=p97Prev();if(pv.kind==="log")L.push("前回の学習（"+(dayDiff(pv.d)===1?"昨日":dayDiff(pv.d)+"日前")+"）："+pv.n+"問、正答率 "+pct(pv.ok,pv.n)+"、まちがえた言葉："+(pv.miss.slice(0,10).map(function(id){return WMAP[id].word+"（"+ja1(id)+"）";}).join("、")||"なし"));}catch(_){}
  try{var C=chapters();if(C.length){var nm=function(b){return p85KeyName(b.k)+" 全期間"+b.n+"問中"+b.ok+"問正解（"+pct(b.ok,b.n)+"）、この14日 "+(b.rn?b.rn+"問中"+b.rok+"問正解（"+pct(b.rok,b.rn)+"）":"解いていない");};
    L.push("正答率が低い分野："+C.slice(0,5).map(nm).join(" ／ "));
    if(C.length>6)L.push("正答率が高い分野："+C.slice(-2).map(nm).join(" ／ "));}}catch(_){}
  try{var now=Date.now();L.push("復習の日をすぎた言葉 "+p85DueIds().length+"語");}catch(_){}
  try{var ww=p85WeakWords().slice(0,10);if(ww.length)L.push("この14日でよくまちがえる言葉："+ww.map(function(id){return WMAP[id].word+"（"+ja1(id)+"）";}).join("、"));}catch(_){}
  try{var R=p98Recs().slice(0,5);if(R.length)L.push("最近のAIとの会話："+R.map(function(r){return p98Md(r.d)+" 「"+cut(r.tp||"話題なし",30)+"」 "+(+r.min||0)+"分"+((r.w||[]).length?"、つまった言葉 "+r.w.slice(0,5).map(function(id){return WMAP[id]?WMAP[id].word:"";}).filter(Boolean).join("・"):"")+(r.nx?"、次の課題「"+cut(r.nx,60)+"」":"");}).join(" ／ "));else L.push("AIとの会話はまだしていない");}catch(_){}
  try{var pl=progLine();if(pl)L.push(pl);var l0=lvRecs()[0];if(l0&&l0.lv.nx)L.push("話す力を上げるために必要なこと："+cut(l0.lv.nx,80));}catch(_){}
  try{var ls=(p85Set().ls)||{},s7=0;for(var i=0;i<7;i++)s7+=ls[p98DayKey(i)]||0;L.push("この7日のリスニング "+Math.round(s7/60)+"分");}catch(_){}
  try{var ex=p85DaysLeft();if(ex!=null&&ex>=0)L.push("試験まであと "+ex+"日");var pur=p102S().pur;if(pur)L.push("学ぶ目的："+P102_PUR[pur]);}catch(_){}
  L.push("");L.push("今日やることの候補（量はアプリが決めたもの。変えられない）：");
  P.forEach(function(x,i){L.push(i+": "+x.title+"（"+x.amt+"）理由 "+cut(x.why,120));});
  L.push("");L.push("会話で使う言葉の候補："+cand.map(function(id,i){return i+"="+WMAP[id].word+"（"+ja1(id)+"）";}).join("、"));
  return L.join("\n");
}

/* ================= 朝の提案（1日1回） ================= */
function day(){var d=load().day;return d&&d.d===todayKey()?d:null;}
function itKey(x){return (x.k==="rev"||x.k==="new"||x.k==="talk")?x.k:x.k+"|"+String(x.act||"").replace(/^p98$/,"p132");}
/* AIの文に、記録にない数字が入っていたら使わない（作り話の数字を見せないため）。3以下の数は「まず2つ」などに使うので通す */
function numsOk(s,F){var ok={};(F.replace(/,/g,"").match(/\d+(?:\.\d+)?/g)||[]).forEach(function(n){ok[+n]=1;});
  return (String(s).replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248);}).replace(/,/g,"").match(/\d+(?:\.\d+)?/g)||[]).every(function(n){return +n<=3||ok[+n];});}
function started(P){return P.some(function(x){return x.done||(x.p102&&x.p102.n>0);})||!!(typeof P102!=="undefined"&&P102.cur);}
async function morning(){
  if(P132.mor)return;P132.mor=1;homeRefresh();
  try{
    var P=p85Plan(),cand=talkCand(),F=facts(P,cand),st0=started(P);
    var recent=p98Recs().slice(0,3).map(function(r){return r.tp;}).filter(Boolean);
    var r=await P132_AI.json("あなたは、日本人のロシア語学習者を毎日見ているコーチです。下は、アプリが全期間の記録から計算した事実です。これを全部読んで、今日の提案を作ってください。\n\n# 記録\n"+F+"\n\n"+
      "# 作るもの\n"+
      "order：今日やることの候補の番号を、やるとよい順に並べる。全部の番号を1回ずつ。\n"+
      "why：番号ごとに、今日それをやる理由。記録にもとづいて1文、50字まで。\n"+
      "msg：ホームに出すひとこと。記録から分かる具体的なこと（つまずいた言葉・分野・続いている点）と、今日どう進めるか。2文まで、合わせて42字まで。です・ます調。\n"+
      "basis：msg と order の根拠にした記録。2〜4項目、1項目45字まで。\n"+
      "talk：今日のAIとの会話の話題。t＝場面（日本語、14字まで。例「市場で買い物」）、role＝相手の役（日本語、8字まで）、w＝使わせたい言葉の候補の番号を3つ（その場面で自然に使えるもの）、why＝その話題にした理由（40字まで）。\n\n"+
      "# 決まり\n"+
      "・数字は、記録に書いてある数字だけをそのまま使う。自分で計算した数字や、記録にないことは書かない。\n"+
      "・ほめすぎない。責めない。専門用語をさける。日本語の意味（「買う」など）で書き、ロシア語は必要なときだけ。\n"+
      (recent.length?"・会話の話題は、最近の話題（"+recent.map(function(x){return "「"+cut(x,20)+"」";}).join("")+"）とちがうものにする。\n":"")+
      "・"+P55_SAFE+"\n\n"+
      '次のJSONだけを返す：{"order":[0],"why":{"0":""},"msg":"","basis":[""],"talk":{"t":"","role":"","w":[0],"why":""}}',{bg:!!P132.auto});
    if(!r||typeof r!=="object")throw {code:"bad"};
    var s=load(),d={d:todayKey(),at:Date.now(),msg:"",basis:[],ord:[],why:{},talk:null};
    var good=function(x,n){x=cut(x,n);return x&&numsOk(x,F)?x:"";};
    d.msg=good(r.msg,90);d.basis=(Array.isArray(r.basis)?r.basis:[]).map(function(x){return good(x,110);}).filter(Boolean).slice(0,4);
    var seen={};(Array.isArray(r.order)?r.order:[]).forEach(function(i){i=+i;if(P[i]&&!seen[i]){seen[i]=1;d.ord.push(itKey(P[i]));}});
    /* すでに何か始めていたら、順番は変えない（押そうとしたものが急に入れかわるのを防ぐ） */
    if(st0||started(p85Plan())||d.ord.length<P.length)d.ord=[];
    if(r.why&&typeof r.why==="object")P.forEach(function(x,i){var w=good(r.why[i],110);if(w)d.why[itKey(x)]=w;});
    var t=r.talk;if(t&&t.t)d.talk={t:cut(t.t,24),role:cut(t.role||"話し相手",14),why:good(t.why,80),w:(Array.isArray(t.w)?t.w:[]).map(function(i){return cand[+i];}).filter(Boolean).slice(0,3)};
    if(!d.msg&&!d.ord.length&&!d.talk)throw {code:"bad"};
    s.day=d;save();
  }finally{P132.mor=0;homeRefresh();}
}
/* 今日やることの順番と理由に反映（量・✓・復習の日はアプリのまま） */
var _plan=p85Plan;
p85Plan=function(){
  var it=_plan.apply(this,arguments);if(!Array.isArray(it))return it;
  try{
    var d=day(),cp=function(x){var o={};Object.keys(x).forEach(function(k){o[k]=x[k];});return o;};
    it=it.map(function(x){
      if(x.act==="p98"){x=cp(x);x.act="p132";x.title="AIと話す";if(!x.done)x.amt="約10分 ・ 話す";x.why="今日までの勉強に合わせた話題で、AIと会話します。直された文とつまった言葉は記録され、次の日の復習に入ります。";}
      if(x.k==="ylis"&&!x.done&&lisReady()){x=cp(x);x.amt+=" ・ 準備ずみ";}
      var w=d&&d.why&&d.why[itKey(x)];if(w){x=cp(x);x.why="AI："+w+"　"+x.why;}
      return x;});
    if(d&&d.ord&&d.ord.length){var pos={};d.ord.forEach(function(k,i){pos[k]=i;});
      it=it.map(function(x,i){return {x:x,i:i,p:pos[itKey(x)]};}).sort(function(a,b){return (a.p==null?99:a.p)-(b.p==null?99:b.p)||a.i-b.i;}).map(function(o){return o.x;});
      /* 最初の実力テストだけは、いつも先頭 */
      var T=it.filter(function(x){return x.k==="test";});if(T.length)it=T.concat(it.filter(function(x){return x.k!=="test";}));}
  }catch(_){}
  return it;
};
var _go=p85Go;p85Go=function(v){if(String(v)==="p132"){openTalk();return;}return _go.apply(this,arguments);};

/* 記録の画面：「レベル」のすぐ上に、会話の積み重ねを1行で */
var _st=renderP48Stats;renderP48Stats=function(){
  var h=String(_st.apply(this,arguments));
  try{var l=progLine(),i=h.indexOf('<div class="p81-h p89-h">レベル</div>');if(!l||i<0)return h;
    return h.slice(0,i)+'<div class="p81-h p89-h">AIとの会話</div><div class="p81-box"><button type="button" class="p81-row" data-act="p132stats"><span class="p81-ric">'+p81Ic("chat",20)+'</span><span class="p81-rtx"><b>'+l+'</b><small>前の会話・添削・ふりかえりを見る</small></span><span class="p81-rgo">'+p81Ic("go",16)+'</span></button></div>'+h.slice(i);
  }catch(_){return h;}
};

/* ================= リスニングを先に作っておく ================= */
function lisReady(){var s=p97Load();return !!(s.cur&&s.cur.d===todayKey()&&s.cur.p&&s.cur.p.src==="ai");}
function preListen(){
  if(P132.lis)return P132.lis;if(P97.busy)return null;var s=p97Load(),t=todayKey();
  if((s.cur&&s.cur.d===t&&s.cur.p)||p97IsDone())return null;
  var info=p97Prev();if(info.kind!=="log")return null;
  P132.lis=(async function(){
    try{var p=await p97AiPassage(info),s2=p97Load();p132Ok();
      if(!(s2.cur&&s2.cur.d===t&&s2.cur.p)&&t===todayKey()){s2.cur={d:t,p:p,n:1};p97Save();}
      P132.lisErr=null;return true;}catch(e){P132.lisErr=e||{};return false;}
    finally{P132.lis=null;homeRefresh();}
  })();
  return P132.lis;
}
var _aip=p97AiPassage;p97AiPassage=function(info){return p132Limit(function(){return _aip(info);});};
var _make=p97Make;
p97Make=async function(mode){
  var s=p97Load(),has=s.cur&&s.cur.d===todayKey()&&s.cur.p;
  /* 「待たずに、例文をつなげて聞く」を押したら、待つ画面をすぐ終わりにする */
  if(mode==="ex")P97.busy=0;
  /* 今日の最初の1本は、裏で作るときと同じ入口を通す（作っている最中に開いても、AIを2回使わない） */
  var job=mode==="ai"&&!has?preListen():null;
  if(!job)return _make.apply(this,arguments);
  p97Stop();P97.busy=1;P97.err="";p97Render();var ok=await job;
  if(!P97.busy)return;                                 /* 待っている間に例文を選んだ */
  P97.busy=0;
  if(ok){P97.view=null;P97.i=0;P97.pass=0;p97Render();return;}
  await _make("ex");P97.err=errMsg(P132.lisErr)+"。いまは例文をつなげた文章にしました。";p97Render();
};

/* ================= 裏で動かす順番：提案 → リスニング ================= */
async function auto(){
  if(P132.auto||!autoOn()||!load().ok||document.hidden||!navigator.onLine||P132.open)return;
  var s=load(),t=todayKey();if(!s.try||s.try.d!==t)s.try={d:t,m:0,l:0};
  P132.auto=1;
  try{
    if(!(await P132_AI.ready()))return;
    /* ふりかえりが作れなかった会話（途中で閉じた・通信が切れた）を、1つだけ作り直す */
    var rv=p98Recs().filter(function(r){return r.src==="in"&&r.rv===1&&dayDiff(r.d)<=3&&load().tk.some(function(t){return t.id===r.id;});})[0];
    if(rv){rv.rv=2;try{await review(rv.id);}catch(_){}}
    if(!day()&&s.try.m<2){s.try.m++;putLocal();try{await morning();}catch(_){}}
    if(!lisReady()&&load().try.l<1){var pr=preListen();if(pr){load().try.l++;putLocal();await pr;}}
  }catch(_){}finally{P132.auto=0;}
}
/* クラウドの記録を読み終えてから動かす（空の記録を見て提案を作らないように） */
(function wait(n){setTimeout(function(){if(typeof P50!=="undefined"&&(!P50.ready||P50.state==="connecting")){if(n<90)wait(n+1);return;}auto();},n?1000:1500);})(0);
document.addEventListener("visibilitychange",function(){if(!document.hidden)setTimeout(auto,1500);});

/* ================= ホーム ================= */
var IC_TALK='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11H10l-5 4v-4H4z"/></svg>';
function homeRefresh(){try{if(ui.bnav==="home"&&!ui.learnOpen&&!P132.open&&!document.body.classList.contains("p81-open")&&document.querySelector(".p87-home"))render();}catch(_){}}
/* AIがないときのひとこと：アプリの計算だけで作る */
function plainMsg(){
  try{var g=p112Gap();if(g>=3)return g+"日ぶりです。忘れかけた言葉から、少しだけ始めましょう。";}catch(_){}
  try{var p=p97Prev();if(p.kind==="log"){var ms=p.miss.filter(content);if(!ms.length)ms=p.miss;var m=ms.slice(0,2).map(function(id){return "「"+ja1(id).replace(/（.*$/,"")+"」";}).join("");
    if(m)return (dayDiff(p.d)===1?"昨日":"前回")+"は"+m+"でつまずきました。今日の復習で思い出しましょう。";
    if(p.n>=10)return (dayDiff(p.d)===1?"昨日":"前回")+"は "+p.n+"問中 "+p.ok+"問正解でした。今日も同じ調子で進めましょう。";}}catch(_){}
  try{var n=p85DueIds().length;if(n)return "復習の日をすぎた言葉が "+n+"語あります。先に思い出しておきましょう。";}catch(_){}
  return "今日の分は、上から順に進めれば大丈夫です。";
}
function msgHtml(){
  var d=day(),ai=d&&d.msg;
  return '<button type="button" class="p132-msg" data-act="p132why"><i class="'+(ai?"":"off")+'">'+(ai?"AI":"メモ")+'</i><span>'+esc(P132.mor?"AIがこれまでの記録を見て、今日の提案を作っています…":(ai?d.msg:plainMsg()))+'</span></button>';
}
function topic(){
  var d=day(),t=d&&d.talk,done=function(tp){return p98Recs().some(function(r){return r.d===todayKey()&&r.tp===tp;});};
  if(t&&!done(t.t))return {t:t.t,role:t.role,w:t.w,why:t.why,ai:1};
  var sc=p98Scene(p98Mat(p98DefRange()));return {t:sc,role:"",w:[],why:""};
}
function curLive(){var c=load().cur;return c&&!c.done&&c.m.some(function(x){return x.r==="u";})?c:null;}
function talkCard(){
  var c=curLive(),m=Math.round(p98DaySec(todayKey())/60),T=c?null:topic();
  var sub=c?"途中の会話「"+c.tp+"」のつづきから":(m?"今日 "+m+"分 ・ 次の話題："+T.t:"今日の話題："+T.t+" ・ 約10分");
  return '<button type="button" class="p132-card" data-act="p132open"><span class="p132-ci">'+IC_TALK+'</span><span class="p132-ct"><b>AIと話す</b><small>'+esc(sub)+'</small></span><span class="p132-cg">'+p81Ic("go",18)+'</span></button>';
}
var _home=renderHome;
renderHome=function(){
  var h=String(_home.apply(this,arguments)),i=h.indexOf('<div class="p87-main">');if(i<0||!p87Coach())return h;
  try{
    var o=h.replace('class="p47-home p87-home"','class="p47-home p87-home p132-home"');
    /* 1画面に収めるため、「何分できる？」と「今日の単語」は「このあと」のシートへ移す */
    o=o.replace(/<div class="p90-ask"[\s\S]*?<\/div>/,"").replace(/<button type="button" class="p87-more p87-mrow ptw-row"[\s\S]*?<\/button>/,"");
    o=o.replace('<div class="p87-main">','<div class="p87-main">'+msgHtml());
    /* 大きなカードの終わり（中に div があるので、数えて閉じる場所を探す） */
    var a=o.indexOf('<div class="p87-main">'),re=/<div\b|<\/div>/g,n=0,x,end=-1;re.lastIndex=a;
    while((x=re.exec(o))){n+=x[0]==="</div>"?-1:1;if(!n){end=re.lastIndex;break;}}
    if(end<0)return h;
    return o.slice(0,end)+talkCard()+o.slice(end);
  }catch(_){return h;}
};
/* 「このあと」のシート：今日の単語と、AIと話すの入口 */
var _sheet=p87PlanHtml;
p87PlanHtml=function(){
  var h=String(_sheet.apply(this,arguments));
  try{
    var W=ptwWords(ptwDayKey(0)).ids.length;
    var row=function(v,ic,t,s){return '<button type="button" class="p81-row" data-act="p87go" data-val="'+v+'"><span class="p81-ric">'+ic+'</span><span class="p81-rtx"><b>'+t+'</b><small>'+s+'</small></span><span class="p81-rgo">'+p81Ic("go",16)+'</span></button>';};
    var add=row("ptwopen",PTW_IC,"今日の単語 "+W+"個 ・ まとめて復習","一日の終わりにまとめて思い出す");
    var k='ほかのやり方</div><div class="p81-box">',i=h.indexOf(k);
    if(i>=0)h=h.slice(0,i+k.length)+add+h.slice(i+k.length);
  }catch(_){}
  return h;
};
/* ひとことを押したとき：もとにした記録を見せる */
function whySheet(){
  var d=day(),h="",n=(load().try||{}).h||0;
  if(P132.mor)h='<p class="p132-p">AIがこれまでの記録を見て、今日の提案を作っています。1〜2分かかることがあります。閉じても続きます。</p>';
  else if(d){
    h='<p class="p132-p"><b>'+esc(d.msg||plainMsg())+'</b></p>';
    if(d.basis.length)h+='<div class="p81-h">もとにした記録</div><ul class="p132-ul">'+d.basis.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul>';
    if(d.talk)h+='<div class="p81-h">今日の会話</div><p class="p132-p">「'+esc(d.talk.t)+'」'+(d.talk.why?'<br>'+esc(d.talk.why):'')+'</p>';
    h+='<p class="p132-s">'+(d.ord.length?'今日やることの順番も、AIが並べました。':'今日の分をもう始めていたので、順番はそのままにしました。')+'問題の量と復習の日は、アプリが計算しています。</p>';
  }else h='<p class="p132-p"><b>'+esc(plainMsg())+'</b></p><p class="p132-p">これはアプリの計算だけで出しています。AIに頼むと、これまでの全部の記録を見て、今日やることの順番と理由、会話の話題を考えます。</p>';
  if(!P132.mor&&n<3)h+='<button type="button" class="p47-btn'+(d?'':' primary')+' p132-w" data-act="p132mor">'+(d?'もう一度考えてもらう':'AIに記録を見てもらう')+'</button>';
  if(P132.merr)h+='<p class="p132-e" role="alert">'+esc(P132.merr)+'</p>';
  h+='<button type="button" class="p132-tg" data-act="p132auto" role="switch" aria-checked="'+autoOn()+'"><span><b>毎日、自動で用意する</b><small>その日はじめて開いたときに、AIが提案とリスニングを作ります。Claude の利用量を少し使います。</small></span><i class="'+(autoOn()?"on":"")+'">'+(autoOn()?"入":"切")+'</i></button>'+
    '<p class="p132-s">AIに渡すのは、正答率・時間・言葉などの学習の記録だけです。名前やメールアドレスは渡しません。</p>';
  p85Sheet("今日の提案",h);
}
async function askMorning(){
  var s=load(),t=todayKey();if(!s.try||s.try.d!==t)s.try={d:t,m:0,l:0};s.try.h=(s.try.h||0)+1;putLocal();P132.merr="";
  var old=s.day,pr=morning();whySheet();
  try{await pr;}catch(e){load().day=old;P132.merr=errMsg(e)+"。アプリの計算のままで進められます。";}
  var m=document.getElementById("p85sheet");if(m&&m.className==="show"&&m.querySelector(".p132-tg"))whySheet();else homeRefresh();
  if(!P132.merr)auto();
}

/* ================= 会話 ================= */
/* 今日使いたい言葉を3つ：AIが選んだもの → 場面に合う分野の、習った言葉（よくまちがえる・復習が近い順） → 最近の言葉 */
function pickWords(T){
  var a=(T.w||[]).slice(),c=talkCand(),re=catOf(T);
  if(re&&a.length<3){var weak={};try{p85WeakWords().forEach(function(id,i){weak[id]=i+1;});}catch(_){}
    var L=Object.keys(progress).filter(function(id){var p=progress[id];return p&&p.status&&p.status!=="new"&&content(id)&&re.test(WMAP[id].category||"")&&!/\s/.test(WMAP[id].word)&&a.indexOf(id)<0;});
    L.sort(function(x,y){return (weak[x]||999)-(weak[y]||999)||(progress[x].nextReview||0)-(progress[y].nextReview||0);});a=a.concat(L.slice(0,3-a.length));}
  for(var i=0;i<c.length&&a.length<3;i++)if(a.indexOf(c[i])<0)a.push(c[i]);
  return a.filter(function(id){return WMAP[id];}).slice(0,3);
}
function lvText(){var l=p98Lv();return {A1:"CEFR A1（入門）。1文は7語くらいまで。現在形が中心",A2:"CEFR A2（初級）。1文は11語くらいまで。過去・未来もよい",B1:"CEFR B1（中級）。ふつうの文でよい"}[l]||"CEFR A1（入門）";}
function rules(c){
  var known=[];try{known=VOCAB.filter(function(w){return p47IsKnown(w.id)&&!/\s/.test(w.word);}).slice(-80).map(function(w){return w.word;});}catch(_){}
  var m=p98Mat(p98DefRange()),gr=m.ch.map(function(g){try{return p85ChName(g);}catch(_){return "";}}).filter(Boolean);
  var R=p98Recs().filter(function(r){return r.id!==c.id;}).slice(0,3),mx=[];R.forEach(function(r){(r.mx||[]).forEach(function(x){if(mx.length<5)mx.push("「"+x[0]+"」→「"+x[1]+"」");});});
  return "あなたは、日本人のロシア語学習者の会話練習の相手です。\n学習者のレベル："+lvText()+"。\n場面："+c.tp+"。あなたの役："+(c.role||"その場面で自然な話し相手")+"。学習者は日本から来た人の役です。\n\n"+
    "# 学習者について\n"+(c.w.length?"今日使わせたい言葉："+p98W(c.w,3)+"。学習者がこの言葉を使いたくなる質問をする（言葉そのものを先に言いすぎない）。\n":"")+
    (gr.length?"最近学んでいる文法："+gr.join("、")+"。\n":"")+(mx.length?"前にまちがえた文："+mx.join("、")+"。似た形をもう一度使う機会を作る。\n":"")+
    (R[0]&&R[0].nx?"前回の課題："+cut(R[0].nx,80)+"\n":"")+(known.length?"習った言葉（なるべくこの中から使う）："+known.join(", ")+"\n":"")+
    "\n# 返事の形（この行の形だけ。1行に1つ、順番どおり。いらない行は書かない。マークダウンや絵文字は使わない）\n"+
    "FIX: 学習者の直前のロシア語に、はっきりしたまちがいがあるときだけ、正しい文をまるごと書く\n"+
    "WHY: FIX を書いたときだけ。なぜ直すかを日本語で、初心者が読んで分かるように1〜2文。どの言葉の、どの文字が、何のために変わるか（性・格・動詞の形など）を具体的に書く\n"+
    "NOTE: 学習者が日本語で質問したとき、または日本語で答えたときだけ。日本語の説明と、ロシア語での言い方\n"+
    "RU: 役としてのロシア語のせりふ。1〜2文。最後は答えやすい質問を1つだけ\n"+
    "JA: RU の自然な日本語訳\n"+
    "HINT: 学習者が次に言えそうなロシア語の短い返事の例 = その日本語訳\n\n"+
    "# 決まり\n・RU・FIX・HINT のロシア語には、アクセント記号（а́ のように母音の後ろに付ける記号）を付ける。1音節の言葉には付けない。\n"+
    "・次のことは、まちがいとして直さない：アクセント記号がない、ё を е と書いた、大文字と小文字、句読点、音声入力による小さな書きまちがい、短い答え（「Да」「Чай」など、会話として自然なもの）。\n"+
    "・FIX を書いても、会話は止めずに RU で続ける。\n・学習者の言いたいことが分からないときは、RU でやさしく聞き返す。\n・学習者の名前・住所・電話番号・勤め先は聞かない。\n・"+P55_SAFE;
}
var TAG=/^\s*[*_`]*(FIX|WHY|NOTE|RU|JA|HINT)[*_`]*\s*[:：]\s*[*_`]*\s*(.*)$/;
function parse(raw){
  var o={r:"a",t:"",ja:"",fix:"",why:"",note:"",hint:"",hja:""},cur="",key={FIX:"fix",WHY:"why",NOTE:"note",RU:"t",JA:"ja",HINT:"hint"},any=0;
  String(raw||"").replace(/\r|\*+|`+/g,"").split("\n").forEach(function(l){
    if(!l.trim())return;var m=TAG.exec(l);
    if(m){any=1;cur=key[m[1]];o[cur]=(o[cur]?o[cur]+" ":"")+m[2].trim();}
    else if(cur)o[cur]+=" "+l.trim();
    else if(!/^\s*(F|FI|FIX|W|WH|WHY|N|NO|NOT|NOTE|R|RU|J|JA|H|HI|HIN|HINT)\s*$/.test(l))o.t+=(o.t?" ":"")+l.trim();});
  if(/^[-－ー—なし。\s]*$/.test(o.fix)){o.fix="";o.why="";}
  var hp=o.hint.split(/\s*[=＝]\s*/);o.hint=hp[0].trim();o.hja=(hp[1]||"").trim();
  ["t","fix","hint"].forEach(function(k){o[k]=acc(cut(o[k],400));});["ja","why","note","hja"].forEach(function(k){o[k]=cut(o[k],500);});
  o.any=any;return o;
}
/* アクセントの位置：単語帳にある形は、AIの付けた印より単語帳を優先する。1音節の言葉の印は消す */
function acc(t){
  if(!P132.am){var M=P132.am={};VOCAB.forEach(function(w){var a=String(w.accent||"");if(!a||/\s/.test(a)||a.indexOf("\u0301")<0)return;var k=a.replace(/\u0301/g,"").toLowerCase();M[k]=(k in M&&M[k]!==a.toLowerCase())?0:a.toLowerCase();});}
  return String(t||"").replace(/[А-Яа-яЁё\u0301]+/g,function(x){
    var p=x.replace(/\u0301/g,""),v=(p.match(/[аеёиоуыэюя]/gi)||[]).length;if(v<2)return p;
    var a=P132.am[p.toLowerCase()];if(!a)return x;return p.charAt(0)===p.charAt(0).toLowerCase()?a:a.charAt(0).toUpperCase()+a.slice(1);});
}
function norm(s){return p98Norm(s);}
function usedIn(id,txt){
  var w=norm(WMAP[id].word),n=" "+norm(txt)+" ";if(!w)return false;if(n.indexOf(" "+w+" ")>=0)return true;
  if(/\s/.test(w))return false;
  return n.trim().split(" ").some(function(x){if(!x)return false;try{var L=p72Look(x);if(L&&L.id)return L.id===id;}catch(_){}var st=p97Stem(w);return st.length>=4&&x.indexOf(st)===0;});
}
function usedSet(c){var o={};c.m.forEach(function(x){if(x.r!=="u"||x.x||x.o)return;c.w.forEach(function(id){if(!o[id]&&usedIn(id,x.t))o[id]=1;});});return o;}
function newCur(T){return {id:"T"+Date.now().toString(36)+Math.floor(Math.random()*1296).toString(36),at:Date.now(),d:todayKey(),tp:T.t,role:T.role||"",w:pickWords(T),m:[],sec:0};}
function apiMsgs(c){
  var a=[{role:"user",content:rules(c)+"\n\nでは、役として最初のひとことを話しかけてください（RU・JA・HINT だけ）。"}];
  c.m.filter(function(x){return !x.x;}).slice(-40).forEach(function(x){
    var t=x.r==="u"?(x.q?"（日本語で質問。NOTE で答えてから、RU で場面にもどってください）":"")+x.t:["fix:FIX","why:WHY","note:NOTE","t:RU","ja:JA"].map(function(k){k=k.split(":");return x[k[0]]?k[1]+": "+x[k[0]]:"";}).filter(Boolean).join("\n");
    /* 同じ側が続くときは1つにまとめる */
    if(a[a.length-1].role===(x.r==="u"?"user":"assistant"))a[a.length-1].content+="\n"+t;else a.push({role:x.r==="u"?"user":"assistant",content:t});});
  if(a[a.length-1].role!=="user")a.push({role:"user",content:"（つづけてください）"});
  return a;
}
async function reply(){
  var c=load().cur;if(!c||P132.busy)return;
  P132.busy=1;P132.live="";P132.err="";P132.ab=typeof AbortController!=="undefined"?new AbortController():null;var t0=Date.now(),my=P132.tok=(P132.tok||0)+1;draw(1);
  try{
    var raw=await P132_AI.text(apiMsgs(c),{fast:settings.p132fast===1,signal:P132.ab&&P132.ab.signal,onText:function(o){if(my!==P132.tok)return;P132.live=String((o&&o.text)||"");liveDraw();}});
    if(my!==P132.tok)return;
    var o=parse(raw);if(!o.t&&!o.note)throw {code:"bad"};
    var last=c.m[c.m.length-1];
    if(!last||last.r!=="u"||(o.fix&&norm(o.fix)===norm(last.t))){o.fix="";o.why="";}
    delete o.any;Object.keys(o).forEach(function(k){if(o[k]==="")delete o[k];});
    c.m.push(o);c.slow=Date.now()-t0>12000;P132.act=Date.now();putLocal();
    P132.busy=0;P132.live="";draw(1);
    if(P132.open&&P132.v==="chat"&&settings.p132mute!==1&&o.t)say(o.t);
  }catch(e){
    if(my!==P132.tok)return;P132.busy=0;P132.live="";
    /* 断られた文は、次からAIに送らない（残すと、ずっと断られつづけるため） */
    if(e&&e.code==="refused"){var l=c.m[c.m.length-1];if(l&&l.r==="u"){l.x=1;putLocal();}P132.err="その内容には答えられませんでした。別の言い方で送ってください";P132.retry=0;}
    else{P132.err=e&&e.code==="bad"?"AIの返事がうまく読めませんでした":errMsg(e);P132.retry=1;}
    draw(1);
  }
}
function send(){
  var c=load().cur,ta=document.getElementById("p132in");if(!c||!ta||P132.busy)return;var t=ta.value.trim();
  if(!t){toast("ロシア語か日本語で、ひとこと入れてください");return;}
  if(t.length>500){toast("長すぎます。500字までにしてください");return;}
  if(c.m.length>=MSGMAX){toast("会話が長くなりました。ここで終わって、新しい話題を始めましょう");return;}
  /* 失敗したあとに書き直して送った場合：前の文は残して、続けて送る */
  var m={r:"u",t:t};if(P132.q)m.q=1;P132.q=0;
  /* 直前のヒントをそのまま入れた文は、力の目安と「使えた言葉」には数えない */
  var la=lastAi(c);if(la&&la.hint&&norm(la.hint)===norm(t)&&toks(t).length>1)m.h=1;
 c.m.push(m);P132.act=Date.now();putLocal();ta.value="";size(ta);unlock();reply();
}
/* 読み上げ：iPhone は、押した直後に一度読み上げを使っておかないと、あとから自動で鳴らせない */
function unlock(){try{if(settings.p132mute===1||!window.speechSynthesis)return;var u=new SpeechSynthesisUtterance(" ");u.volume=0;speechSynthesis.speak(u);}catch(_){}}
function say(t,slow,tap){try{if(tap&&typeof NS_TAP!=="undefined")NS_TAP=Date.now();speak(p97Clean(t)||t,slow?0.6:0.9);}catch(_){}}
function hush(){try{speechSynthesis.cancel();}catch(_){}}

/* ---- 時間：この画面を見ていて、2分以内に何かした間だけ数える ---- */
setInterval(function(){
  if(!P132.open||P132.v!=="chat"||document.hidden||Date.now()-P132.act>120000)return;
  var c=load().cur;if(!c||c.done||!c.m.some(function(x){return x.r==="u"&&!x.o;}))return;c.sec+=5;if(c.sec%20===0)putLocal();
  var e=document.getElementById("p132min");if(e)e.textContent=minTxt(c);
},5000);
function mins(c){return Math.max(1,Math.min(P98_MAXMIN,Math.round(c.sec/60)));}
function minTxt(c){return (c.sec<60?"1分未満":Math.floor(c.sec/60)+"分")+(c.role?" ・ 相手："+c.role:"");}

/* 会話で使えた言葉：学習者が自分で書いたロシア語の中の、単語帳にある言葉（変化した形も）。
   直された文では、直したあとも形が変わらなかった言葉だけを「使えた」に数える。形を直された言葉は fix に入れる。
   定着率・現在地の%（progress と P85.log）には書かない。 */
function toks(t){return norm(t).split(/[\s-]+/).filter(function(x){return /[а-я]/.test(x);});}
/* 日本語がまじった文（「собака ってどういう意味？」など）は、知らない言葉を聞いていることが多いので数えない */
function isJa(t){return /[\u3040-\u30ff\u4e00-\u9fff]/.test(t);}
function own(x){return x.r==="u"&&!x.x&&!x.o&&!x.q&&!x.h&&!isJa(x.t);}
function fixOf(m,i,fx){if(fx&&fx[i])return fx[i].k==="ok"||fx[i].k==="b"?"":fx[i].c;for(var j=i+1;j<m.length&&m[j].r!=="u";j++)if(m[j].fix)return m[j].fix;return "";}
function wordsUsed(m,fx){
  var ok={},fixd={},memo={};
  m.forEach(function(x,i){if(!own(x))return;var f=fixOf(m,i,fx),fs=f?toks(f):null;
    toks(x.t).forEach(function(w){var id=w in memo?memo[w]:(memo[w]=p98Id(w));if(!id)return;if(fs&&fs.indexOf(w)<0)fixd[id]=1;else ok[id]=1;});});
  return {ok:Object.keys(ok),fix:Object.keys(fixd).filter(function(id){return !ok[id];})};
}
/* これまでの会話で使えた言葉の数。まとめ（settings.p98.h）から毎回数えるので、作り直しや続きで二重にならず、2台でもずれない。
   まとめは60件で古いものから消えるので、40件より古い会話の言葉は wb に移しておく */
function fold(){var s=load();p98Recs().slice(40).forEach(function(r){if(r.src!=="in")return;if(!s.wb)s.wb={};(r.u||[]).forEach(function(id){s.wb[id]=1;});});}
function wuN(){var w={};Object.keys(load().wb||{}).forEach(function(id){w[id]=1;});p98Recs().forEach(function(r){if(r.src==="in")(r.u||[]).forEach(function(id){w[id]=1;});});return Object.keys(w).filter(function(id){return WMAP[id];}).length;}
/* 話した量（アプリが数える。AIには数えさせない） */
function stat(m,fx){var L=0,W=0,O=0,H=0;m.forEach(function(x,i){if(x.r==="u"&&x.h)H++;if(!own(x))return;var n=toks(x.t).length;if(!n)return;L++;W+=n;if(!fixOf(m,i,fx))O++;});return {n:L,w:W,avg:L?Math.round(W/L*10)/10:0,ok:O,h:H};}
var LVN=["","A1 前半","A1 後半","A2 前半","A2 後半","B1 前半","B1 後半"],LVMIN=4,LVW=12;
function lvRecs(){return p98Recs().filter(function(r){return r.lv&&r.lv.s>=1&&r.lv.s<=6;});}
/* 1回ごとのぶれをならすため、最近5回のまん中の値を「話す力の目安」にする */
function lvNow(){var a=lvRecs().slice(0,5).map(function(r){return r.lv.s;}).sort(function(x,y){return x-y;});return a.length?a[Math.floor((a.length-1)/2)]:0;}

/* ---- 終わる：まず記録を保存し、そのあとAIのふりかえりを書き足す ---- */
function record(c){
  var tkO=load().tk.filter(function(x){return x.id===c.id;})[0];
  var S=p98St(),mx=[],old=S.h.filter(function(r){return r.id===c.id;})[0];
  c.m.forEach(function(x,i){if(x.fix&&!x.o){for(var j=i-1;j>=0&&(c.m[j].r!=="u"||c.m[j].x);j--);if(j>=0)mx.push([cut(c.m[j].t,120),cut(x.fix,120),cut(x.why||"",160)]);}});
  var m=c.m.filter(function(x){return !x.x&&!x.o;}).map(function(x){var o={r:x.r,t:x.t};["ja","fix","why","note","q","h"].forEach(function(k){if(x[k])o[k]=x[k];});return o;});
  /* つづきを話して終えたとき：前の添削とレベルは、新しいふりかえりが届くまで残す。自分の文が増えていなければ、作り直さない */
  var nu=function(a){return a.filter(function(x){return x.r==="u";}).length;},fx=tkO&&tkO.fx||null,same=!!(old&&tkO&&!old.rv&&nu(tkO.m)===nu(m));
  if(same){old.min=mins(c);old.up=tkO.up=Date.now();tkO.min=old.min;c.done=1;save();try{saveAll();}catch(_){}return old;}
  var U=wordsUsed(m,fx);
  var r={id:c.id,d:c.d,at:Date.now(),up:Date.now(),min:mins(c),tp:cut(c.tp,80),u:U.ok,uf:U.fix,uw:[],w:(old&&old.w)||[],ww:(old&&old.ww)||[],mx:mx.slice(-8),ok:(old&&old.ok)||"",nx:(old&&old.nx)||"",hs:"",src:"in",rv:1};if(old&&old.lv)r.lv=old.lv;if(old&&old.g)r.g=old.g;
  S.h=[r].concat(S.h.filter(function(x){return x.id!==c.id;})).slice(0,P98_MAXREC);fold();
  var s=load();s.tk=[{id:c.id,d:c.d,at:c.at,tp:c.tp,role:c.role,min:r.min,up:r.up,m:m,fx:fx||undefined,pt:tkO&&tkO.pt||undefined}].concat(s.tk.filter(function(x){return x.id!==c.id;}));
  c.done=1;save();try{saveAll();}catch(_){}
  return r;
}
async function finish(quiet){
  var c=load().cur;if(!c)return;P132.tok=(P132.tok||0)+1;try{if(P132.busy&&P132.ab)P132.ab.abort();}catch(_){}P132.busy=0;P132.live="";P132.err="";hush();
  if(!c.m.some(function(x){return x.r==="u"&&!x.x&&!x.o;})){load().cur=null;putLocal();if(!quiet)close();return;}
  var r=record(c);if(quiet)return;
  P132.v="end";P132.hb=0;P132.rec=r.id;if(r.rv)endReview();else draw();
}
/* 作成中・失敗の印は、会話ごとに持つ（待っている間に、ほかの会話のふりかえりを開けるように） */
P132.sum={};P132.serr={};
async function endReview(){
  var id=P132.rec;if(P132.sum[id])return;P132.sum[id]=1;delete P132.serr[id];draw();
  try{await review(id);}catch(e){P132.serr[id]="記録は保存しました。AIのふりかえりは作れませんでした（"+errMsg(e)+"）";}
  delete P132.sum[id];if(P132.open&&P132.v==="end"&&P132.rec===id)draw();
}
/* 保存した全文をAIに見せて、①1文ずつの添削 ②話す力の目安 ③つまった言葉・よくできたこと・次の課題 を作り、記録に足す */
async function review(id){
  var t=load().tk.filter(function(x){return x.id===id;})[0];if(!t)throw {code:"bad"};
  var up=t.up,US=[],tr=t.m.map(function(x,i){if(x.r==="u"){US.push(i);return "["+US.length+"] 学習者"+(x.q?"（日本語の質問）":x.h?"（ヒントの文をそのまま入れた）":"")+": "+x.t;}return "相手: "+(x.t||x.note);}).join("\n");
  if(tr.length>24000)tr="（前半は省略）\n"+tr.slice(-24000);
  var GD=window.P72_GUIDE||[],S=stat(t.m),can=S.n>=LVMIN&&S.w>=LVW;
  var j=await P132_AI.json("あなたは、日本人にロシア語を教える、ていねいな先生です。次は、学習者とAIの会話練習の記録です。会話が終わったので、学習者の文を1つずつ細かく見て、ふりかえりを作ってください。\n\n# 会話（場面："+cut(t.tp,60)+"）\n"+tr+"\n\n"+
    "# 作るもの\n"+
    "s：学習者の文の添削。番号 i は [ ] の数字。学習者の文を、1つも抜かさず全部入れる（見落としを防ぐため）。\n"+
    "  k：\"ok\"＝そのままでよい（c・j・w は書かない） ／ \"fix\"＝文法や語のまちがいがある ／ \"b\"＝まちがいではないが、もっと自然な言い方がある ／ \"ja\"＝日本語で書いた文（ロシア語での言い方を教える）\n"+
    "  c：直した文、またはすすめる言い方を、文まるごと。学習者の言いたいことと、レベルに合う易しさを変えない。母音の後ろにアクセント記号（а́）を付ける。1音節の言葉には付けない\n"+
    "  j：c の日本語訳\n"+
    "  w：直すところを、1つずつ全部、日本語でくわしく説明する。①どの言葉の、どの文字が、どう変わるか ②なぜその形か（名詞の性・格・動詞の形・語順など。文のどの言葉がその形を求めているか） ③学習者の書いた形だと、どう聞こえるか、何の形になるか。文法の用語には短い説明を付け、初心者が初めて読んで分かるように。直しが1つなら250字まで、いくつもあるなら400字まで\n"+
    "  e：k が fix のときだけ。同じ直しが出てくる、別の短い例文を1つ（やさしい言葉で。アクセント記号付き）。ej：その日本語訳\n"+
    "  次のことは直さない：アクセント記号がない、ё を е と書いた、大文字と小文字、句読点、音声入力による小さな書きまちがい、会話として自然な短い答え\n"+
    "pt：今回の会話全体を見た、大事なポイントの解説を1〜3つ。くり返し出たまちがい、または次に伸ばすと効果が大きいところ。t＝見出し（20字まで）、b＝学習者の実際の文を引いて、日本語とロシア語の考え方のちがいや、形の選び方の手順をくわしく（250字まで）。1文ごとの説明のくり返しにしない\n"+
    "g：いま読み直すとよい文法の章。下の一覧の番号を、大事な順に2つまで。この会話のまちがい・言えなかったことに直接関係する章だけ（なければ空）。why＝この会話のどこからそう思ったか（70字まで。数字は書かない）\n"+
    "  章の一覧："+GD.map(function(x,i){return i+"="+x.t;}).join("、")+"\n"+
    "ok：よくできたこと。学習者の実際の文を引いて、どの形が正しく使えたか。1〜2文、120字まで。ほめすぎない\nnx：次の会話で試すこと。具体的に1つ、使うとよい言い方の例も入れて、100字まで\n"+
    "w：学習者が言えなかった・まちがえた・日本語で聞いたロシア語の言葉。辞書の形（名詞は主格の単数、動詞は不定形）で5つまで。なければ空\n"+
    (can?"lv：この会話に出た学習者のロシア語だけから見た、話す力の目安。n＝1〜6の数字、why＝そう見た理由（できている形と、まだ出ていない・くずれる形を具体的に。100字まで）、next＝次の段階に上がるために必要なこと（60字まで）\n"+
      "  1＝A1前半：あいさつや単語だけ、決まった短い言い方\n  2＝A1後半：「わたしは〜がほしい」など、現在形の短い文を自分で作れる。格はよくまちがえる\n  3＝A2前半：身近なことを短い文でつなげて話せる。過去形や「〜を」「〜で」の形が少し使える\n"+
      "  4＝A2後半：過去・未来と、おもな格をだいたい正しく使い、理由や予定を2〜3文で言える\n  5＝B1前半：完了体と不完了体、複文（что・потому что・который など）を使い、経験や意見を続けて話せる\n  6＝B1後半：なじみのない話題でも、まとまった説明ができ、まちがいがあっても意味ははっきり伝わる\n"+
      "  まよったら低いほうにする。学習者の文に実際に出た形だけで決める。短い答えばかりなら、正しくても高くしない。ヒントの文・日本語の文・相手の文は数えない\n  アプリが数えた量：ロシア語の文 "+S.n+"、1文の平均 "+S.avg+"語。文の数や%を、自分で数えて書かない\n":"")+
    "\n・日本語は、です・ます調。責めない。"+P55_SAFE+"\n\n次のJSONだけを返す："+
    '{"s":[{"i":1,"k":"fix","c":"","j":"","w":"","e":"","ej":""}],"pt":[{"t":"","b":""}],"g":[{"i":0,"why":""}],"ok":"","nx":"","w":[""]'+(can?',"lv":{"n":1,"why":"","next":""}':'')+'}',{fast:settings.p132fast===1,effort:"medium"});
  if(!j||typeof j!=="object"||!Array.isArray(j.s)||(US.length&&!j.s.length))throw {code:"bad"};
  var fx={};j.s.forEach(function(z){
    var i=z&&US[+z.i-1];if(i==null||fx[i])return;var c=acc(cut(String(z.c||"").replace(/\*+|`+/g,""),400)),k=z.k==="b"||z.k==="ja"?z.k:"fix",o=t.m[i];
    if(z.k==="ok"||(/[А-Яа-яЁё]/.test(c)&&norm(c)===norm(o.t))){fx[i]={k:isJa(o.t)||!/[А-Яа-яЁё]/.test(o.t)?"q":"ok"};return;}
    if(!/[А-Яа-яЁё]/.test(c))return;
    if(k!=="ja"&&!/[А-Яа-яЁё]/.test(o.t))k="ja";
    fx[i]={k:k,c:c,j:cut(z.j,200),w:cut(z.w,700)};
    var ex=acc(cut(String(z.e||"").replace(/\*+|`+/g,""),200));if(k==="fix"&&/[А-Яа-яЁё]/.test(ex)){fx[i].e=ex;fx[i].ej=cut(z.ej,120);}});
  /* AIが見落とした文：会話中の直しがあればそれを使う。なければ「未確認」と出す（見ていない文を「OK」と言わない） */
  US.forEach(function(i){if(fx[i])return;var n=t.m[i+1];if(n&&n.fix)fx[i]={k:"fix",c:n.fix,j:"",w:n.why||""};else if(isJa(t.m[i].t))fx[i]={k:"q"};});
  var ids=[],rest=[];(Array.isArray(j.w)?j.w:[]).slice(0,5).forEach(function(x){x=cut(x,40);if(!/[А-Яа-яЁё]/.test(x))return;var w=p98Id(x);if(w){if(ids.indexOf(w)<0)ids.push(w);}else rest.push(x.replace(/\u0301/g,""));});
  /* 待っている間に会話を続けて、記録が新しくなっていたら、古いふりかえりは捨てる */
  var R=p98St().h.filter(function(x){return x.id===id;})[0],T=load().tk.filter(function(x){return x.id===id;})[0];
  if(!R||!T||T.up!==up)return;
  var U=wordsUsed(T.m,fx),S2=stat(T.m,fx),n=can&&j.lv?Math.round(+j.lv.n):0;
  T.fx=fx;T.up=R.up=Date.now();
  T.pt=(Array.isArray(j.pt)?j.pt:[]).map(function(x){return {t:cut(x&&x.t,40),b:cut(x&&x.b,500)};}).filter(function(x){return x.b;}).slice(0,3);
  R.g=[];(Array.isArray(j.g)?j.g:[]).forEach(function(x){var c=x&&x.i!=null&&x.i!==""?GD[+x.i]:null;if(c&&R.g.length<2&&!R.g.some(function(y){return y[0]===c.id;}))R.g.push([c.id,cut(x.why,140)]);});
  R.u=U.ok;R.uf=U.fix;R.ok=cut(j.ok,240);R.nx=cut(j.nx,200);R.w=ids;R.ww=rest;
  R.mx=US.filter(function(i){return fx[i]&&fx[i].k==="fix";}).slice(-8).map(function(i){return [cut(T.m[i].t,120),cut(fx[i].c,120),cut(fx[i].w,160)];});
  R.lv={s:n>=1&&n<=6?n:0,why:n?cut(j.lv.why,220):"",nx:n?cut(j.lv.next,140):"",n:S2.n,avg:S2.avg,ok:S2.ok,w:S2.w};
  delete R.rv;save();saveAll();
}

/* ---- 画面 ---- */
function el(){var m=document.getElementById("p132");if(!m){m=document.createElement("div");m.id="p132";m.setAttribute("role","dialog");m.setAttribute("aria-modal","true");m.setAttribute("aria-label","AIと話す");document.body.appendChild(m);}return m;}
function openTalk(){P132.open=1;P132.v="start";P132.tp=null;P132.err="";P132.act=Date.now();document.body.classList.add("p81-open","p132-on");draw();fitVV();}
function close(){hush();putLocal();P132.open=0;el().className="";el().innerHTML="";document.body.classList.remove("p81-open","p132-on","p132-kb");try{render();}catch(_){}setTimeout(auto,800);}
function top(t,sub,right){return '<div class="p132-top"><button type="button" class="p132-x" data-act="p132back" aria-label="もどる">‹</button><div class="p132-tt"><b>'+esc(t)+'</b>'+(sub!=null?'<small id="p132min">'+esc(sub)+'</small>':'')+'</div>'+(right||"")+'</div>';}
function spk(t,lab){return '<button type="button" class="p132-lk" data-act="p132say" data-say="'+esc(t)+'">'+P52_SPK+(lab||"聞く")+'</button>';}
function fixBox(x){return x.fix?'<div class="p132-fix"><b>直すと</b><span class="p132-ru">'+esc(x.fix)+'</span>'+(x.why?'<p>'+esc(x.why)+'</p>':'')+spk(x.fix)+'</div>':'';}
function bubble(x,i,all){
  if(x.r==="u")return '<div class="p132-b me'+(x.x?' ng':'')+'">'+esc(x.t)+'</div>';
  var h=fixBox(x);if(x.note)h+='<div class="p132-note p132-ru">'+esc(x.note)+'</div>';
  if(x.t)h+='<div class="p132-b ai"><div class="p132-ru">'+esc(x.t)+'</div>'+((all||x.sj)&&x.ja?'<div class="p132-ja">'+esc(x.ja)+'</div>':'')+'<div class="p132-bl">'+spk(x.t,"もう一度聞く")+(!all&&x.ja?'<button type="button" class="p132-lk" data-act="p132ja" data-val="'+i+'">'+(x.sj?"訳をかくす":"訳を見る")+'</button>':'')+'</div></div>';
  return h;
}
function startHtml(){
  var c=curLive(),T=P132.tp||(P132.tp=topic()),W=pickWords(T),n=load().tk.length,first=!load().tk.length&&!c;
  var h=top("AIと話す",null)+'<div class="p132-body">';
  if(c)h+='<div class="p132-box"><small>途中の会話</small><b class="p132-big">'+esc(c.tp)+'</b><button type="button" class="p132-go" data-act="p132resume">つづきから話す</button><button type="button" class="p132-sub" data-act="p132stop">ここで終わりにして、記録する</button></div>';
  h+='<div class="p132-box"><small>'+(c?"新しく始める":"今日の話題")+(T.ai?' ・ AIのおすすめ':'')+'</small><b class="p132-big">'+esc(T.t)+'</b>'+(T.why?'<p>'+esc(T.why)+'</p>':'')+
    (W.length?'<div class="p132-ws"><small>使ってみたい言葉</small>'+W.map(function(id){return '<span><b>'+esc(WMAP[id].accent||WMAP[id].word)+'</b>'+esc(ja1(id))+'</span>';}).join("")+'</div>':'')+
    '<button type="button" class="'+(c?"p132-sub":"p132-go")+'" data-act="p132start">話しはじめる</button></div>';
  h+='<div class="p132-k">話題を変える</div><div class="p132-tps">'+P55_SC.map(function(x){return '<button type="button" class="'+(T.t===x.t?"on":"")+'" data-act="p132tp" data-val="'+x.k+'">'+esc(x.t)+'</button>';}).join("")+'</div>';
  var pl=progLine();if(pl&&!first)h+='<p class="p132-pl">'+pl+'</p>';
  if(first)h+='<p class="p132-s">AIがロシア語で話しかけます。ロシア語でも日本語でも返事ができ、まちがいは理由といっしょに直してくれます。会話はAIに送られるので、住所や電話番号は書かないでください。Claude の利用量を使います。</p>';
  h+='<div class="p132-lks">'+(n?'<button type="button" data-act="p132hist">前の会話を読む（'+n+'）</button>':'')+'<button type="button" data-act="p132gpt">声だけで続けて話したいとき（ChatGPT で練習）</button>'+
    '<button type="button" data-act="p132fast">返事のAI：'+(settings.p132fast===1?"速さ優先":"ていねい")+'（押すと切りかえ）</button></div>';
  return h+'</div>';
}
function chatHtml(c){
  return top(c.tp,minTxt(c),'<button type="button" class="p132-ic" data-act="p132mute" id="p132mu"></button><button type="button" class="p132-end" data-act="p132end">終わる</button>')+
    '<div class="p132-w3" id="p132ws"></div><div class="p132-list" id="p132list" aria-live="polite"></div>'+
    '<div class="p132-bot"><div class="p132-hint" id="p132hint"></div><div class="p132-q"><button type="button" data-act="p132hint">返事のヒント</button><button type="button" data-act="p132ask" id="p132askb">日本語で質問</button><button type="button" data-act="p132slow">ゆっくり聞く</button></div>'+
    '<div class="p132-in"><textarea id="p132in" rows="1" maxlength="500" autocapitalize="sentences" aria-label="返事"></textarea><button type="button" id="p132send"></button></div>'+
    '<div class="p132-mic">声で答えるとき：キーボードのマイクを押して話す</div></div>';
}
/* 話す力の目安のカード */
function lvHtml(r,t){
  var L=r.lv,S=L||stat(t?t.m:[]);if(!L)return "";
  if(!L.s)return '<div class="p132-box"><small>いまの話す力の目安</small><b class="p132-big">まだ判定できません</b><p>'+(S.n<LVMIN||S.w<LVW?'ロシア語で自分の文を '+LVMIN+'つ以上（合わせて'+LVW+'語以上）話すと出ます。今回は '+S.n+'文・'+S.w+'語でした。ヒントをそのまま入れた文は数えません。':'今回は、AIがうまく判定できませんでした。')+'</p></div>';
  var P=lvRecs(),k=P.map(function(x){return x.id;}).indexOf(r.id),pv=k>=0?P[k+1]:null,av=k===0&&P.length>=3?lvNow():0;
  return '<div class="p132-box p132-lv"><small>いまの話す力の目安</small><b class="p132-big">'+LVN[L.s]+'</b><div class="p132-st" role="img" aria-label="6段階中 '+L.s+'">'+[1,2,3,4,5,6].map(function(i){return '<i class="'+(i<=L.s?"on":"")+'"></i>';}).join("")+'</div><div class="p132-sl"><span>A1</span><span>A2</span><span>B1</span></div>'+
    (L.why?'<p>'+esc(L.why)+'</p>':'')+(L.nx?'<p><b>次の段階へ：</b>'+esc(L.nx)+'</p>':'')+
    '<p class="p132-s">今回の量：ロシア語 '+L.n+'文 ・ 1文 平均'+L.avg+'語 ・ 直しなし '+L.ok+'文'+(pv?'<br>前回は '+LVN[pv.lv.s]:'')+(av?' ・ 最近5回のまん中は '+LVN[av]:'')+'<br>この会話だけからAIが見た目安です。検定の級や、ホームの「いまの現在地」とは別のものです。</p></div>';
}
/* ---- 次にやるとよいこと（言葉はアプリの記録から計算。AIがなくても出る） ----
   会話でできなかった言葉 → この14日によくまちがえた言葉 → 忘れかけの言葉（忘却曲線）の順。
   忘却曲線：phase88 の「覚えている見込み」（最後に答えてからの日数と、記憶の強さから計算）が、復習の目標より下がったもの。低い順 */
function recall(id){var q=progress[id];if(!q||q.status==="new"||!q.lastReviewed)return null;var f=p88Guess(p88On()?q:{status:q.status,lastReviewed:q.lastReviewed,intervalDays:q.intervalDays,intervalStep:q.intervalStep});if(!f)return null;return p88R((Date.now()-q.lastReviewed)/P88_DAY,f.s*p88Set().k);}
function recWords(r){
  var A=[],F=[],seen={},used={},since=r.at||0;(r.u||[]).forEach(function(id){used[id]=1;});
  var add=function(L,id,why){if(seen[id]||!WMAP[id])return;seen[id]=1;L.push([id,why]);};
  var bad={},last={};try{p85Recent(60).forEach(function(e){if(!e[3]&&e[0]>Date.now()/1000-14*86400)(e[6]||[]).forEach(function(id){bad[id]=(bad[id]||0)+1;});if(e[2])last[e[2]]=e;});}catch(_){}
  /* 会話のあとに、アプリの問題で正しく答え直した言葉は、もう出さない（また忘れかけたら、下の「忘れかけ」に出る） */
  var again=function(id){var e=last[id];return !!(e&&e[3]&&e[0]*1000>since);};
  (r.uf||[]).forEach(function(id){if(!again(id))add(A,id,"会話で形を直した");});
  (r.w||[]).forEach(function(id){if(!again(id))add(A,id,"会話で言えなかった");});
  Object.keys(bad).filter(function(id){return bad[id]>=2&&!(last[id]&&last[id][3])&&!used[id];}).sort(function(a,b){return bad[b]-bad[a];}).slice(0,6).forEach(function(id){add(A,id,"この14日で"+bad[id]+"回まちがい");});
  var T=p88Set().r;Object.keys(progress).map(function(id){return [id,WMAP[id]&&!used[id]?recall(id):null];}).filter(function(x){return x[1]!=null&&x[1]<T;}).sort(function(a,b){return a[1]-b[1];})
    .forEach(function(x){add(F,x[0],"覚えている見込み "+Math.round(x[1]*100)+"%");});
  /* 1回の復習は20語まで。できなかった言葉を先に、残りを忘れかけの言葉で */
  A=A.slice(0,12);return {a:A,f:F.slice(0,20-A.length),fn:F.length};
}
/* 文法：AIがこの会話から選んだ章。足りなければ、この30日の正答率が低い章 */
function recGram(r){
  var G=(r.g||[]).filter(function(x){return p85IsCh(x[0]);}).map(function(x){return [x[0],x[1],1];}),W=[];try{W=p85Weak();}catch(_){}
  G.forEach(function(x){var b=W.filter(function(z){return z.k==="g:"+x[0];})[0];if(b)x[1]+=(x[1]?"　":"")+"アプリの問題でも、この30日の正答率は"+b.pct+"%です。";});
  W.forEach(function(b){if(b.k[0]!=="g"||b.rec||G.length>=2)return;var id=b.k.slice(2);if(!G.some(function(x){return x[0]===id;}))G.push([id,b.why,0]);});
  return G;
}
function recHtml(r){
  var R=recWords(r),G=recGram(r),n=R.a.length+R.f.length,h="";if(!n&&!G.length&&!(r.ww||[]).length)return "";
  var row=function(x){var w=WMAP[x[0]];return '<div class="p132-rw"><b class="p132-ru">'+esc(w.accent||w.word)+'</b><span>'+esc(ja1(x[0]))+'</span><em>'+esc(x[1])+'</em></div>';};
  var sec=function(t,L,m,all){return L.length?'<div class="p132-rh">'+t+'</div>'+L.slice(0,m).map(row).join("")+(all>m?'<p class="p132-s">ほか '+(all-m)+'語</p>':''):"";};
  if(n){
    h+=sec("うまくできなかった言葉",R.a,6,R.a.length)+sec("忘れかけている言葉",R.f,5,R.fn);
    h+='<button type="button" class="p132-go" data-act="p132rw" data-val="'+esc(r.id)+'">上の'+(n>R.a.slice(0,6).length+R.f.slice(0,5).length?"言葉から順に ":"")+n+'語を復習（約'+Math.max(1,Math.round(n*p85SecPerQ()/60))+'分）</button>';
    if(R.f.length)h+='<p class="p132-s">「覚えている見込み」は、忘却曲線（時間がたつほど忘れる割合の計算）から出した目安です。最後に答えた日と、これまでの正解・まちがいから計算しています。</p>';
  }
  if((r.ww||[]).length)h+='<div class="p132-rh">単語帳にない言葉</div><div class="p132-ws">'+r.ww.map(function(x){return '<span><b class="p132-ru">'+esc(x)+'</b></span>';}).join("")+'</div>';
  if(G.length)h+='<div class="p132-rh">読み直すとよい文法</div>'+G.map(function(x){var c=0;try{c=p77GpCount(x[0]);}catch(_){}
    return '<div class="p132-rg"><b>'+esc(p85ChName(x[0]))+'</b>'+(x[1]?'<p>'+esc(x[1])+'</p>':'')+'<div><button type="button" class="p132-sub" data-act="p132rg" data-val="'+esc(x[0])+'">解説を読む</button>'+(c?'<button type="button" class="p132-sub" data-act="p132rp" data-val="'+esc(x[0])+'">問題で練習</button>':'')+'</div></div>';}).join("");
  return '<div class="p132-box p132-rc"><small>次にやるとよいこと</small>'+h+'</div>';
}
/* 1文ずつの添削 */
function fxHtml(t){
  var LB={ok:"そのままでOK",fix:"直すと",b:"もっと自然に",ja:"ロシア語では",q:"日本語の文",n:"未確認（AIが見落としました）"},n=0,nf=0;
  var h=t.m.map(function(x,i){if(x.r!=="u")return "";var f=t.fx[i]||{k:"n"};n++;if(f.k==="fix")nf++;
    return '<div class="p132-fx k-'+f.k+'"><div class="p132-o"><em>'+n+'</em><span>'+esc(x.t)+'</span></div>'+
      (f.c?'<div class="p132-c"><i>'+LB[f.k]+'</i><b class="p132-ru">'+esc(f.c)+'</b>'+(f.j?'<small>'+esc(f.j)+'</small>':'')+(f.w?'<p>'+esc(f.w)+'</p>':'')+spk(f.c)+(f.e?'<div class="p132-eg"><small>同じ形の例</small><b class="p132-ru">'+esc(f.e)+'</b>'+(f.ej?'<small>'+esc(f.ej)+'</small>':'')+spk(f.e)+'</div>':'')+'</div>':'<div class="p132-c"><i>'+(x.h&&f.k==="ok"?"ヒントの文":LB[f.k])+'</i></div>')+'</div>';}).join("");
  return '<div class="p132-box"><small>話した文の添削（'+n+'文 ・ 直した文 '+nf+'）</small>'+h+'</div>';
}
function endHtml(){
  var r=p98St().h.filter(function(x){return x.id===P132.rec;})[0];if(!r)return startHtml();
  var t=load().tk.filter(function(x){return x.id===r.id;})[0],c=load().cur;
  var row=function(t,b){return '<div class="p132-box"><small>'+t+'</small>'+b+'</div>';};
  var wd=function(ids,rest){return '<div class="p132-ws">'+ids.map(function(id){return WMAP[id]?'<span><b>'+esc(WMAP[id].accent||WMAP[id].word)+'</b>'+esc(ja1(id))+'</span>':"";}).join("")+(rest||[]).map(function(x){return '<span><b>'+esc(x)+'</b></span>';}).join("")+'</div>';};
  var un=(r.u||[]).length,uf=(r.uf||[]).length;
  var h=top("会話のふりかえり",null)+'<div class="p132-body"><div class="p132-box"><small>'+esc(r.tp)+'</small><b class="p132-big">'+r.min+'分 話しました</b><p>勉強時間に入れました。使えた言葉 <b>'+un+'語</b>（これまでの会話で合わせて '+wuN()+'語）</p></div>';
  var busy=P132.sum[r.id],serr=P132.serr[r.id];
  if(busy)h+=row("AIのふりかえり",'<p>1文ずつ添削して、話す力の目安を出しています。1〜2分かかることがあります。閉じても、あとで「前の会話」から見られます。</p><span class="p132-dots"><i></i><i></i><i></i></span>');
  else if(serr||(r.rv&&t))h+='<div class="p132-e">'+esc(serr||"AIのふりかえりは、まだ作れていません")+'<button type="button" data-act="p132rev">ふりかえりをもう一度作る</button></div>';
  if(!busy)h+=lvHtml(r,t);
  if(t&&t.pt&&t.pt.length&&!busy)h+=row("今回のポイント",t.pt.map(function(x){return '<div class="p132-pt">'+(x.t?'<b>'+esc(x.t)+'</b>':'')+'<p>'+esc(x.b)+'</p></div>';}).join(""));
  if(r.ok&&!busy)h+=row("よくできたこと",'<p>'+esc(r.ok)+'</p>');
  if(r.nx&&!busy)h+=row("次の会話で試すこと",'<p>'+esc(r.nx)+'</p>');
  if(!busy)h+=recHtml(r);
  if(t&&t.fx&&!busy)h+=fxHtml(t);
  else if(r.mx.length)h+=row("直した文",r.mx.map(function(x){return '<div class="p132-mx"><s>'+esc(x[0])+'</s><b class="p132-ru">'+esc(x[1])+'</b>'+(x[2]?'<p>'+esc(x[2])+'</p>':'')+spk(x[1])+'</div>';}).join(""));
  if(un)h+=row("使えた言葉 "+un+"語",wd(r.u));
  if(un||uf)h+='<p class="p132-s">数えるのは、自分で書いたロシア語の中の、単語帳にある言葉です。単語の定着率は、これまでどおりアプリの問題に正解したときだけ上がります。</p>';
  return h+'<button type="button" class="p132-go" data-act="p132close">ホームにもどる</button>'+(c&&c.id===r.id?'<button type="button" class="p132-sub" data-act="p132more">つづきを話す</button>':'')+'</div>';
}
/* 会話の積み重ね：使えた言葉の合計と、話す力の目安 */
function progLine(){var n=wuN(),l=lvNow();return [n?"会話で使えた言葉 "+n+"語":"",l?"話す力の目安 "+LVN[l]:""].filter(Boolean).join(" ・ ");}
function histHtml(){
  var L=load().tk,x=P132.hid?L.filter(function(t){return t.id===P132.hid;})[0]:null;
  if(x)return top(x.tp,p98Md(x.d)+" ・ "+x.min+"分")+'<div class="p132-body p132-hl">'+x.m.map(function(m,i){return bubble(m,i,1);}).join("")+(p98Recs().some(function(r){return r.id===x.id;})?'<button type="button" class="p132-go" data-act="p132hrev" data-val="'+esc(x.id)+'">添削とふりかえりを見る</button>':'')+'<button type="button" class="p132-sub" data-act="p132del" data-val="'+esc(x.id)+'">'+(P132.dl===x.id?"もう一度押すと、この会話を消します":"この会話の文を消す")+'</button></div>';
  var pw=progLine();
  return top("前の会話",null)+'<div class="p132-body">'+(pw?'<p class="p132-p"><b>'+pw+'</b></p>':'')+(L.length?L.map(function(t){return '<button type="button" class="p132-hr" data-act="p132hopen" data-val="'+esc(t.id)+'"><span>'+p98Md(t.d)+'</span><b>'+esc(t.tp)+'</b><em>'+t.min+'分</em></button>';}).join(""):'<p class="p132-s">まだ会話はありません。</p>')+'<p class="p132-s">新しい会話の全文を、最大'+TKMAX+'回分まで残しています。</p></div>';
}
function draw(bottom){
  if(!P132.open)return;var m=el(),c=load().cur;
  if(P132.v==="chat"&&!c)P132.v="start";
  m.className="show v-"+P132.v;
  if(P132.v!=="chat"){m.innerHTML=P132.v==="end"?endHtml():P132.v==="hist"?histHtml():startHtml();wrap(m);return;}
  /* 会話中は、入力らん（とキーボード）を消さないよう、枠は最初の1回だけ作る */
  if(!document.getElementById("p132in")||m.getAttribute("data-c")!==c.id){m.innerHTML=chatHtml(c);m.setAttribute("data-c",c.id);bottom=1;}
  var u=usedSet(c),$=function(id){return document.getElementById(id);};
  $("p132ws").innerHTML=c.w.length?'<small>使ってみたい言葉</small>'+c.w.map(function(id){return '<b class="'+(u[id]?"d":"")+'">'+esc(WMAP[id].accent||WMAP[id].word)+(u[id]?" ✓":'<i>'+esc(ja1(id))+'</i>')+'</b>';}).join(""):"";
  var h=c.m.map(function(x,i){return bubble(x,i);}).join("");
  if(P132.busy)h+='<div class="p132-b ai" id="p132live"><span class="p132-dots"><i></i><i></i><i></i></span></div>';
  if(P132.err)h+='<div class="p132-e" role="alert">'+esc(P132.err)+(P132.retry?'<button type="button" data-act="p132retry">もう一度送る</button>':'')+'</div>';
  if(c.slow&&!P132.busy&&settings.p132fast!==1)h+='<button type="button" class="p132-lk p132-fs" data-act="p132fast">返事が遅いとき：速さ優先のAIに切りかえる</button>';
  if(c.sec>=600&&!P132.busy)h+='<p class="p132-s">10分話しました。きりのいいところで「終わる」を押すと、ふりかえりが出ます。</p>';
  var l=$("p132list");l.innerHTML=h;wrap(l);
  $("p132mu").innerHTML=settings.p132mute===1?"音 切":"音 入";$("p132mu").setAttribute("aria-label","返事の自動読み上げ："+(settings.p132mute===1?"切":"入"));
  var s=$("p132send");s.textContent=P132.busy?"止める":"送る";s.setAttribute("data-act",P132.busy?"p132abort":"p132send");s.className=P132.busy?"st":"";
  $("p132in").placeholder=P132.q?"例：「塩なしで」は何？":"ロシア語か日本語で返事";$("p132askb").className=P132.q?"on":"";
  if(P132.busy)$("p132hint").innerHTML="";
  if(bottom)down();
}
function wrap(m){try{p72Wrap(m,".p132-ru");}catch(_){}}
function down(){var l=document.getElementById("p132list");if(l)l.scrollTop=l.scrollHeight;}
function liveDraw(){var e=document.getElementById("p132live");if(!e||!P132.live)return;var o=parse(P132.live);if(!o.t&&!o.fix&&!o.note)return;
  e.innerHTML=(o.fix?'<small class="p132-lf">直すと：'+esc(o.fix)+'</small>':'')+(o.note?'<small class="p132-lf">'+esc(o.note)+'</small>':'')+'<div>'+esc(o.t||"…")+'</div>';down();}
function size(t){if(!t.value){t.style.height="";return;}t.style.height="auto";t.style.height=Math.min(110,t.scrollHeight+2)+"px";}
/* キーボードが出たとき：見えている高さに合わせ、使わない段をたたむ */
function fitVV(){var v=window.visualViewport,m=el();if(!P132.open)return;if(v&&v.height<window.innerHeight-80){m.style.height=v.height+"px";m.style.top=v.offsetTop+"px";m.style.bottom="auto";}else{m.style.height="";m.style.top="";m.style.bottom="";}if(P132.v==="chat")down();}
if(window.visualViewport){visualViewport.addEventListener("resize",fitVV);visualViewport.addEventListener("scroll",function(){if(P132.open&&document.body.classList.contains("p132-kb"))fitVV();});}
document.addEventListener("focusin",function(e){if(e.target&&e.target.id==="p132in"){document.body.classList.add("p132-kb");setTimeout(down,300);}});
document.addEventListener("focusout",function(e){if(e.target&&e.target.id==="p132in")setTimeout(function(){document.body.classList.remove("p132-kb");fitVV();},150);});
document.addEventListener("input",function(e){if(e.target&&e.target.id==="p132in"){size(e.target);P132.act=Date.now();}});
document.addEventListener("keydown",function(e){if(e.target&&e.target.id==="p132in"&&e.key==="Enter"&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();send();}},true);

function lastAi(c){for(var i=c.m.length-1;i>=0;i--)if(c.m[i].r==="a"&&c.m[i].t)return c.m[i];return null;}
document.addEventListener("click",function(e){
  var b=e.target.closest&&e.target.closest("[data-act]");if(!b)return;var a=b.getAttribute("data-act"),v=b.getAttribute("data-val");
  if(a.indexOf("p132")!==0)return;e.stopImmediatePropagation();e.preventDefault();P132.act=Date.now();
  var s=load(),c=s.cur;
  if(a==="p132open")openTalk();
  else if(a==="p132stats"){openTalk();P132.v="hist";P132.hid="";draw();}
  else if(a==="p132why"){P132.merr="";whySheet();}
  else if(a==="p132mor")askMorning();
  else if(a==="p132auto"){settings.p132auto=autoOn()?0:1;saveAll();whySheet();}
  else if(a==="p132close")close();
  else if(a==="p132back"){
    if(P132.v==="hist"){if(P132.hid){P132.hid="";P132.dl="";}else P132.v="start";draw();}
    else if(P132.v==="end"&&P132.hb){P132.hb=0;P132.v="hist";draw();}
    else{if(P132.busy){P132.tok++;try{P132.ab.abort();}catch(_){}P132.busy=0;P132.live="";}close();}}
  else if(a==="p132tp"){var x=P55_SC.filter(function(z){return z.k===v;})[0];P132.tp={t:x.t,k:x.k,role:x.role,w:[],why:""};draw();}
  else if(a==="p132start"){var T=P132.tp||topic();if(curLive())finish(1);load().cur=newCur(T);putLocal();P132.v="chat";P132.q=0;P132.err="";unlock();draw();reply();}
  else if(a==="p132resume"||a==="p132more"){if(!c){draw();return;}
    /* 前の日の会話のつづき：前の分は、その日の記録として閉じ、今日の分は新しい記録にする（会話の文は引きつぐ） */
    if(c.d!==todayKey()){if(!c.done)finish(1);var n0=newCur({t:c.tp,role:c.role,w:c.w});n0.m=c.m.map(function(z){var y={};Object.keys(z).forEach(function(k){y[k]=z[k];});y.o=1;return y;});c=s.cur=n0;}
    c.done=0;putLocal();P132.v="chat";P132.err="";draw(1);var l=c.m[c.m.length-1];if(l&&l.r==="u"&&!l.x){P132.err="前の文の返事が、まだ届いていません";P132.retry=1;draw(1);}}
  else if(a==="p132rev")endReview();
  else if(a==="p132rw"){var rr=p98St().h.filter(function(x){return x.id===v;})[0],rw=rr?recWords(rr):{a:[],f:[]},ids=rw.a.concat(rw.f).map(function(x){return x[0];});
    if(!ids.length){toast("復習する言葉は、もうありません");draw();return;}
    close();ui.mixQueue=null;clearTransientUI();ui.bnav="wordbook";ui.view="word";ui.learnOpen=true;startSessionFromIds(ids,"会話のあとの復習");}
  else if(a==="p132rg"){try{p72GuideOpen(v);}catch(_){}}
  else if(a==="p132rp"){close();P71=null;p77GpStart(v);}
  else if(a==="p132stop"||a==="p132end")finish();
  else if(a==="p132send")send();
  else if(a==="p132retry"){unlock();reply();}
  else if(a==="p132abort"){try{P132.ab.abort();}catch(_){}P132.tok++;P132.busy=0;P132.live="";P132.err="止めました";P132.retry=1;draw(1);}
  else if(a==="p132say")say(b.getAttribute("data-say"),0,1);
  else if(a==="p132slow"){var q=c&&lastAi(c);if(q)say(q.t,1,1);}
  else if(a==="p132ja"){var m=c&&c.m[+v];if(m){m.sj=m.sj?0:1;draw();}}
  else if(a==="p132ask"){P132.q=P132.q?0:1;draw();var ta=document.getElementById("p132in");if(P132.q&&ta)ta.focus();}
  else if(a==="p132hint"){var hb=document.getElementById("p132hint"),k=c&&lastAi(c);if(hb.innerHTML){hb.innerHTML="";return;}
    if(!k||!k.hint){toast("「日本語で質問」を押して、言いたいことを日本語で書いてください");return;}
    hb.innerHTML='<b class="p132-ru">'+esc(k.hint)+'</b><span>'+esc(k.hja||"")+'</span>'+spk(k.hint)+'<small>まねして、自分で入れてみましょう</small>';wrap(hb);down();}
  else if(a==="p132mute"){settings.p132mute=settings.p132mute===1?0:1;if(settings.p132mute===1)hush();saveAll();draw();}
  else if(a==="p132fast"){settings.p132fast=settings.p132fast===1?0:1;saveAll();toast(settings.p132fast===1?"速さ優先にしました。まちがいの説明は、少し弱くなります":"ていねいなAIにしました");draw();}
  else if(a==="p132hist"){P132.v="hist";P132.hid="";draw();}
  else if(a==="p132hrev"){P132.rec=v;P132.hb=1;P132.v="end";draw();el().querySelector(".p132-body").scrollTop=0;}
  else if(a==="p132hopen"){P132.hid=v;P132.dl="";draw();}
  else if(a==="p132del"){if(P132.dl!==v){P132.dl=v;draw();return;}s.tk=s.tk.filter(function(t){return t.id!==v;});s.del.push(v);if(c&&c.id===v)s.cur=null;P132.hid="";P132.dl="";save();draw();toast("会話の文を消しました（勉強時間の記録は残ります）");}
  else if(a==="p132gpt"){close();p98Open("make");}
},true);
window.addEventListener("pagehide",function(){if(P132.open)putLocal();});
var _gps=p77GpStart;p77GpStart=function(){if(P132.open)close();return _gps.apply(this,arguments);};
/* ふりかえりの上に開いた文法書から、練習やレッスンへ進むときは、うしろの会話の画面を先に閉じる */
window.addEventListener("click",function(e){if(!P132.open)return;var b=e.target.closest&&e.target.closest("#p72g [data-act]");if(b&&/^(p72gol|p72gram|p72fav)$/.test(b.getAttribute("data-act")))close();},true);

/* ---- ほかの画面の入口と言葉をそろえる：学習タブの「AI会話」も同じ画面へ ---- */
document.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest('[data-act="openlearn"][data-val="p55talk"]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();openTalk();},true);
window.p132Open=openTalk;

(function(){
  var css=
  /* ホーム：1画面に収める */
  '.p132-home{--p132:#7A5AF0;margin-top:-14px}.p132-home .p87-top{margin-bottom:9px!important}.p132-home .p87-main{padding:13px 16px 9px}.p132-home .p87-cta{margin-top:9px}.p132-home .p87-h{display:none}.p132-home .p87-g3{margin-top:10px}.p132-home .p87-g4{margin-top:8px}'+
  '.p132-msg{display:flex;gap:9px;align-items:flex-start;width:100%;border:0;background:none;color:var(--ink);font:inherit;font-size:13.5px;line-height:1.5;text-align:left;padding:0;margin:0 0 8px;min-height:41px;cursor:pointer}.p132-msg *{pointer-events:none}'+
  '.p132-msg i{flex:none;font-style:normal;font-size:11px;font-weight:800;color:#fff;background:#7A5AF0;border-radius:7px;padding:1px 7px;margin-top:1px}.p132-msg i.off{background:var(--card2);color:var(--muted)}'+
  '.p132-msg span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}'+
  '.p132-card{display:flex;align-items:center;gap:12px;width:100%;margin-top:10px;padding:9px 14px;min-height:64px;border-radius:18px;border:1px solid #7A5AF0;background:rgba(122,90,240,.14);color:var(--ink);font:inherit;text-align:left;cursor:pointer}.p132-card *{pointer-events:none}.p132-card:active{transform:scale(.99)}'+
  '.p132-ci{flex:none;width:42px;height:42px;border-radius:50%;background:#7A5AF0;color:#fff;display:flex;align-items:center;justify-content:center}.p132-ct{flex:1;min-width:0}.p132-ct b{display:block;font-size:17px;font-weight:800}.p132-ct small{display:block;font-size:12.5px;color:var(--muted);margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p132-cg{flex:none;color:var(--muted);display:flex}'+
  /* 縦が短い画面（iPhone の mini・SE、上下にバーが出ているとき）：上のカードと下のボタンを少し低くして、会話のカードまで見えるように */
  '@media (max-height:830px){.p132-home .p91-hero{margin-bottom:8px}.p132-home .p91-hero>button{padding:6px 8px 5px}.p132-home .p91-st{height:68px}.p132-home .p91-ring{width:56px}.p132-home .p91-tot{margin-top:3px;padding-top:3px}.p132-home .p87-main{padding:10px 16px 7px}.p132-home .p87-cta{min-height:46px;margin-top:7px}.p132-home .p87-mrow{min-height:46px;margin-top:7px;padding-top:4px!important;padding-bottom:4px!important}.p132-home .p132-card{min-height:58px;padding:6px 14px;margin-top:8px}.p132-home .p87-g3,.p132-home .p87-g4{margin-top:7px}.p132-home .p87-tile.big{min-height:54px;padding:5px 2px}.p132-home .p87-g4 .p87-tile{min-height:52px;padding:5px 2px}}'+
  /* 会話中は「今回の勉強時間」の小さな札を出さない（上のボタンに重なるため） */
  'body.p132-on #p85sess{display:none!important}'+
  /* シート */
  '.p132-p{font-size:14.5px;line-height:1.75;margin:0 0 12px}.p132-s{font-size:12.5px;line-height:1.7;color:var(--muted);margin:10px 2px 0}.p132-ul{margin:0 0 12px;padding-left:20px;font-size:14px;line-height:1.8}.p132-w{width:100%;min-height:48px;margin:4px 0 0}'+
  '.p132-tg{display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin-top:14px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer}.p132-tg *{pointer-events:none}.p132-tg span{flex:1}.p132-tg b{display:block;font-size:14.5px}.p132-tg small{display:block;font-size:12px;line-height:1.6;color:var(--muted)}.p132-tg i{font-style:normal;font-size:13px;font-weight:800;padding:4px 12px;border-radius:99px;background:var(--card2);color:var(--muted)}.p132-tg i.on{background:#7A5AF0;color:#fff}'+
  '.p132-e{font-size:13.5px;line-height:1.6;color:#C0392B;font-weight:700;margin:4px 2px}html[style*="color-scheme: dark"] .p132-e{color:#FF8A80}.p132-e button{display:block;margin-top:8px;min-height:44px;padding:0 18px;border:1px solid var(--lineStrong);border-radius:12px;background:var(--card);color:var(--ink);font:inherit;font-weight:800;cursor:pointer}'+
  /* 会話の画面 */
  '#p132{display:none}#p132.show{display:flex;flex-direction:column;position:fixed;top:0;left:0;right:0;bottom:0;z-index:212;background:var(--bg);color:var(--ink)}#p132 button{font-family:inherit;touch-action:manipulation}'+
  '.p132-top{flex:none;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 12px 8px;max-width:640px;width:100%;margin:0 auto;box-sizing:border-box}.p132-x{flex:none;width:44px;height:44px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:26px;line-height:1;cursor:pointer}'+
  '.p132-tt{flex:1;min-width:0}.p132-tt b{display:block;font-size:16.5px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p132-tt small{display:block;font-size:12px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
  '.p132-end,.p132-ic{flex:none;min-height:44px;padding:0 13px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:14px;font-weight:800;cursor:pointer}.p132-ic{padding:0 9px;font-size:12.5px;color:var(--muted)}'+
  '.p132-body{flex:1;overflow-y:auto;padding:4px 16px calc(24px + env(safe-area-inset-bottom));max-width:640px;width:100%;margin:0 auto;box-sizing:border-box}'+
  '.p132-box{border:1px solid var(--line);border-radius:18px;background:var(--card);padding:14px 16px;margin:0 0 12px}.p132-box>small,.p132-ws>small{display:block;font-size:12.5px;font-weight:700;color:var(--muted)}.p132-box p{font-size:14px;line-height:1.7;margin:6px 0 0}.p132-big{display:block;font-size:21px;font-weight:800;line-height:1.4;margin-top:2px}'+
  '.p132-ws{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.p132-ws>small{flex:0 0 100%}.p132-ws span{font-size:13px;color:var(--muted);background:var(--card2);border-radius:10px;padding:5px 10px}.p132-ws span b{font-size:15px;color:var(--ink);margin-right:6px}'+
  '.p132-go,.p132-sub{display:block;width:100%;min-height:50px;margin-top:14px;border-radius:14px;font-size:16px;font-weight:800;cursor:pointer}.p132-go{border:0;background:#7A5AF0;color:#fff}.p132-sub{min-height:46px;margin-top:8px;border:1px solid var(--lineStrong);background:none;color:var(--ink);font-size:14px}'+
  '.p132-k{font-size:12.5px;font-weight:700;color:var(--muted);margin:16px 4px 6px}.p132-tps{display:flex;flex-wrap:wrap;gap:7px}.p132-tps button{min-height:42px;padding:0 13px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:13.5px;font-weight:700;cursor:pointer}.p132-tps button.on{border-color:#7A5AF0;box-shadow:inset 0 0 0 1px #7A5AF0}'+
  '.p132-lks{margin-top:12px}.p132-lks button{display:block;width:100%;text-align:left;min-height:44px;border:0;border-bottom:1px solid var(--line);background:none;color:var(--ink);font-size:13.5px;padding:0 4px;cursor:pointer}'+
  '.p132-w3{flex:none;display:flex;flex-wrap:wrap;gap:5px;align-items:center;padding:0 14px 8px;max-width:640px;width:100%;margin:0 auto;box-sizing:border-box}.p132-w3 small{flex:0 0 100%;font-size:11.5px;font-weight:700;color:var(--muted)}.p132-w3 b{font-size:14px;padding:3px 9px;border-radius:9px;background:var(--card);border:1px solid var(--line)}.p132-w3 b i{font-style:normal;font-weight:500;font-size:11.5px;color:var(--muted);margin-left:5px}.p132-w3 b.d{color:var(--good,#1E9152);border-color:var(--good,#1E9152)}'+
  '.p132-list{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:8px 14px 12px;max-width:640px;width:100%;margin:0 auto;box-sizing:border-box;border-top:1px solid var(--line)}.p132-hl{display:flex;flex-direction:column;gap:10px}'+
  '.p132-b{max-width:86%;padding:10px 13px;border-radius:16px;font-size:17px;line-height:1.55;overflow-wrap:anywhere;box-sizing:border-box}.p132-b.ai{align-self:flex-start;background:var(--card);border:1px solid var(--line);border-bottom-left-radius:5px}.p132-b.me{align-self:flex-end;background:#2F6BD8;color:#fff;border-bottom-right-radius:5px;white-space:pre-wrap}.p132-b.me.ng{opacity:.55}'+
  '.p132-ja{font-size:13.5px;line-height:1.6;color:var(--muted);margin-top:4px}.p132-bl{display:flex;gap:14px;flex-wrap:wrap}.p132-lk{display:inline-flex;align-items:center;gap:5px;min-height:40px;padding:0;border:0;background:none;color:#6A48E8;font-size:13px;font-weight:700;cursor:pointer}html[style*="color-scheme: dark"] .p132-lk{color:#B3A4FF}.p132-lk svg{width:17px;height:17px;pointer-events:none}.p132-fs{align-self:center}'+
  '.p132-fix{align-self:flex-end;max-width:90%;box-sizing:border-box;padding:9px 13px 3px;border-radius:14px;border:1.5px solid #C98A1B;background:var(--card);font-size:16px;line-height:1.55}.p132-fix>b{font-size:12.5px;color:#A86F0B;margin-right:8px}html[style*="color-scheme: dark"] .p132-fix>b{color:#E8B24A}.p132-fix p{font-size:13.5px;line-height:1.7;margin:4px 0 0}'+
  '.p132-note{align-self:flex-start;max-width:92%;box-sizing:border-box;padding:9px 13px;border-radius:14px;background:var(--card2);font-size:14.5px;line-height:1.7}.p132-lf{display:block;font-size:13px;color:var(--muted);margin-bottom:4px}'+
  '.p132-dots{display:inline-flex;gap:5px;padding:6px 2px}.p132-dots i{width:7px;height:7px;border-radius:50%;background:var(--muted);animation:p132d 1.2s infinite}.p132-dots i:nth-child(2){animation-delay:.2s}.p132-dots i:nth-child(3){animation-delay:.4s}@keyframes p132d{0%,100%{opacity:.25}40%{opacity:1}}@media (prefers-reduced-motion:reduce){.p132-dots i{animation:none}}'+
  '.p132-bot{flex:none;padding:8px 14px calc(8px + env(safe-area-inset-bottom));max-width:640px;width:100%;margin:0 auto;box-sizing:border-box;border-top:1px solid var(--line)}'+
  '.p132-hint:empty{display:none}.p132-hint{display:flex;flex-wrap:wrap;gap:2px 10px;align-items:center;padding:8px 12px;margin-bottom:8px;border-radius:12px;background:var(--card2);font-size:13.5px}.p132-hint>b{font-size:16.5px}.p132-hint small{flex:0 0 100%;font-size:11.5px;color:var(--muted)}'+
  '.p132-q{display:flex;gap:7px;margin-bottom:8px}.p132-q button{flex:1;min-width:0;min-height:42px;padding:0 3px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:13px;font-weight:700;cursor:pointer}.p132-q button.on{border-color:#7A5AF0;box-shadow:inset 0 0 0 1px #7A5AF0}'+
  '.p132-in{display:flex;gap:8px;align-items:flex-end}.p132-in textarea{flex:1;min-width:0;min-height:48px;max-height:110px;box-sizing:border-box;resize:none;border:1px solid var(--lineStrong);border-radius:14px;background:var(--card);color:var(--ink);font:inherit;font-size:16px;line-height:1.45;padding:11px 12px}.p132-in button{flex:none;min-width:66px;min-height:48px;border:0;border-radius:14px;background:#7A5AF0;color:#fff;font-size:15px;font-weight:800;cursor:pointer}.p132-in button.st{background:var(--card2);color:var(--ink);border:1px solid var(--line)}'+
  '.p132-mic{font-size:12px;color:var(--muted);text-align:center;padding-top:7px}.p132-kb .p132-mic,.p132-kb .p132-w3{display:none}'+
  '.p132-pl{font-size:13.5px;font-weight:700;margin:14px 4px 0}.p132-st{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-top:10px}.p132-st i{height:9px;border-radius:5px;background:var(--line)}.p132-st i.on{background:#7A5AF0}.p132-sl{display:grid;grid-template-columns:repeat(3,1fr);font-size:11.5px;color:var(--muted);margin-top:3px}.p132-box .p132-s{font-size:12.5px;margin:10px 0 0}.p132-box .p132-dots{margin-top:8px}'+
  '.p132-fx{padding:11px 0;border-top:1px solid var(--line)}.p132-fx:first-of-type{margin-top:8px}.p132-o{display:flex;gap:8px;font-size:15.5px;line-height:1.55;overflow-wrap:anywhere}.p132-o em{flex:none;font-style:normal;font-size:12px;font-weight:700;color:var(--muted);min-width:15px;padding-top:3px}.p132-c{margin:4px 0 0 23px;overflow-wrap:anywhere}.p132-c>i{display:inline-block;font-style:normal;font-size:11.5px;font-weight:800;border-radius:7px;padding:1px 8px;margin-bottom:3px;background:var(--card2);color:var(--muted)}.p132-c>b{display:block;font-size:17px;line-height:1.55}.p132-c>small{display:block;font-size:13px;color:var(--muted)}.p132-c>p{font-size:13.5px;line-height:1.75;margin:4px 0 0}'+
  '.k-ok .p132-c>i{background:#1E9152;color:#fff}.k-fix .p132-c>i{background:#A86F0B;color:#fff}.k-b .p132-c>i,.k-ja .p132-c>i{background:#2F6BD8;color:#fff}'+
  'body.p132-on #p72g{z-index:240!important}.p132-rh{font-size:13.5px;font-weight:700;margin:16px 0 4px}.p132-rw{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 10px;padding:9px 0;border-top:1px solid var(--line)}.p132-rw b{font-size:17px}.p132-rw span{font-size:14px}.p132-rw em{margin-left:auto;font-style:normal;font-size:12.5px;color:var(--muted)}'+
  '.p132-rc .p132-go{margin-top:12px}.p132-rg{padding:10px 0;border-top:1px solid var(--line)}.p132-rg>b{font-size:16px}.p132-rg p{margin:4px 0 8px}.p132-rg>div{display:flex;gap:8px}.p132-rg .p132-sub{flex:1;margin:0}'+
  '.p132-pt+.p132-pt{border-top:1px solid var(--line);margin-top:10px;padding-top:10px}.p132-pt b{font-size:16px}'+
  '.p132-eg{margin-top:8px;padding:9px 12px;border-radius:12px;background:var(--card2)}.p132-eg small{display:block;color:var(--muted);font-size:12.5px}.p132-eg b{font-size:16px}'+
  '.p132-mx{padding:8px 0 0;border-top:1px solid var(--line);margin-top:8px}.p132-mx s{display:block;font-size:14px;color:var(--muted)}.p132-mx b{font-size:17px}.p132-mx p{font-size:13.5px}'+
  '.p132-hr{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:0 14px;margin-bottom:8px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);text-align:left;cursor:pointer}.p132-hr *{pointer-events:none}.p132-hr span,.p132-hr em{font-style:normal;font-size:12.5px;color:var(--muted)}.p132-hr b{flex:1;min-width:0;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}';
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
})();
