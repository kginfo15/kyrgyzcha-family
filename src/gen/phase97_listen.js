/* ===== PHASE97 昨日の復習リスニング（2026-11-29 Yuta「リスニングが練習できないのが一番の課題。昨日勉強した単語や文で長めの文章を作って、何回も聞きたい」） =====
   ・入口：「今日やること」に「昨日の復習リスニング」（復習のすぐ後）と、「このあと」シートの「ほかのやり方」の1行。ホームにカードは足さない。
   ・前回の学習日（ふつうは昨日。休んだ日があれば、その前の学習日）の1問ごとの記録（phase85 の P85.log）から、
     その日に解いた言葉・まちがえた言葉・瞬間作文の文を集める。記録がなければ「最近覚えた言葉」、それもなければ最初のレッスンの言葉。
   ・文章の作り方は2つ：
       AI（sample）：前回の言葉を使ったオリジナルのお話＋前回の学習のまとめ。1日1回作って保存し、何度聞いても AI は呼ばない。作り直しは1日3回まで。
       例文：前回の言葉の例文と作文の文をつなげる（AIなし・すぐ・通信なし）。キルギス語は録音があるので、こちらが標準。
   ・再生：端末の読み上げ（キルギス語は録音音声があれば録音）。速さ5段階、くり返し、文と文の間、前の文・次の文、本文の文を押すとそこから。
   ・本文：はじめは かくす（まず耳だけで）→ 外国語だけ → 訳つき。ロシア語の読み（カタカナ）・こどもモードのふりがな・押すと辞書、が使える。
   ・勉強時間：再生している間だけ、画面が見えているときに5秒ずつ settings.p85.rt（読む時間と同じ入れ物）に足す。内訳用に settings.p85.ls にも。
   ・保存：P97.st = {cur:{d:日付,p:文章,n:作った回数}, fav:[文章…最大50], del:[消したID], t:最終更新}
       端末：localStorage（K.set+"_p97"）。クラウド：phase50 の文書 "lis"（端末どうしで足し合わせる）。バックアップにも入る（settings.p97bk として一時的に）。
       文章 = {id, d:学習日, at:作った時刻, src:"ai"|"ex", ttl:題, sum:[まとめ], L:[[外国語, 日本語, 読み?]], w:[前回の言葉ID]} */
var P97={st:null,open:0,tab:"now",view:null,busy:0,err:"",on:0,i:0,tok:0,pass:0,txt:"hide",del:"",acc:0};
var P97_KEY=K.set+"_p97",P97_FAVMAX=50,P97_GENMAX=3;
var P97_RATES=[[0.6,"ゆっくり"],[0.75,"やや遅め"],[0.9,"ふつう"],[1.05,"速め"],[1.2,"もっと速く"]];
function p97Load(){if(P97.st)return P97.st;var s=null;try{s=JSON.parse(localStorage.getItem(P97_KEY)||"null");}catch(_){}
  if(!s||typeof s!=="object")s={};if(!Array.isArray(s.fav))s.fav=[];if(!Array.isArray(s.del))s.del=[];P97.st=s;return s;}
function p97Save(){var s=p97Load();s.t=Date.now();try{localStorage.setItem(P97_KEY,JSON.stringify(s));}catch(_){try{toast("端末の保存容量がいっぱいで、文章を保存できませんでした");}catch(__){}}try{saveAll();}catch(_){}}
/* 2つの端末の保存を足し合わせる（お気に入りは両方を残し、消したものは消す。今日の文章は新しいほう） */
function p97Merge(a,b){
  a=a||{};b=b||{};var o={},del={},seen={};
  (a.del||[]).concat(b.del||[]).forEach(function(id){del[id]=1;});o.del=Object.keys(del).slice(-300);
  o.fav=[];(a.fav||[]).concat(b.fav||[]).forEach(function(p){if(!p||!p.id||del[p.id]||seen[p.id])return;seen[p.id]=1;o.fav.push(p);});
  o.fav.sort(function(x,y){return (y.fat||y.at||0)-(x.fat||x.at||0);});o.fav=o.fav.slice(0,P97_FAVMAX);
  var ca=a.cur,cb=b.cur;o.cur=(!ca)?cb:(!cb)?ca:(ca.d!==cb.d?(ca.d>cb.d?ca:cb):(((ca.p&&ca.p.at)||0)>=((cb.p&&cb.p.at)||0)?ca:cb));
  if(o.cur&&ca&&cb&&ca.d===cb.d)o.cur.n=Math.max(ca.n||0,cb.n||0);
  o.t=Math.max(a.t||0,b.t||0);return o;
}
/* ---- クラウド保存（phase50）とバックアップにのせる ---- */
if(typeof p50Payloads==="function"){var _p97Pay=p50Payloads;p50Payloads=function(){var o=_p97Pay.apply(this,arguments);var s=p97Load();o.lis={cur:s.cur||null,fav:s.fav,del:s.del,t:s.t||0};return o;};}
if(typeof p50Adopt==="function"){var _p97Adopt=p50Adopt;p50Adopt=function(id,obj){if(id==="lis"){P97.st=p97Merge(p97Load(),obj);try{localStorage.setItem(P97_KEY,JSON.stringify(P97.st));}catch(_){}if(P97.open)p97Render();return;}return _p97Adopt.apply(this,arguments);};}
if(typeof exportData==="function"){var _p97Exp=exportData;exportData=async function(){settings.p97bk=p97Load();try{return await _p97Exp.apply(this,arguments);}finally{delete settings.p97bk;}};}
/* バックアップから戻したとき：settings.p97bk が入ってくるので、足し合わせてから消す */
(function(){var _sa=saveAll;saveAll=function(){try{if(settings.p97bk&&typeof settings.p97bk==="object"){var b=settings.p97bk;delete settings.p97bk;P97.st=p97Merge(p97Load(),b);localStorage.setItem(P97_KEY,JSON.stringify(P97.st));}}catch(_){}return _sa.apply(this,arguments);};})();

/* ---- 前回の学習を集める ---- */
function p97DayKey(ts){return todayKey(new Date(ts*1000));}
function p97Prev(){
  var today=todayKey(),log=[];try{log=p85Recent(15);}catch(_){}
  var days={};log.forEach(function(e){var k=p97DayKey(e[0]);if(k<today)(days[k]=days[k]||[]).push(e);});
  var ks=Object.keys(days).sort(),o={d:null,n:0,ok:0,sec:0,words:[],miss:[],sents:[],ch:[],kind:"log"};
  var addW=function(arr,id){if(WMAP[id]&&arr.indexOf(id)<0)arr.push(id);};
  if(ks.length){
    var d=ks[ks.length-1],E=days[d];o.d=d;
    E.forEach(function(e){o.n++;if(e[3])o.ok++;o.sec+=e[4]||0;var id=String(e[2]||"");
      if(WMAP[id])addW(o.words,id);else if(CMAP[id]&&o.sents.indexOf(id)<0)o.sents.push(id);
      (Array.isArray(e[6])?e[6]:[]).forEach(function(w){addW(o.miss,w);addW(o.words,w);});
      (Array.isArray(e[5])?e[5]:[]).forEach(function(g){g=String(g);if(/^[a-z][a-z0-9_]*$/.test(g)&&o.ch.indexOf(g)<0)o.ch.push(g);});
    });
    try{var R=(p85Set().rt)||{};o.sec+=R[d]||0;}catch(_){}
  }
  if(!o.words.length&&!o.sents.length){
    o.kind="recent";var kn=[];try{kn=VOCAB.filter(function(w){return p47IsKnown(w.id);});}catch(_){}
    if(!kn.length){o.kind="first";kn=VOCAB.slice(0,12);}
    o.words=kn.slice(-14).map(function(w){return w.id;});
  }
  return o;
}
function p97Md(d){if(!d)return "";var p=d.split("-");return (+p[1])+"/"+(+p[2]);}
function p97PrevLabel(info){
  if(info.kind!=="log")return info.kind==="recent"?"最近覚えた言葉":"最初のレッスンの言葉";
  var y=new Date();y.setDate(y.getDate()-1);return info.d===todayKey(y)?"昨日（"+p97Md(info.d)+"）":"前回の学習日（"+p97Md(info.d)+"）";
}
/* 文章に使う言葉：まちがえた言葉を先に、全部で14語まで */
function p97Targets(info){var a=info.miss.slice();info.words.forEach(function(id){if(a.indexOf(id)<0)a.push(id);});return a.slice(0,14);}
function p97Mean(w){return String(w.meaning||"").split(/[、,;／]/)[0];}

/* ---- 例文で作る（AIなし） ---- */
function p97ExPassage(info){
  var L=[],seen={};
  var push=function(t,ja,kn){t=String(t||"").trim();if(!t||seen[t])return;seen[t]=1;L.push([t,String(ja||""),kn||""]);};
  p97Targets(info).forEach(function(id){var w=WMAP[id];if(w&&w.exRu)push(w.exRu,w.exJa,w.exKana||"");});
  info.sents.slice(0,6).forEach(function(id){var c=CMAP[id];if(c)push(c.accent||c.ru,c.ja,P47_LANG==="ky"?c.kana:"");});
  if(L.length<4)VOCAB.filter(function(w){return w.exRu;}).slice(0,8).forEach(function(w){if(L.length<6)push(w.exRu,w.exJa,w.exKana||"");});
  return {id:"L"+Date.now().toString(36),d:info.d||todayKey(),at:Date.now(),src:"ex",ttl:"前回の例文をつなげて聞く",sum:[],L:L.slice(0,16),w:p97Targets(info)};
}

/* ---- AIで作る ---- */
async function p97AiPassage(info){
  var s=null;try{s=await p55Sample();}catch(_){}
  if(!s)throw {code:"none"};
  var tg=p97Targets(info).map(function(id){var w=WMAP[id];return w.word+"＝"+p97Mean(w);});
  var sn=info.sents.slice(0,5).map(function(id){var c=CMAP[id];return c?c.ru:"";}).filter(Boolean);
  var known=[];try{known=VOCAB.filter(function(w){return p47IsKnown(w.id)&&!/\s/.test(w.word);}).slice(-150).map(function(w){return w.word;});}catch(_){}
  var acc=info.n?Math.round(info.ok/info.n*100):null;
  var facts=info.kind==="log"?("前回の学習："+info.n+"問、正答率"+acc+"%、約"+Math.max(1,Math.round(info.sec/60))+"分。まちがえた言葉："+(info.miss.map(function(id){return WMAP[id].word;}).join(", ")||"なし")+(info.ch.length&&typeof p85ChName==="function"?"。文法の章："+info.ch.map(p85ChName).filter(Boolean).slice(0,3).join("、"):"")):
    (info.kind==="recent"?"前回の記録がないので、最近覚えた言葉を使います。":"まだ学習の記録がないので、最初のレッスンの言葉を使います。");
  var prompt="あなたは日本人の初心者（"+pLvRange()+"レベル）に"+P55_LANG_JA+"を教える先生です。聞き取り練習のための、オリジナルの短いお話を"+P55_LANG_JA+"で書いてください。\n"+
    facts+"\n\n必ず使う言葉（できるだけ全部。必要なら形を変えてよい）：\n"+tg.join("\n")+"\n\n"+
    (sn.length?"前回練習した文（文の形をまねてよい）：\n"+sn.join("\n")+"\n\n":"")+
    (known.length?"ほかに使ってよい言葉（学習者が習った言葉）："+known.join(", ")+"\n\n":"")+
    "ルール：\n1. 10〜14文、全体で90〜160語。1文は12語まで。\n"+
    "2. 上の言葉と、ごく基本の語（代名詞・前置詞・接続詞・はい/いいえ・「ある/いる」など）だけで書く。学習者が知らない言葉はできるだけ使わない。\n"+
    "3. 日常の場面の、ひと続きのお話にする（家・町・店・学校・仕事・家族など）。登場人物はありふれた名前。会話を入れてもよい。\n"+
    "4. 書籍・教科書・ほかのアプリの文をそのまま使わない。\n"+(P47_LANG==="ru"?"5. アクセント記号は付けない。\n":"5. キルギス語のキリル文字（ң ө ү を含む）で書く。\n")+
    "6. 各文に自然な日本語訳を付ける。\n7. sum：前回の学習のまとめを日本語で2〜3項目。上の数字や言葉にもとづいて具体的に。ほめすぎない。1項目50字まで。\n"+
    "8. title：お話の題を日本語で15字まで。\n9. "+P55_SAFE+"\n\n"+
    "次のJSONだけを返してください：{\"title\":\"\",\"sum\":[\"\"],\"lines\":[{\"t\":\""+P55_LANG_JA+"の文\",\"ja\":\"日本語訳\"}]}";
  var r=s.json?await s.json(prompt):JSON.parse(String((await s(prompt)).text).replace(/^[^{]*/,"").replace(/[^}]*$/,""));
  var lines=(r&&Array.isArray(r.lines)?r.lines:[]).map(function(x){return [String((x&&x.t)||"").replace(/́/g,"").trim().slice(0,300),String((x&&x.ja)||"").trim().slice(0,300),""];})
    .filter(function(x){return /[А-Яа-яЁёҢңӨөҮү]/.test(x[0]);}).slice(0,20);
  if(lines.length<4)throw {code:"bad"};
  return {id:"L"+Date.now().toString(36),d:info.d||todayKey(),at:Date.now(),src:"ai",ttl:String(r.title||"前回の言葉のお話").slice(0,30),
    sum:(Array.isArray(r.sum)?r.sum:[]).slice(0,3).map(function(x){return String(x).slice(0,90);}),L:lines,w:p97Targets(info)};
}
/* 文章を用意する：今日の分があればそれ、なければ作る（ロシア語は AI、キルギス語は録音のある例文） */
async function p97Make(mode){
  var s=p97Load(),today=todayKey(),info=p97Prev();P97.info=info;
  var n=(s.cur&&s.cur.d===today)?(s.cur.n||0):0;
  if(mode==="ai"&&n>=P97_GENMAX){toast("AIで作れるのは1日"+P97_GENMAX+"回までです（使いすぎを防ぐため）");return;}
  p97Stop();P97.err="";
  if(mode==="ex"){s.cur={d:today,p:p97ExPassage(info),n:n};P97.view=null;P97.i=0;P97.pass=0;p97Save();p97Render();return;}
  P97.busy=1;p97Render();
  try{var p=await p97AiPassage(info);s.cur={d:today,p:p,n:n+1};P97.view=null;P97.i=0;P97.pass=0;p97Save();}
  catch(e){
    var c=e&&e.code;
    P97.err=c==="none"?"AIは、Claudeのページとして開いたときに使えます。いまは例文をつなげた文章にしました。":
      (c==="bad"?"AIの文章がうまく作れませんでした。いまは例文をつなげた文章にしました。":((typeof p55ErrMsg==="function"&&c)?p55ErrMsg(e)+"。いまは例文をつなげた文章にしました。":"通信がうまくいきませんでした。いまは例文をつなげた文章にしました。"));
    if(!(s.cur&&s.cur.d===today&&s.cur.p)){s.cur={d:today,p:p97ExPassage(info),n:n};p97Save();}
  }
  P97.busy=0;p97Render();
}
function p97Cur(){if(P97.view)return P97.view;var s=p97Load();return (s.cur&&s.cur.d===todayKey())?s.cur.p:null;}
function p97IsFav(p){return !!(p&&p97Load().fav.some(function(x){return x.id===p.id;}));}
function p97ToggleFav(p){
  if(!p)return;var s=p97Load();
  if(p97IsFav(p)){s.fav=s.fav.filter(function(x){return x.id!==p.id;});if(s.del.indexOf(p.id)<0)s.del.push(p.id);toast("お気に入りから外しました");}
  else{if(s.fav.length>=P97_FAVMAX){toast("お気に入りは"+P97_FAVMAX+"件までです。古いものを消してから入れてください");return;}
    var c=JSON.parse(JSON.stringify(p));c.fat=Date.now();s.fav.unshift(c);s.del=s.del.filter(function(id){return id!==p.id;});toast("お気に入りに入れました。あとで「お気に入り」からいつでも聞けます");}
  p97Save();p97Render();
}

/* ---- 再生 ---- */
function p97Rate(){var r=+settings.p97r;return r>=0.5&&r<=1.3?r:0.9;}
function p97Lang(){return P47_LANG==="ky"?"ky-KG":"ru-RU";}
function p97Wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function p97Stop(){P97.tok++;P97.on=0;try{var ss=window.speechSynthesis;if(ss&&(ss.speaking||ss.pending))ss.cancel();}catch(_){}try{if(typeof p61Stop==="function")p61Stop();}catch(_){}p97Flush();}
async function p97Run(){
  var p=p97Cur();if(!p||!p.L.length)return;
  if(!window.speechSynthesis&&P47_LANG!=="ky"){toast("この端末では読み上げを使えません");return;}
  var my=++P97.tok;P97.on=1;p97Mark();
  while(my===P97.tok){
    if(P97.i>=p.L.length){P97.pass++;P97.i=0;p97Mark();if(!settings.p97rep){P97.on=0;p97Flush();p97Mark();return;}await p97Wait(1500);if(my!==P97.tok)return;}
    p97Mark();
    /* 「文字で見る（音なし）」モードでも、ここは自分で再生を押した練習なので鳴らす（phase89 の判定を通す） */
    try{if(typeof NS_TAP!=="undefined")NS_TAP=Date.now();}catch(_){}
    try{await speakUtterance(p.L[P97.i][0],p97Lang(),p97Rate());}catch(_){}
    if(my!==P97.tok)return;
    await p97Wait(settings.p97gap===0?250:(settings.p97gap===2?1800:800));
    if(my!==P97.tok)return;
    P97.i++;
  }
}
function p97PlayFrom(i){p97Stop();P97.i=Math.max(0,i|0);p97Run();}
/* 画面全体を作り直さず、いまの文の印と数字だけを変える */
function p97Mark(){
  var m=document.getElementById("p97");if(!m||!P97.open)return;var p=p97Cur();if(!p)return;
  [].forEach.call(m.querySelectorAll(".p97-ln"),function(el){el.classList.toggle("on",+el.getAttribute("data-i")===P97.i&&P97.on);});
  var c=m.querySelector(".p97-cnt");if(c)c.textContent="文 "+Math.min(P97.i+1,p.L.length)+" / "+p.L.length+(P97.pass?" ・ "+P97.pass+"回 聞きました":"");
  var b=m.querySelector(".p97-bar i");if(b)b.style.width=Math.round(Math.min(P97.i+1,p.L.length)/p.L.length*100)+"%";
  var pl=m.querySelector(".p97-play");if(pl){pl.innerHTML=P97.on?P97_IC.pause:P97_IC.play;pl.setAttribute("aria-label",P97.on?"一時停止":"再生");}
  var t=m.querySelector(".p97-time");if(t)t.textContent=p97TimeLine();
}

/* ---- 聞いた時間を勉強時間に入れる（再生中で、画面が見えているときだけ） ---- */
function p97Ls(){var S=p85Set();if(!S.ls||typeof S.ls!=="object")S.ls={};return S.ls;}
function p97Flush(){
  if(!P97.acc)return;var a=P97.acc;P97.acc=0;
  try{var S=p85Set(),k=todayKey();if(!S.rt||typeof S.rt!=="object")S.rt={};S.rt[k]=(S.rt[k]||0)+a;var L=p97Ls();L[k]=(L[k]||0)+a;
    [S.rt,L].forEach(function(R){var ks=Object.keys(R).sort();while(ks.length>120)delete R[ks.shift()];});saveAll();}catch(_){}
}
function p97TodaySec(){var s=0;try{s=(p85Set().ls||{})[todayKey()]||0;}catch(_){}return s+P97.acc;}
function p97TimeLine(){var s=p97TodaySec();return "今日聞いた時間 "+(s<60?(s?"1分未満":"0分"):Math.round(s/60)+"分")+"（勉強時間に入ります）";}
setInterval(function(){
  if(!P97.on||document.visibilityState!=="visible")return;
  P97.acc+=5;if(P97.acc>=30)p97Flush();
},5000);
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")p97Flush();});
window.addEventListener("pagehide",p97Flush);

/* ---- 画面 ---- */
var P97_IC={
  play:'<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>',
  pause:'<svg width="30" height="30" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor"/></svg>',
  prev:'<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h2v14H6zM19 5.5v13L9.5 12z" fill="currentColor"/></svg>',
  next:'<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M16 5h2v14h-2zM5 5.5v13L14.5 12z" fill="currentColor"/></svg>',
  ear:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4.5" height="6.5" rx="1.6"/><rect x="16.5" y="14" width="4.5" height="6.5" rx="1.6"/></svg>'
};
function p97Star(on){return '<svg width="20" height="20" viewBox="0 0 24 24" fill="'+(on?"currentColor":"none")+'" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>';}
function p97InfoHtml(info,p){
  var h='<div class="p97-card"><div class="p97-k">'+(info.kind==="log"?esc(p97PrevLabel(info))+'に学んだこと':'この文章で使う言葉')+'</div>';
  if(info.kind==="log"){var acc=info.n?Math.round(info.ok/info.n*100):0;h+='<div class="p97-stat">'+info.n+'問 ・ 正答率 '+acc+'% ・ 約'+Math.max(1,Math.round(info.sec/60))+'分</div>';}
  else h+='<div class="p97-stat">'+(info.kind==="recent"?"前回の学習の記録が見つからないので、最近覚えた言葉で作りました。":"まだ学習の記録がないので、最初のレッスンの言葉で作りました。")+'</div>';
  var ws=p97Targets(info);
  /* 画面が長くならないよう、言葉は8つまで見せる（まちがえた言葉が先） */
  var more=Math.max(0,ws.length-8);ws=ws.slice(0,8);
  if(ws.length)h+='<div class="p97-words">'+ws.map(function(id){var w=WMAP[id];return w?'<span class="'+(info.miss.indexOf(id)>=0?"miss":"")+'"><b>'+esc(w.accent||w.word)+'</b>'+esc(p97Mean(w))+'</span>':'';}).join("")+(more?'<span class="p97-wm">ほか '+more+'語</span>':'')+'</div>'+
    (info.miss.length?'<div class="p97-note2">色のついた言葉は、まちがえた言葉です。</div>':'');
  if(p&&p.sum&&p.sum.length)h+='<ul class="p97-sum">'+p.sum.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul><div class="p97-ai">まとめと文章はAIが作りました。まちがいがあるかもしれません。</div>';
  return h+'</div>';
}
function p97PlayerHtml(p,isToday){
  var fav=p97IsFav(p),r=p97Rate(),h='';
  h+='<div class="p97-card p97-pl"><div class="p97-th"><div><div class="p97-k">'+(p.src==="ai"?"AIが作ったお話":"例文をつなげた文章")+(isToday?'':' ・ '+esc(p97Md(p.d))+'の学習から')+'</div><b class="p97-ttl">'+esc(p.ttl)+'</b></div>'+
     '<button type="button" class="p97-fav'+(fav?" on":"")+'" data-act="p97fav" aria-pressed="'+fav+'" aria-label="お気に入り">'+p97Star(fav)+'<span>'+(fav?"お気に入り":"お気に入りに入れる")+'</span></button></div>';
  h+='<div class="p97-bar" aria-hidden="true"><i style="width:0%"></i></div><div class="p97-cnt"></div>';
  h+='<div class="p97-ctl"><button type="button" class="p97-sk" data-act="p97prev" aria-label="前の文">'+P97_IC.prev+'</button>'+
     '<button type="button" class="p97-play" data-act="p97play" aria-label="再生">'+P97_IC.play+'</button>'+
     '<button type="button" class="p97-sk" data-act="p97next" aria-label="次の文">'+P97_IC.next+'</button></div>';
  h+='<div class="p97-lab">速さ</div><div class="p97-seg five" role="group" aria-label="速さ">'+P97_RATES.map(function(o){return '<button type="button" data-act="p97rate" data-val="'+o[0]+'" class="'+(Math.abs(r-o[0])<0.02?"on":"")+'">'+o[1]+'<small>'+o[0]+'</small></button>';}).join("")+'</div>';
  h+='<div class="p97-opts"><button type="button" class="p97-chk'+(settings.p97rep?" on":"")+'" data-act="p97rep" aria-pressed="'+!!settings.p97rep+'">'+(settings.p97rep?"✓ ":"")+'最後まで聞いたら、くり返す</button>'+
     '<button type="button" class="p97-chk" data-act="p97gap">文と文の間：'+(settings.p97gap===0?"短く":(settings.p97gap===2?"長く":"ふつう"))+'</button></div>';
  h+='<div class="p97-time"></div></div>';
  /* 本文 */
  var tx=P97.txt;
  h+='<div class="p97-card"><div class="p97-th"><b>本文</b>'+(P47_LANG==="ru"&&tx!=="hide"&&typeof ruKanaBtn==="function"?ruKanaBtn():'')+'</div>'+
     '<div class="p97-seg" role="group" aria-label="本文の出し方">'+[["hide","かくす"],["fl",P55_LANG_JA+"だけ"],["ja","訳もつける"]].map(function(o){return '<button type="button" data-act="p97txt" data-val="'+o[0]+'" class="'+(tx===o[0]?"on":"")+'">'+o[1]+'</button>';}).join("")+'</div>';
  if(tx==="hide")h+='<div class="p97-tip">はじめの1〜2回は文字を見ずに聞きます。次に本文で聞き取れなかった所を確かめ、最後にもう一度、文字を見ずに聞きます。</div>';
  else h+='<div class="p97-lines">'+p.L.map(function(x,i){return '<div class="p97-ln" data-i="'+i+'"><button type="button" class="p97-n" data-act="p97from" data-val="'+i+'" aria-label="'+(i+1)+'文目から再生">'+(i+1)+'</button><div class="p97-lt"><p class="p72-gru" lang="'+(P47_LANG==="ky"?"ky":"ru")+'">'+esc(x[0])+'</p>'+
      (P47_LANG==="ky"&&x[2]?'<p class="p97-kn">'+esc(x[2])+'</p>':'')+(tx==="ja"&&x[1]?'<p class="p97-ja">'+esc(x[1])+'</p>':'')+'</div></div>';}).join("")+'</div>'+
      '<div class="p97-tip">文の番号を押すと、そこから再生します。言葉を押すと意味が出ます。</div>';
  h+='</div>';
  if(!isToday)h+='<button type="button" class="p97-link" data-act="p97back">今日の文章にもどる</button>';
  return h;
}
function p97NowHtml(){
  var info=P97.info||(P97.info=p97Prev()),p=p97Cur(),s=p97Load(),h='';
  if(P97.busy)return p97InfoHtml(info,null)+'<div class="p97-card p97-wait"><b>'+esc(p97PrevLabel(info))+'の言葉で、文章を作っています…</b><span>10〜30秒ほどかかります。</span>'+
    '<button type="button" class="p97-sub" data-act="p97ex">待たずに、例文をつなげて聞く</button></div>';
  if(!p)return p97InfoHtml(info,null)+'<div class="p97-card"><p class="p97-p">前回の言葉で文章を作ります。</p><button type="button" class="p97-pri" data-act="p97ai">AIでお話を作る</button><button type="button" class="p97-sub" data-act="p97ex">例文をつなげる（AIなし・すぐ）</button></div>';
  h+=p97InfoHtml(info,p);
  if(P97.err)h+='<div class="p97-err">'+esc(P97.err)+'</div>';
  h+=p97PlayerHtml(p,!P97.view);
  if(!P97.view){
    var n=(s.cur&&s.cur.d===todayKey())?(s.cur.n||0):0,left=Math.max(0,P97_GENMAX-n);
    h+='<div class="p97-more">'+(left?'<button type="button" class="p97-sub" data-act="p97ai">AIで別のお話を作る（今日あと'+left+'回）</button>':'<div class="p97-note2">AIで作れるのは1日'+P97_GENMAX+'回までです。明日また新しい文章を作ります。</div>')+
      (p.src==="ai"?'<button type="button" class="p97-link" data-act="p97ex">AIを使わず、例文をつなげた文章にする</button>':'')+'</div>';
    h+='<div class="p97-foot">今日の文章は今日のあいだ残ります。あとでも聞きたい文章は「お気に入りに入れる」を押してください。'+(P47_LANG==="ky"?' キルギス語は、例文には録音の声があります。AIのお話は録音がないので端末の読み上げの声になります。':' 音声は端末の読み上げです（設定の「読み上げの声」で変えられます）。')+'</div>';
  }
  return h;
}
function p97FavHtml(){
  var F=p97Load().fav;
  if(!F.length)return '<div class="p97-empty">'+P97_IC.ear+'<p>まだお気に入りはありません。</p><p>「今日の文章」で ☆ を押すと、ここにずっと残り、いつでも聞きなおせます（'+P97_FAVMAX+'件まで）。</p></div>';
  return '<div class="p97-k" style="margin:2px 4px 8px">'+F.length+' / '+P97_FAVMAX+'件 ・ クラウドにも保存されます</div>'+F.map(function(p){
    var conf=P97.del===p.id;
    return '<div class="p97-fi"><button type="button" class="p97-fo" data-act="p97load" data-val="'+esc(p.id)+'"><b>'+esc(p.ttl)+'</b><small>'+esc(p97Md(p.d))+'の学習から ・ '+p.L.length+'文 ・ '+(p.src==="ai"?"AIのお話":"例文")+'</small><span>'+esc((p.L[0]||[""])[0])+'</span></button>'+
      '<button type="button" class="p97-fd'+(conf?" conf":"")+'" data-act="p97del" data-val="'+esc(p.id)+'">'+(conf?"本当に消す":"消す")+'</button></div>';}).join("");
}
function p97El(){var m=document.getElementById("p97");if(!m){m=document.createElement("div");m.id="p97";document.body.appendChild(m);}return m;}
function p97Render(){
  var m=p97El();if(!P97.open){m.className="";m.innerHTML="";return;}
  var b0=m.querySelector(".p97-body"),y=b0?b0.scrollTop:0;
  var nf=p97Load().fav.length;
  m.className="show";
  m.innerHTML='<div class="p97-top"><button type="button" class="p97-x" data-act="p97close" aria-label="閉じる">‹</button><b>昨日の復習リスニング</b></div>'+
    '<div class="p97-tabs" role="tablist"><button type="button" role="tab" aria-selected="'+(P97.tab==="now")+'" class="'+(P97.tab==="now"?"on":"")+'" data-act="p97tab" data-val="now">今日の文章</button>'+
    '<button type="button" role="tab" aria-selected="'+(P97.tab==="fav")+'" class="'+(P97.tab==="fav"?"on":"")+'" data-act="p97tab" data-val="fav">お気に入り'+(nf?'（'+nf+'）':'')+'</button></div>'+
    '<div class="p97-body">'+(P97.tab==="now"?p97NowHtml():p97FavHtml())+'</div>';
  var b=m.querySelector(".p97-body");if(b)b.scrollTop=y;
  try{var ls=m.querySelector(".p97-lines");if(ls){if(typeof p72Wrap==="function")p72Wrap(ls);if(P47_LANG==="ru"&&settings.ruKana&&typeof ruKanaApply==="function")ruKanaApply(ls);if(settings.p83Kids&&typeof p83Kids==="function")p83Kids(ls);}}catch(_){}
  try{if(settings.p83Kids&&typeof p83Kids==="function")[].forEach.call(m.querySelectorAll(".p97-sum,.p97-tip,.p97-stat"),function(e){p83Kids(e);});}catch(_){}
  p97Mark();
}
function p97Open(){
  P97.open=1;P97.tab="now";P97.view=null;P97.err="";P97.info=p97Prev();P97.i=0;P97.pass=0;
  if(settings.p97rep===undefined)settings.p97rep=1;
  document.body.classList.add("p81-open");p97Render();
  var s=p97Load();
  /* 今日の文章がまだなら作る：ロシア語は AI（開いたときの1回だけ）、キルギス語は録音のある例文 */
  if(!(s.cur&&s.cur.d===todayKey()&&s.cur.p))p97Make(P47_LANG==="ru"?"ai":"ex");
}
function p97Close(){p97Stop();P97.open=0;document.body.classList.remove("p81-open");p97Render();try{render();}catch(_){}}
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;
  var a=el.getAttribute("data-act"),v=el.getAttribute("data-val");
  if(a==="p97open"){e.stopImmediatePropagation();e.preventDefault();p97Open();return;}
  if(!/^p97/.test(a))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(a==="p97close")p97Close();
  else if(a==="p97tab"){P97.tab=v;P97.del="";p97Render();}
  else if(a==="p97play"){if(P97.on)p97Stop();else p97Run();p97Mark();}
  else if(a==="p97prev"){p97Stop();P97.i=Math.max(0,P97.i-1);p97Run();}
  else if(a==="p97next"){var p=p97Cur();p97Stop();P97.i=Math.min((p?p.L.length:1)-1,P97.i+1);p97Run();}
  else if(a==="p97from")p97PlayFrom(+v);
  else if(a==="p97rate"){settings.p97r=+v;try{saveAll();}catch(_){}var was=P97.on;p97Render();if(was){p97Stop();p97Run();}}
  else if(a==="p97rep"){settings.p97rep=settings.p97rep?0:1;try{saveAll();}catch(_){}p97Render();}
  else if(a==="p97gap"){settings.p97gap=settings.p97gap===0?1:(settings.p97gap===2?0:2);try{saveAll();}catch(_){}p97Render();}
  else if(a==="p97txt"){P97.txt=v;p97Render();}
  else if(a==="p97fav")p97ToggleFav(p97Cur());
  else if(a==="p97ai")p97Make("ai");
  else if(a==="p97ex")p97Make("ex");
  else if(a==="p97load"){var f=p97Load().fav.filter(function(x){return x.id===v;})[0];if(f){p97Stop();P97.view=f;P97.tab="now";P97.i=0;P97.pass=0;P97.err="";var bd=document.querySelector("#p97 .p97-body");p97Render();if(bd)document.querySelector("#p97 .p97-body").scrollTop=0;}}
  else if(a==="p97back"){p97Stop();P97.view=null;P97.i=0;P97.pass=0;p97Render();}
  else if(a==="p97del"){if(P97.del!==v){P97.del=v;p97Render();return;}var s=p97Load();s.fav=s.fav.filter(function(x){return x.id!==v;});if(s.del.indexOf(v)<0)s.del.push(v);P97.del="";if(P97.view&&P97.view.id===v)P97.view=null;p97Save();p97Render();toast("消しました");}
},true);
/* ロシア語の読みボタン（phase94）は画面全体に読みを付けるので、こちらの本文も作り直しておく */
document.addEventListener("click",function(e){var el=e.target.closest&&e.target.closest('#p97 [data-act="rukana"]');if(el)setTimeout(p97Render,0);},false);

/* ---- 「今日やること」に入れる（復習のすぐ後） ---- */
if(typeof p85Plan==="function"){
  var _p97Plan=p85Plan;
  p85Plan=function(){
    var it=_p97Plan.apply(this,arguments);
    try{
      if(!Array.isArray(it))return it;var info=p97Prev();if(info.kind!=="log")return it;
      var done=p97TodaySec()>=180;
      var row={k:"ylis",act:"p97",title:"昨日の復習リスニング",amt:"約5分 ・ 聞くだけ",sec:300,
        why:p97PrevLabel(info)+"に学んだ言葉で作った文章を、速さを変えて何度も聞きます。読んで分かる言葉を、聞いても分かるようにします。",done:done};
      var at=-1;it.forEach(function(x,i){if(x.k==="rev"||x.k==="test")at=i;});/* 復習（と最初の実力テスト）のすぐ後 */
      it=it.slice();it.splice(at+1,0,row);
    }catch(_){}
    return it;
  };
}
if(typeof p85Go==="function"){var _p97Go=p85Go;p85Go=function(v){if(String(v)==="p97"){p97Open();return;}return _p97Go.apply(this,arguments);};}
/* ---- 「このあと」シートの「ほかのやり方」に入口 ---- */
if(typeof p87PlanHtml==="function"){
  var _p97PlanH=p87PlanHtml;
  p87PlanHtml=function(){
    var h=String(_p97PlanH.apply(this,arguments)),nf=p97Load().fav.length;
    var row='<button type="button" class="p81-row" data-act="p87go" data-val="p97open"><span class="p81-ric">'+P97_IC.ear+'</span><span class="p81-rtx"><b>昨日の復習リスニング</b><small>前回の言葉で作った文章を、速さを変えて何度も聞く'+(nf?' ・ お気に入り '+nf+'件':'')+'</small></span></button>';
    var i=h.indexOf('data-val="p47chal"');if(i>=0){i=h.lastIndexOf("<button",i);return h.slice(0,i)+row+h.slice(i);}
    i=h.lastIndexOf("</div>");return i>=0?h.slice(0,i)+row+h.slice(i):h+row;
  };
}
(function(){
  var css='#p97{display:none}#p97.show{display:flex;flex-direction:column;position:fixed;inset:0;z-index:212;background:var(--bg);color:var(--ink)}'+
    '.p97-top{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 6px}.p97-top b{font-size:17px}'+
    '.p97-x{width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:24px;line-height:1;cursor:pointer}'+
    '.p97-tabs{display:grid;grid-template-columns:1fr 1fr;gap:4px;margin:4px 14px 8px;padding:3px;border:1px solid var(--line);border-radius:12px;background:var(--card)}'+
    '.p97-tabs button{min-height:40px;border:0;border-radius:9px;background:none;color:var(--muted);font:inherit;font-size:13.5px;font-weight:700;cursor:pointer}.p97-tabs button.on{background:var(--card2);color:var(--ink)}'+
    '.p97-body{flex:1;overflow-y:auto;padding:4px 14px calc(28px + env(safe-area-inset-bottom));max-width:600px;width:100%;margin:0 auto;box-sizing:border-box}'+
    '.p97-card{border:1px solid var(--line);border-radius:16px;background:var(--card);padding:14px;margin-bottom:10px}'+
    '.p97-k{font-size:12px;color:var(--muted);font-weight:700}.p97-stat{font-size:14px;line-height:1.6;margin-top:3px}'+
    '.p97-words{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.p97-words span{font-size:12.5px;padding:4px 9px;border-radius:9px;background:var(--card2);display:flex;gap:6px;align-items:baseline}.p97-words b{font-size:14px}.p97-words span.p97-wm{background:none;color:var(--muted)}'+
    '.p97-words span.miss{box-shadow:inset 0 0 0 1.5px var(--accent)}.p97-note2{font-size:12px;color:var(--muted);margin-top:6px;line-height:1.6}'+
    '.p97-sum{margin:10px 0 0;padding-left:20px;font-size:14px;line-height:1.7}.p97-ai{font-size:11.5px;color:var(--muted);margin-top:4px}'+
    '.p97-th{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.p97-th>b{font-size:15px}.p97-ttl{display:block;font-size:17px;margin-top:2px;line-height:1.4}'+
    '.p97-fav{flex:0 0 auto;display:flex;align-items:center;gap:5px;min-height:40px;padding:0 11px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.p97-fav.on{color:var(--accent);border-color:var(--accent)}'+
    '.p97-bar{height:5px;border-radius:3px;background:var(--card2);margin:14px 0 6px;overflow:hidden}.p97-bar i{display:block;height:100%;background:var(--accent);transition:width .3s}'+
    '.p97-cnt{font-size:12.5px;color:var(--muted);text-align:center;min-height:1.2em}'+
    '.p97-ctl{display:flex;align-items:center;justify-content:center;gap:22px;margin:8px 0 12px}'+
    '.p97-play{width:72px;height:72px;border-radius:50%;border:0;background:var(--accent);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}'+
    '.p97-sk{width:52px;height:52px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--ink);display:flex;align-items:center;justify-content:center;cursor:pointer}'+
    '.p97-lab{font-size:12px;color:var(--muted);font-weight:700;margin:4px 2px 5px}'+
    '.p97-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:3px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}.p97-seg.five{grid-template-columns:repeat(5,1fr)}'+
    '.p97-seg button{min-height:44px;border:0;border-radius:9px;background:none;color:var(--muted);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.2;padding:2px}.p97-seg button small{font-size:10.5px;font-weight:600;opacity:.8}.p97-seg button.on{background:var(--card2);color:var(--ink)}'+
    '.p97-opts{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.p97-chk{min-height:40px;padding:0 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.p97-chk.on{border-color:var(--accent);color:var(--accent)}'+
    '.p97-time{font-size:12.5px;color:var(--muted);margin-top:10px}'+
    '.p97-tip{font-size:12.5px;color:var(--muted);line-height:1.7;margin-top:8px}'+
    '.p97-lines{margin-top:10px;display:flex;flex-direction:column;gap:2px}.p97-ln{display:flex;gap:8px;align-items:flex-start;padding:6px 4px;border-radius:10px}.p97-ln.on{background:var(--card2)}'+
    '.p97-n{flex:0 0 auto;width:32px;height:32px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--muted);font:inherit;font-size:12px;font-weight:700;cursor:pointer}.p97-ln.on .p97-n{background:var(--accent);color:#fff;border-color:var(--accent)}'+
    '.p97-lt{flex:1;min-width:0}.p97-lt p{margin:0;overflow-wrap:anywhere}.p97-lt .p72-gru{font-size:17px;line-height:1.7}.p97-kn{font-size:12.5px;color:var(--muted)}.p97-ja{font-size:13.5px;color:var(--muted);line-height:1.6;margin-top:2px!important}'+
    '.p97-pri{display:block;width:100%;min-height:50px;border:0;border-radius:14px;background:var(--accent);color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer;margin-top:10px}'+
    '.p97-sub{display:block;width:100%;min-height:46px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font:inherit;font-size:14px;font-weight:700;cursor:pointer;margin-top:8px}'+
    '.p97-link{display:block;margin:8px auto 0;border:0;background:none;color:var(--muted);font:inherit;font-size:13px;text-decoration:underline;cursor:pointer;min-height:40px}'+
    '.p97-wait{display:flex;flex-direction:column;gap:4px}.p97-wait span{font-size:13px;color:var(--muted)}.p97-p{margin:0;font-size:14px}'+
    '.p97-err{font-size:13px;line-height:1.7;padding:10px 12px;border-radius:12px;background:var(--card2);margin-bottom:10px}'+
    '.p97-more{margin-bottom:6px}.p97-foot{font-size:12px;color:var(--muted);line-height:1.7;margin:10px 4px}'+
    '.p97-empty{text-align:center;color:var(--muted);padding:34px 14px;font-size:14px;line-height:1.7}.p97-empty p{margin:6px 0}'+
    '.p97-fi{display:flex;gap:8px;align-items:stretch;margin-bottom:8px}.p97-fo{flex:1;min-width:0;text-align:left;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font:inherit;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column;gap:2px}'+
    '.p97-fo b{font-size:15px}.p97-fo small{font-size:12px;color:var(--muted)}.p97-fo span{font-size:13px;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '.p97-fd{flex:0 0 auto;min-width:64px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--muted);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.p97-fd.conf{color:#fff;background:#c0392b;border-color:#c0392b}'+
    '@media (max-width:360px){.p97-seg.five button{font-size:11px}.p97-fav span{display:none}}';
  try{var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);}catch(_){}
})();
