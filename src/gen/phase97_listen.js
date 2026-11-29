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
var P97_RATES=[[0.6,"ゆっくり"],[0.75,"やや遅め"],[0.9,"ふつう"],[1.05,"速め"],[1.2,"最速"]];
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
  o.dn=[a.dn||"",b.dn||""].sort().pop()||undefined;/* 完了した日は新しいほう */
  o.t=Math.max(a.t||0,b.t||0);return o;
}
/* ---- クラウド保存（phase50）とバックアップにのせる ---- */
if(typeof p50Payloads==="function"){var _p97Pay=p50Payloads;p50Payloads=function(){var o=_p97Pay.apply(this,arguments);var s=p97Load();o.lis={cur:s.cur||null,fav:s.fav,del:s.del,dn:s.dn||"",t:s.t||0};return o;};}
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
/* ---- 2026-11-29 追加：レベルに合わせた長さと、苦手な言葉を優先するしくみ ----
   段階（覚えた言葉の数で決める。AIのお話の長さと形、最初の速さ、1文を2回読むかが変わる）
     1 はじめ（〜249語）：8〜10文、1文6〜8語、現在形、場面は1つ。ゆっくり（0.75）、1文を2回ずつ。
     2 なれてきた（250〜899語）：10〜12文のひと続きのお話、1文12語まで。ふつうの速さ。
     3 A2〜（900語〜）：12〜16文、会話と過去・未来も入るお話、1文15語まで。
   例文をつなげる文章は、どの段階でも10文（Yuta：例文なら10文・10分くらいが負担がない）。
   言葉の選び方（1日の文章に入れる数＝段階1:8・2:12・3:16）：
     ① 前回まちがえた言葉（4割まで）② この2週間でよくまちがえる言葉（2.5割まで）
     ③ 復習の日をすぎた＝忘れかけの言葉（1.5割まで）④ 前回解いたほかの言葉 → 足りなければ①〜③の残り。
     ①②は「苦手」としてAIに2回以上使うよう頼み、本文では太字にする。聞くことは復習の間隔（phase88）には数えない（耳で聞いただけでは思い出す練習にならないため）。 */
function p97KnownN(){var n=0;try{VOCAB.forEach(function(w){var p=progress[w.id];if(p47IsKnown(w.id)||(p&&(p.correctCount||0)>0))n++;});}catch(_){}return n;}
function p97Stage(){var n=p97KnownN();return n<250?1:(n<900?2:3);}
var P97_STG={1:{n:8,name:"はじめ",lines:"8〜10文。1文は6〜8語まで。現在形を中心に、場面は1つ",words:"60〜90語"},
  2:{n:12,name:"なれてきた",lines:"10〜12文のひと続きのお話。1文は12語まで",words:"90〜150語"},
  3:{n:16,name:"A2から",lines:"12〜16文。会話（ダッシュ — で書く）を入れたお話。過去形・未来形も使う。1文は15語まで",words:"140〜220語"}};
function p97Pick(info){
  if(info._pick)return info._pick;
  var N=P97_STG[p97Stage()].n,out=[],seen={};
  var add=function(id,why,cap){if(!WMAP[id]||seen[id])return false;if(cap!=null&&out.filter(function(x){return x.why===why;}).length>=cap)return false;if(out.length>=N)return false;seen[id]=1;out.push({id:id,why:why});return true;};
  var weak=[],due=[];try{weak=p85WeakWords();}catch(_){}try{due=p85DueIds();}catch(_){}
  info.miss.forEach(function(id){add(id,"miss",Math.ceil(N*0.4));});
  weak.forEach(function(id){add(id,"weak",Math.ceil(N*0.25));});
  due.forEach(function(id){add(id,"due",Math.ceil(N*0.15));});
  info.words.forEach(function(id){add(id,"day");});
  info.miss.concat(weak).forEach(function(id){add(id,"weak");});due.forEach(function(id){add(id,"due");});
  info._pick=out;return out;
}
function p97Targets(info){return p97Pick(info).map(function(x){return x.id;});}
function p97IsWeak(info,id){return p97Pick(info).some(function(x){return x.id===id&&(x.why==="miss"||x.why==="weak");});}
/* 語がお話に出てくるか：辞書形の語幹（末尾2文字を除く、3文字以上）で始まる語があれば出てきたとみなす（目安） */
function p97Stem(w){var t=String(w||"").replace(/\u0301/g,"").toLowerCase().replace(/ё/g,"е").split(/\s+/)[0]||"";return t.length<=4?t.slice(0,Math.max(3,t.length-1)):t.slice(0,t.length-2);}
function p97Hits(p,ids){var txt=" "+p.L.map(function(x){return x[0];}).join(" ").replace(/\u0301/g,"").toLowerCase().replace(/ё/g,"е")+" ";
  return ids.filter(function(id){var w=WMAP[id];if(!w)return false;var st=p97Stem(w.word);return st&&new RegExp("[^а-яңөү]"+st.replace(/[-.]/g,"\\$&"),"i").test(txt);});}
/* 読み上げに渡す前に、記号やかっこの中（注や訳）を外す：「重要な表現だけ読む」（Yuta 2026-11-29：バックスラッシュと読んでしまう） */
function p97Clean(t){
  return String(t||"").replace(/\\+[nrt]?/g," ").replace(/[（(\[［【〔][^）)\]］】〕]*[）)\]］】〕]/g," ").replace(/\s+[\/／]\s+[^,.!?;:]*/g,"").replace(/([^\s\/／]+)[\/／][^\s\/／,.!?]+/g,"$1")
    .replace(/[ぁ-ヿ一-龯々＝]+/g," ").replace(/["“”„‟«»‹›『』「」'‘’*_#~<>|={}^`]/g,"").replace(/\s+([,.!?])/g,"$1").replace(/\s{2,}/g," ").trim();
}
function p97Mean(w){return String(w.meaning||"").split(/[、,;／]/)[0];}

/* ---- 例文で作る（AIなし） ---- */
function p97ExPassage(info){
  var L=[],seen={};
  var push=function(t,ja,kn){t=String(t||"").trim();if(!t||seen[t])return;seen[t]=1;L.push([t,String(ja||""),kn||""]);};
  /* 例文は10文（苦手な言葉の例文が先）。足りなければ前回の作文の文、それでも足りなければ最初の言葉の例文 */
  p97Targets(info).forEach(function(id){var w=WMAP[id];if(w&&w.exRu&&L.length<10)push(w.exRu,w.exJa,w.exKana||"");});
  info.sents.forEach(function(id){var c=CMAP[id];if(c&&L.length<10)push(c.accent||c.ru,c.ja,P47_LANG==="ky"?c.kana:"");});
  if(L.length<6)VOCAB.filter(function(w){return w.exRu;}).slice(0,12).forEach(function(w){if(L.length<10)push(w.exRu,w.exJa,w.exKana||"");});
  var p={id:"L"+Date.now().toString(36),d:info.d||todayKey(),at:Date.now(),src:"ex",ttl:"前回の例文をつなげて聞く",sum:[],L:L.slice(0,10),w:p97Targets(info),st:p97Stage()};
  p.hit=p97Hits(p,p.w);return p;
}

/* ---- AIで作る ---- */
async function p97AiPassage(info){
  var s=null;try{s=await p55Sample();}catch(_){}
  if(!s)throw {code:"none"};
  var stg=p97Stage(),SG=P97_STG[stg];
  var tg=p97Pick(info).map(function(x){var w=WMAP[x.id];return (x.why==="miss"||x.why==="weak"?"★":"")+w.word+"＝"+p97Mean(w);});
  var sn=info.sents.slice(0,5).map(function(id){var c=CMAP[id];return c?c.ru:"";}).filter(Boolean);
  var known=[];try{known=VOCAB.filter(function(w){return p47IsKnown(w.id)&&!/\s/.test(w.word);}).slice(-150).map(function(w){return w.word;});}catch(_){}
  var acc=info.n?Math.round(info.ok/info.n*100):null;
  var facts=info.kind==="log"?("前回の学習："+info.n+"問、正答率"+acc+"%、約"+Math.max(1,Math.round(info.sec/60))+"分。まちがえた言葉："+(info.miss.map(function(id){return WMAP[id].word;}).join(", ")||"なし")+(info.ch.length&&typeof p85ChName==="function"?"。文法の章："+info.ch.map(p85ChName).filter(Boolean).slice(0,3).join("、"):"")):
    (info.kind==="recent"?"前回の記録がないので、最近覚えた言葉を使います。":"まだ学習の記録がないので、最初のレッスンの言葉を使います。");
  var prompt="あなたは日本人の初心者（"+pLvRange()+"レベル）に"+P55_LANG_JA+"を教える先生です。聞き取り練習のための、オリジナルの短いお話を"+P55_LANG_JA+"で書いてください。\n"+
    facts+"\n\n必ず使う言葉（できるだけ全部。必要なら形を変えてよい。★は学習者が苦手な言葉なので、それぞれ2回以上使う）：\n"+tg.join("\n")+"\n\n"+
    (sn.length?"前回練習した文（文の形をまねてよい）：\n"+sn.join("\n")+"\n\n":"")+
    (known.length?"ほかに使ってよい言葉（学習者が習った言葉）："+known.join(", ")+"\n\n":"")+
    "ルール：\n1. "+SG.lines+"。全体で"+SG.words+"。\n"+
    "2. 上の言葉と、ごく基本の語（代名詞・前置詞・接続詞・はい/いいえ・「ある/いる」など）だけで書く。学習者が知らない言葉はできるだけ使わない。\n"+
    "3. 日常の場面の、ひと続きのお話にする（家・町・店・学校・仕事・家族など）。登場人物はありふれた名前。会話を入れてもよい。\n"+
    "4. 書籍・教科書・ほかのアプリの文をそのまま使わない。\n"+(P47_LANG==="ru"?"5. アクセント記号は付けない。\n":"5. キルギス語のキリル文字（ң ө ү を含む）で書く。\n")+
    "6. 各文に自然な日本語訳を付ける。\n7. sum：前回の学習のまとめを日本語で2〜3項目。上の数字や言葉にもとづいて具体的に。ほめすぎない。1項目50字まで。\n"+
    "8. title：お話の題を日本語で15字まで。\n9. t には"+P55_LANG_JA+"の文だけを書く。かっこ（ ）、スラッシュ /、引用符（« » “ ” など。会話は行頭のダッシュ — で書く）、バックスラッシュ、ローマ字、日本語の注を t に入れない（そのまま読み上げるため）。\n10. "+P55_SAFE+"\n\n"+
    "次のJSONだけを返してください：{\"title\":\"\",\"sum\":[\"\"],\"lines\":[{\"t\":\""+P55_LANG_JA+"の文\",\"ja\":\"日本語訳\"}]}";
  var r=s.json?await s.json(prompt):JSON.parse(String((await s(prompt)).text).replace(/^[^{]*/,"").replace(/[^}]*$/,""));
  var lines=(r&&Array.isArray(r.lines)?r.lines:[]).map(function(x){return [p97Clean(String((x&&x.t)||"").replace(/́/g,"")).slice(0,300),String((x&&x.ja)||"").replace(/\\+/g,"").trim().slice(0,300),""];})
    .filter(function(x){return /[А-Яа-яЁёҢңӨөҮү]/.test(x[0]);}).slice(0,20);
  if(lines.length<4)throw {code:"bad"};
  var p={id:"L"+Date.now().toString(36),d:info.d||todayKey(),at:Date.now(),src:"ai",ttl:String(r.title||"前回の言葉のお話").replace(/\\+/g,"").slice(0,30),
    sum:(Array.isArray(r.sum)?r.sum:[]).slice(0,3).map(function(x){return String(x).replace(/\\+/g,"").slice(0,90);}),L:lines,w:p97Targets(info),st:stg};
  p.hit=p97Hits(p,p.w);return p;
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
function p97Rate(){var r=+settings.p97r;return r>=0.5&&r<=1.3?r:(p97Stage()===1?0.75:0.9);}
/* 1文を2回ずつ読む：段階1は最初から ON（自分で切りかえたらそれに従う） */
/* 2026-11-29 Yuta：くり返す回数を選びたい
   1文をくり返す回数 settings.p97n（1〜3。未設定なら段階1は2回、ほかは1回。前の版の p97tw も読む）
   通して聞く回数 settings.p97lp（1・2・3・5、0＝止めるまでずっと。前の版の p97rep が OFF なら1回） */
function p97Reps(){var n=+settings.p97n;if(n>=1&&n<=3)return n;if(settings.p97tw!=null)return settings.p97tw?2:1;return p97Stage()===1?2:1;}
function p97Loops(){var n=settings.p97lp;if(n!=null&&[0,1,2,3,5].indexOf(+n)>=0)return +n;return settings.p97rep===0?1:P97_DONE;}/* 初めは「通して2回」で止まる（完了の条件と同じ） */
var P97_GOAL=10;/* 1日の目標（分）。Yuta：10分くらいが負担がない */
/* 今の文章を何回通して聞いたか（今日の文章は保存して、閉じても続きから数える） */
function p97Passes(){var s=p97Load();return (!P97.view&&s.cur&&s.cur.d===todayKey())?(s.cur.pc||0):P97.pass;}
function p97AddPass(){P97.pass++;var s=p97Load();if(!P97.view&&s.cur&&s.cur.d===todayKey()){s.cur.pc=(s.cur.pc||0)+1;if(s.cur.pc>=P97_DONE)s.dn=todayKey();p97Save();}}
/* 聞き方の手順（同じ文章を、目的を変えながら何度も聞く） */
/* 2026-11-29 Yuta：「今日やること」から開いたとき、どうすれば次へ行けるか分からない。
   完了＝今日の文章を最初から最後まで通して2回（P97_DONE）。1回目は文字なし（耳だけで話をつかむ）、
   2回目は本文と訳を見ながら（聞き取れなかった音と意味を結びつける）。2回目に入るとき本文と訳を自動で出す。
   3回目からはおまけ（文字なしで聞きなおす・シャドーイング・速さを上げる）。 */
var P97_DONE=2;
/* 完了した日は s.dn に残す（同じ日に文章を作り直しても、完了は取り消さない） */
function p97IsDone(){var s=p97Load(),t=todayKey();return s.dn===t||!!(s.cur&&s.cur.d===t&&(s.cur.pc||0)>=P97_DONE);}
function p97Step(n){
  if(n<1)return ["1回目（文字なし）","文字を見ずに聞いて、だいたいの話をつかみましょう。分からない所があっても止めずに最後まで。"];
  if(n<2)return ["2回目（本文と訳を見ながら）","本文と訳を見ながら聞いて、聞き取れなかった所の音と意味を確かめましょう。","p97txt","ja","本文と訳を出す"];
  if(n<3)return ["3回目（おまけ）","本文を消して、もう一度文字なしで。さっきより聞き取れる所がふえているはずです。","p97txt","hide","本文を消す"];
  if(n<5)return ["4〜5回目","本文を消して、1文ずつ後について小さく声に出しましょう（シャドーイング：聞いた音をすぐまねする練習）。","p97gap","2","文と文の間を長くする"];
  return ["6回目から","文字なしで、速さを1段上げて聞きましょう。ふつうの速さで分かれば、この文章は卒業です。","p97faster","","速さを1段上げる"];
}
function p97Lang(){return P47_LANG==="ky"?"ky-KG":"ru-RU";}
function p97Wait(ms){return new Promise(function(r){setTimeout(r,ms);});}
function p97Stop(){P97.tok++;P97.on=0;try{var ss=window.speechSynthesis;if(ss&&(ss.speaking||ss.pending))ss.cancel();}catch(_){}try{if(typeof p61Stop==="function")p61Stop();}catch(_){}p97Flush();}
async function p97Run(){
  var p=p97Cur();if(!p||!p.L.length)return;
  if(!window.speechSynthesis&&P47_LANG!=="ky"){toast("この端末では読み上げを使えません");return;}
  var my=++P97.tok;P97.on=1;p97Mark();
  while(my===P97.tok){
    if(P97.i>=p.L.length){var before=p97Passes();P97.i=0;
      /* 途中から再生した回や、前・次で飛ばした回は「通して」に数えない */
      if(P97.full){p97AddPass();var now=before+1;
        if(now===1&&!P97.view&&P97.txt==="hide")P97.txt="ja";
        if(now===P97_DONE&&!P97.view){try{toast("今日のリスニングは完了です。「次へ進む」で次の練習へ");}catch(_){}}
        if(now<=5)p97Render();else p97Mark();}
      else p97Mark();
      P97.full=true;P97.lp=(P97.lp||0)+1;var LP=p97Loops();if(LP&&P97.lp>=LP){P97.on=0;P97.lp=0;p97Flush();p97Mark();toast(LP+"回 通して聞きました");return;}await p97Wait(1500);if(my!==P97.tok)return;}
    p97Mark();
    /* 「文字で見る（音なし）」モードでも、ここは自分で再生を押した練習なので鳴らす（phase89 の判定を通す） */
    try{if(typeof NS_TAP!=="undefined")NS_TAP=Date.now();}catch(_){}
    var say=p97Clean(p.L[P97.i][0]);
    try{if(say)await speakUtterance(say,p97Lang(),p97Rate());}catch(_){}
    if(my!==P97.tok)return;
    for(var rr=1;rr<p97Reps()&&say;rr++){await p97Wait(700);if(my!==P97.tok)return;try{if(typeof NS_TAP!=="undefined")NS_TAP=Date.now();}catch(_){}try{await speakUtterance(say,p97Lang(),p97Rate());}catch(_){}}
    if(my!==P97.tok)return;
    await p97Wait(settings.p97gap===0?250:(settings.p97gap===2?1800:800));
    if(my!==P97.tok)return;
    P97.i++;
  }
}
function p97PlayFrom(i){p97Stop();P97.i=Math.max(0,i|0);P97.full=P97.i===0;p97Run();}
/* 画面全体を作り直さず、いまの文の印と数字だけを変える */
function p97Mark(){
  var m=document.getElementById("p97");if(!m||!P97.open)return;var p=p97Cur();if(!p)return;
  [].forEach.call(m.querySelectorAll(".p97-ln"),function(el){el.classList.toggle("on",+el.getAttribute("data-i")===P97.i&&P97.on);});
  var np=p97Passes(),c=m.querySelector(".p97-cnt");if(c)c.textContent="文 "+Math.min(P97.i+1,p.L.length)+" / "+p.L.length+(np?" ・ "+np+"回 聞きました":"");
  var g=m.querySelector(".p97-goal i");if(g)g.style.width=Math.min(100,Math.round(p97TodaySec()/(P97_GOAL*60)*100))+"%";
  var b=m.querySelector(".p97-bar i");if(b)b.style.width=Math.round(Math.min(P97.i+1,p.L.length)/p.L.length*100)+"%";
  var sb=m.querySelector(".p97-start");if(sb)sb.textContent=P97.on?"❚❚ 一時停止":(P97.i>0?"▶ 最初から通して聞く":"▶ 最初から通して聞く");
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
function p97TimeLine(){var s=p97TodaySec();return "今日 "+(s<60?(s?"1分未満":"0分"):Math.floor(s/60)+"分")+" / 目標 "+P97_GOAL+"分"+(s>=P97_GOAL*60?" ・ 達成":"")+"（勉強時間に入ります）";}
setInterval(function(){
  if(!P97.on||document.visibilityState!=="visible")return;
  var b4=p97TodaySec();P97.acc+=5;if(b4<P97_GOAL*60&&p97TodaySec()>=P97_GOAL*60){try{toast("今日のリスニング "+P97_GOAL+"分を達成しました");}catch(_){}}if(P97.acc>=30)p97Flush();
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
  if(ws.length)h+='<div class="p97-words">'+ws.map(function(id){var w=WMAP[id];return w?'<span class="'+(p97IsWeak(info,id)?"miss":"")+'"><b>'+esc(w.accent||w.word)+'</b>'+esc(p97Mean(w))+'</span>':'';}).join("")+(more?'<span class="p97-wm">ほか '+more+'語</span>':'')+'</div>'+
    '<div class="p97-note2">'+(ws.some(function(id){return p97IsWeak(info,id);})?'枠のついた言葉は苦手な言葉（前回やこの2週間でまちがえた言葉）で、文章に多めに出します。':'')+
    (p&&p.hit&&p.w?' 選んだ言葉のうち '+p.hit.length+' / '+p.w.length+' 語が文章に出てきます（目安）。':'')+' 文章の長さ：'+P97_STG[(p&&p.st)||p97Stage()].name+'の段階（覚えた言葉 '+p97KnownN()+' 語）。</div>';
  if(p&&p.sum&&p.sum.length)h+='<ul class="p97-sum">'+p.sum.map(function(x){return '<li>'+esc(x)+'</li>';}).join("")+'</ul><div class="p97-ai">まとめと文章はAIが作りました。まちがいがあるかもしれません。</div>';
  return h+'</div>';
}
/* いちばん上に出す「完了まで」の枠：いま何をすれば完了か、完了したら次へのボタン */
function p97DoneHtml(){
var dn=p97IsDone(),np2=dn?P97_DONE:Math.min(P97_DONE,p97Passes());
    var h='<div class="p97-done'+(dn?" ok":"")+'"><div class="p97-dl"><b>'+(dn?'✓ 今日のリスニングは完了':'完了まで：最初から最後まで通して聞く')+'</b><span class="p97-dots">'+
      [0,1].map(function(i){return '<i class="'+(i<np2?"on":"")+'"></i>';}).join("")+'<em>'+np2+' / '+P97_DONE+' 回</em></span></div>'+
      (dn?'<button type="button" class="p97-pri" data-act="p97go">'+esc(p97NextLabel())+'</button><div class="p97-note2">もっと聞きたいときは、このまま続けてかまいません。</div>':'<button type="button" class="p97-pri p97-start" data-act="p97start">'+(P97.on?'❚❚ 一時停止':'▶ 最初から通して聞く')+'</button><div class="p97-note2">通して2回くり返して止まります。途中から再生した回は数えません。</div>')+'</div>';
  return h;
}
function p97PlayerHtml(p,isToday){
  var fav=p97IsFav(p),r=p97Rate(),h='';
  h+='<div class="p97-card p97-pl"><div class="p97-th"><div><div class="p97-k">'+(p.src==="ai"?"AIが作ったお話":"例文をつなげた文章")+(isToday?'':' ・ '+esc(p97Md(p.d))+'の学習から')+'</div><b class="p97-ttl">'+esc(p.ttl)+'</b></div>'+
     '<button type="button" class="p97-fav'+(fav?" on":"")+'" data-act="p97fav" aria-pressed="'+fav+'" aria-label="お気に入り">'+p97Star(fav)+'<span>'+(fav?"お気に入り":"お気に入りに入れる")+'</span></button></div>';
  var st=p97Step(p97Passes());

  h+='<div class="p97-step"><b>'+st[0]+'</b><span>'+st[1]+'</span>'+(st[2]?'<button type="button" class="p97-stb" data-act="'+st[2]+'" data-val="'+st[3]+'">'+st[4]+'</button>':'')+'</div>';
  h+='<div class="p97-bar" aria-hidden="true"><i style="width:0%"></i></div><div class="p97-cnt"></div>';
  h+='<div class="p97-ctl"><button type="button" class="p97-sk" data-act="p97prev" aria-label="前の文">'+P97_IC.prev+'</button>'+
     '<button type="button" class="p97-play" data-act="p97play" aria-label="再生">'+P97_IC.play+'</button>'+
     '<button type="button" class="p97-sk" data-act="p97next" aria-label="次の文">'+P97_IC.next+'</button></div>';
  h+='<div class="p97-lab">速さ</div><div class="p97-seg five" role="group" aria-label="速さ">'+P97_RATES.map(function(o){return '<button type="button" data-act="p97rate" data-val="'+o[0]+'" class="'+(Math.abs(r-o[0])<0.02?"on":"")+'">'+o[1]+'<small>'+o[0]+'</small></button>';}).join("")+'</div>';
  var rn=p97Reps(),lp=p97Loops();
  h+='<div class="p97-lab" style="margin-top:12px">1文をくり返す回数</div><div class="p97-seg" role="group" aria-label="1文をくり返す回数">'+[1,2,3].map(function(n){return '<button type="button" data-act="p97n" data-val="'+n+'" class="'+(rn===n?"on":"")+'">'+n+'回</button>';}).join("")+'</div>';
  h+='<div class="p97-lab" style="margin-top:12px">通して聞く回数</div><div class="p97-seg five" role="group" aria-label="通して聞く回数">'+[[1,"1回"],[2,"2回"],[3,"3回"],[5,"5回"],[0,"ずっと"]].map(function(o){return '<button type="button" data-act="p97lp" data-val="'+o[0]+'" class="'+(lp===o[0]?"on":"")+'">'+o[1]+'</button>';}).join("")+'</div>';
  h+='<div class="p97-opts">'+
     '<button type="button" class="p97-chk" data-act="p97gap">文と文の間：'+(settings.p97gap===0?"短く":(settings.p97gap===2?"長く":"ふつう"))+'</button></div>';
  h+='<div class="p97-goal" aria-hidden="true"><i style="width:0%"></i></div><div class="p97-time"></div></div>';
  /* 本文 */
  var tx=P97.txt;
  h+='<div class="p97-card"><div class="p97-th"><b>本文</b>'+(P47_LANG==="ru"&&tx!=="hide"&&typeof ruKanaBtn==="function"?ruKanaBtn():'')+'</div>'+
     '<div class="p97-seg" role="group" aria-label="本文の出し方">'+[["hide","かくす"],["fl",P55_LANG_JA+"だけ"],["ja","訳もつける"]].map(function(o){return '<button type="button" data-act="p97txt" data-val="'+o[0]+'" class="'+(tx===o[0]?"on":"")+'">'+o[1]+'</button>';}).join("")+'</div>';
  if(tx==="hide")h+='<div class="p97-tip">はじめの1〜2回は文字を見ずに聞きます。次に本文で聞き取れなかった所を確かめ、最後にもう一度、文字を見ずに聞きます。</div>';
  else h+='<div class="p97-lines">'+p.L.map(function(x,i){return '<div class="p97-ln" data-i="'+i+'"><button type="button" class="p97-n" data-act="p97from" data-val="'+i+'" aria-label="'+(i+1)+'文目から再生">'+(i+1)+'</button><div class="p97-lt"><p class="p72-gru" lang="'+(P47_LANG==="ky"?"ky":"ru")+'">'+esc(p.src==="ai"?p97Clean(x[0]):x[0])+'</p>'+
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
  if(!P97.view)h+=p97DoneHtml();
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
/* 本文の中の苦手な言葉を太字にする（語幹で探す目安） */
function p97HlWeak(root){
  var p=p97Cur(),info=P97.info;if(!p||!info)return;
  var st=(p.w||[]).filter(function(id){return p97IsWeak(info,id);}).map(function(id){return p97Stem((WMAP[id]||{}).word);}).filter(function(x){return x&&x.length>=3;});if(!st.length)return;
  root.querySelectorAll(".p72-gru").forEach(function(el){var t=el.textContent;
    el.innerHTML=esc(t).replace(/[А-Яа-яЁёҢңӨөҮү\u0301-]+/g,function(wd){var k=wd.replace(/\u0301/g,"").toLowerCase().replace(/ё/g,"е");return st.some(function(x){return k.indexOf(x)===0;})?'<b class="p97-hl">'+wd+'</b>':wd;});});
}
/* 完了したら「今日やること」の次の項目へ。なければホームへ */
function p97NextItem(){try{if(typeof p85Plan!=="function")return null;return p85Plan().filter(function(x){return !x.done&&x.k!=="ylis";})[0]||null;}catch(_){return null;}}
function p97NextLabel(){var n=p97NextItem();return n?"次へ進む：「"+n.title+"」":"ホームにもどる";}
function p97GoNext(){var n=p97NextItem();p97Close();if(n){try{p85Go(n.act);}catch(_){}}else{try{ui.bnav="home";render();window.scrollTo(0,0);}catch(_){}}}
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
  try{var ls=m.querySelector(".p97-lines");if(ls)p97HlWeak(ls);if(ls){if(typeof p72Wrap==="function")p72Wrap(ls);if(P47_LANG==="ru"&&settings.ruKana&&typeof ruKanaApply==="function")ruKanaApply(ls);if(settings.p83Kids&&typeof p83Kids==="function")p83Kids(ls);}}catch(_){}
  try{if(settings.p83Kids&&typeof p83Kids==="function")[].forEach.call(m.querySelectorAll(".p97-sum,.p97-tip,.p97-stat"),function(e){p83Kids(e);});}catch(_){}
  p97Mark();
}
function p97Open(){
  P97.open=1;P97.tab="now";P97.view=null;P97.err="";P97.info=p97Prev();P97.i=0;P97.pass=0;
  P97.lp=0;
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
  else if(a==="p97play"){if(P97.on)p97Stop();else{P97.lp=0;if(P97.i===0)P97.full=true;p97Run();}p97Mark();}
  else if(a==="p97n"){settings.p97n=+v;try{saveAll();}catch(_){}p97Render();}
  else if(a==="p97lp"){settings.p97lp=+v;P97.lp=0;try{saveAll();}catch(_){}p97Render();}
  else if(a==="p97prev"){p97Stop();P97.i=Math.max(0,P97.i-1);P97.full=P97.full&&P97.i===0;p97Run();}
  else if(a==="p97next"){var p=p97Cur();p97Stop();P97.i=Math.min((p?p.L.length:1)-1,P97.i+1);P97.full=false;p97Run();}
  else if(a==="p97go"){p97GoNext();}
  else if(a==="p97start"){if(P97.on){p97Stop();p97Mark();}else{p97Stop();P97.i=0;P97.lp=0;P97.full=true;p97Run();}}
  else if(a==="p97from")p97PlayFrom(+v);
  else if(a==="p97rate"){settings.p97r=+v;try{saveAll();}catch(_){}var was=P97.on;p97Render();if(was){p97Stop();p97Run();}}
  else if(a==="p97faster"){var r=p97Rate(),nx=P97_RATES.filter(function(o){return o[0]>r+0.01;})[0];if(!nx){toast("いちばん速い設定です");return;}settings.p97r=nx[0];try{saveAll();}catch(_){}var w2=P97.on;p97Render();toast("速さ："+nx[1]);if(w2){p97Stop();p97Run();}}
  else if(a==="p97gap"&&v==="2"){settings.p97gap=2;P97.txt="hide";try{saveAll();}catch(_){}p97Render();}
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
      var done=p97IsDone();
      var row={k:"ylis",act:"p97",title:"昨日の復習リスニング",amt:"通して2回 ・ 約5分",sec:300,
        why:p97PrevLabel(info)+"に学んだ言葉と、苦手な言葉で作った文章を、手順にそって何度も聞きます。読んで分かる言葉を、聞いても分かるようにします。",done:done};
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
    '.p97-time{font-size:12.5px;color:var(--muted);margin-top:4px}.p97-goal{height:4px;border-radius:2px;background:var(--card2);margin-top:12px;overflow:hidden}.p97-goal i{display:block;height:100%;background:var(--good)}'+
    '.p97-done{margin:0 0 10px;padding:12px;border-radius:12px;border:1.5px solid var(--accent);background:var(--card)}.p97-done.ok{border-color:var(--good)}.p97-done.ok .p97-dl b{color:var(--good)}'+
    '.p97-dl{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.p97-dl b{font-size:14px}.p97-dots{display:flex;align-items:center;gap:5px}.p97-dots i{width:14px;height:14px;border-radius:50%;border:2px solid var(--accent);box-sizing:border-box}.p97-dots i.on{background:var(--accent)}.p97-done.ok .p97-dots i{border-color:var(--good);background:var(--good)}.p97-dots em{font-style:normal;font-size:12.5px;color:var(--muted);margin-left:3px}'+
    '.p97-step{margin-top:12px;padding:10px 12px;border-radius:12px;background:var(--card2);font-size:13px;line-height:1.65;display:flex;flex-direction:column;gap:2px}.p97-step b{font-size:12px;color:var(--accent)}'+
    '.p97-stb{align-self:flex-start;margin-top:6px;min-height:36px;padding:0 12px;border-radius:10px;border:1px solid var(--accent);background:var(--card);color:var(--accent);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}'+
    '.p97-hl{font-weight:800;text-decoration:underline;text-decoration-color:var(--accent);text-underline-offset:3px}'+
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
/* アプリ全体の読み上げ（ロシア語・キルギス語の端末の声）でも、バックスラッシュ・かっこの中の注・「A/B」の B を読まない */
if(typeof p48Utter==="function"){var _p97Utter=p48Utter;p48Utter=function(text,rate){var c=p97Clean(text);return _p97Utter.call(this,c||text,rate);};}
/* 2026-11-29 Yuta（iPhone）：ロシア語のかぎかっこ « » などを記号として読み上げてしまう。
   アプリのすべての読み上げ（日本語も）で、声に出す直前に引用符・バックスラッシュ・かっこの中の注を外す。画面の文字はそのまま。 */
function p97SpeechClean(t){
  return String(t||"").replace(/\\+[nrt]?/g," ").replace(/[（(\[［【〔][^）)\]］】〕]*[）)\]］】〕]/g," ").replace(/["“”„‟«»‹›『』「」]/g," ").replace(/(^|\s)['‘’]|['‘’](\s|$)/g,"$1$2").replace(/\s+([,.!?、。！？])/g,"$1").replace(/\s{2,}/g," ").trim();
}
(function(){try{var ss=window.speechSynthesis;if(!ss||!ss.speak)return;var _sp=ss.speak.bind(ss);
  ss.speak=function(u){try{if(u&&typeof u.text==="string"){var c=p97SpeechClean(u.text);if(c)u.text=c;}}catch(_){}return _sp(u);};}catch(_){}})();
