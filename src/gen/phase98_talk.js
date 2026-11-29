/* ===== PHASE98：外のAI（ChatGPT など）との会話練習を、文の作成から記録まで一続きに =====
   2026-11-29 Yuta：「AI会話は基本的に他のAIに投げて練習する。前の日まで（その日・その週でもよい）のまとめから、
   約15分の会話のプロンプトを出す。最後にChatGPTにまとめレポートを出させ、それをアプリに読み込ませて、何分話したかと
   何をやったかを記録。定着の%には反映せず、明日以降にやるものに反映させる」。
   流れ：① 会話の文（範囲：前回の学習日／今日／この7日、長さ：10・15・20分）をコピー
         ② ChatGPT に貼って話す（音声モードでも）。最後に決まった形の「会話レポート」が出る
         ③ レポートをここに貼る → 読み取った内容を見せる → 確かめて記録
   記録の入れ物：settings.p98 = {h:[記録…（新しい順・60件まで）], del:[消した記録のid], cp:{at,rg,len}（最後にコピーした時刻）}
     記録 = {id, d:日付, at:記録した時刻, min:分, tp:話題, u:[練習した言葉のid], uw:[単語帳にない言葉], w:[つまった言葉のid], ww:[単語帳にない],
             mx:[[誤,正,理由]…], ok:できたこと, nx:次回の課題, hs:レポートの指紋（同じものを2回入れない）}
     settings に入るので、ほかの記録と同じようにクラウドに保存され、ほかの端末と「足し合わせ」で合わさる。
   反映するところ（定着率・現在地の%は変えない＝単語の記憶の強さ progress と1問ごとの記録 P85.log には書かない）：
     ・勉強時間：今日・7日・累計に入る（記録の画面の内訳に「AIと会話」）。残り時間の「あなたのペース」の補正には入れない。
     ・つまった言葉：よくまちがえる言葉（p85WeakWords）の先頭に入る → 昨日の復習リスニング・今日やることで優先。
       アプリでその言葉に2回正解したら、優先から外れる。
     ・今日やること：直近3日の会話でつまった言葉があれば「会話でつまった言葉」、一度でも記録があれば「AIと会話」（10分で済み）。
     ・次の会話の文：前回の話題・まちがい・次回の課題を入れ、同じ話題が続かないようにする。
   安全：貼られた文は外のAIが書いたデータなので、文字として表示するだけ（HTMLとして読まない）。長さ・数・分に上限をつける。
         アプリからChatGPTへは何も送らない（コピーと貼りつけは本人がする）。名前などの個人の情報は文に入れない。 */
var P98={v:"make",rg:"",len:15,txt:"",res:null,day:0,del:"",err:"",min:null,saved:""};
var P98_MAXREC=60,P98_MAXMIN=90,P98_DAYMAX=180;
function p98St(){var s=settings.p98;if(!s||typeof s!=="object"){s=settings.p98={};}if(!Array.isArray(s.h))s.h=[];if(!Array.isArray(s.del))s.del=[];return s;}
function p98Recs(){return p98St().h;}
function p98Md(d){var p=String(d||"").split("-");return p.length<3?"":(+p[1])+"/"+(+p[2]);}
function p98DayKey(off){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(off||0));return todayKey(d);}
function p98LangRu(){return P47_LANG!=="ky";}

/* ---- クラウド・ほかの端末と合わせる（idで足し合わせ。消した記録は del で消えたまま） ---- */
function p98Merge(a,b){
  a=(a&&typeof a==="object")?a:{};b=(b&&typeof b==="object")?b:{};
  var del={},o={h:[],del:[]};(a.del||[]).concat(b.del||[]).forEach(function(id){if(id&&!del[id]){del[id]=1;o.del.push(id);}});
  var seen={};(a.h||[]).concat(b.h||[]).forEach(function(r){if(!r||!r.id||seen[r.id]||del[r.id])return;seen[r.id]=1;o.h.push(r);});
  o.h.sort(function(x,y){return (y.at||0)-(x.at||0);});o.h=o.h.slice(0,P98_MAXREC);o.del=o.del.slice(-200);
  var ca=a.cp,cb=b.cp;o.cp=(ca&&cb)?((ca.at||0)>(cb.at||0)?ca:cb):(ca||cb||undefined);if(!o.cp)delete o.cp;
  return o;
}
if(typeof p85MergeSettings==="function"){var _p98MS=p85MergeSettings;p85MergeSettings=function(remote){var r=_p98MS.apply(this,arguments);try{if(remote&&remote.p98)settings.p98=p98Merge(settings.p98,remote.p98);}catch(_){}return r;};}
if(typeof p50Adopt==="function"){var _p98Ad=p50Adopt;p50Adopt=function(id,obj){var before=id==="settings"?settings.p98:null;var r=_p98Ad.apply(this,arguments);if(id==="settings"&&before)settings.p98=p98Merge(before,settings.p98);return r;};}

/* ---- 勉強時間：日ごとの会話の秒（記録から計算。1日180分まで） ---- */
function p98DaySec(k){var s=0;p98Recs().forEach(function(r){if(r.d===k)s+=Math.max(0,Math.min(P98_MAXMIN,+r.min||0))*60;});return Math.min(P98_DAYMAX*60,s);}
function p98AllSec(){var by={};p98Recs().forEach(function(r){by[r.d]=1;});var s=0;Object.keys(by).forEach(function(k){s+=p98DaySec(k);});return s;}
if(typeof p85DaySecs==="function"){var _p98DS=p85DaySecs;p85DaySecs=function(n){var out=_p98DS.apply(this,arguments);try{out.forEach(function(x){var t=p98DaySec(x.k);x.tk=t;x.s+=t;});}catch(_){}return out;};}
if(typeof p85Totals==="function"){var _p98Tot=p85Totals;p85Totals=function(){var t=_p98Tot.apply(this,arguments);try{var k=p98AllSec();t.tk=k;t.s+=k;}catch(_){}return t;};}

/* ---- 言葉 → 単語帳のid（辞書の形でも変化形でも。わからなければ null） ---- */
function p98Norm(t){return String(t||"").replace(/́/g,"").toLowerCase().replace(/ё/g,"е").replace(/[^a-zа-яңөүә\s-]/gi," ").replace(/\s+/g," ").trim();}
function p98Id(t){
  var n=p98Norm(t);if(!n)return null;
  try{var id=p85WordByText(n);if(id)return id;}catch(_){}
  try{var w=VOCAB.filter(function(v){return p98Norm(v.word)===n;})[0];if(w)return w.id;}catch(_){}
  if(!/\s/.test(n)&&typeof p72Look==="function"){try{var L=p72Look(n);if(L&&L.id&&!L.guess&&WMAP[L.id])return L.id;}catch(_){}}
  return null;
}
/* 正解の回数（記録した時刻より後に、その言葉の問題に正解した回数） */
function p98OkAfter(id,at){var n=0;try{p85Recent(30).forEach(function(e){if(e[3]&&e[0]*1000>at&&e[6]&&e[6].indexOf(id)>=0)n++;});}catch(_){}return n;}
/* 優先する「つまった言葉」：days 日以内の記録から。アプリで2回正解したら外す */
function p98WeakIds(days){
  var from=Date.now()-days*86400000,out=[],seen={};
  p98Recs().forEach(function(r){if((r.at||0)<from)return;(r.w||[]).forEach(function(id){if(seen[id]||!WMAP[id])return;seen[id]=1;if(p98OkAfter(id,r.at)<2)out.push(id);});});
  return out;
}
if(typeof p85WeakWords==="function"){var _p98WW=p85WeakWords;p85WeakWords=function(){var a=_p98WW.apply(this,arguments)||[];try{var t=p98WeakIds(7).slice(0,10);if(t.length){var s={};t.forEach(function(id){s[id]=1;});a=t.concat(a.filter(function(id){return !s[id];}));}}catch(_){}return a;};}

/* ---- 会話の材料（範囲：prev＝前回の学習日、today＝今日、week＝この7日） ---- */
function p98PrevDay(){var t=todayKey(),best="";try{p85Recent(60).forEach(function(e){var k=todayKey(new Date(e[0]*1000));if(k<t&&k>best)best=k;});}catch(_){}return best;}
function p98Range(rg){
  var t=todayKey();
  if(rg==="today")return {keys:[t],lab:"今日（"+p98Md(t)+"）"};
  if(rg==="week"){var ks=[];for(var i=6;i>=0;i--)ks.push(p98DayKey(i));return {keys:ks,lab:"この7日（"+p98Md(ks[0])+"〜"+p98Md(t)+"）"};}
  var p=p98PrevDay();if(!p)return null;return {keys:[p],lab:(p===p98DayKey(1)?"昨日":"前回の学習日")+"（"+p98Md(p)+"）"};
}
function p98DefRange(){if(p98PrevDay())return "prev";var t=todayKey(),any=false;try{any=p85Recent(1).some(function(e){return todayKey(new Date(e[0]*1000))===t;});}catch(_){}return any?"today":"week";}
function p98Mat(rg){
  var R=p98Range(rg),m={rg:rg,lab:R?R.lab:"",n:0,ok:0,sec:0,words:[],miss:[],ch:[],sents:[],fresh:false};
  if(R){var ks={};R.keys.forEach(function(k){ks[k]=1;});var cnt={},bad={},chs={};
    p85Recent(R.keys.length+1).forEach(function(e){var k=todayKey(new Date(e[0]*1000));if(!ks[k])return;m.n++;m.ok+=e[3];m.sec+=e[4];
      (e[6]||[]).forEach(function(id){if(!WMAP[id])return;cnt[id]=(cnt[id]||0)+1;if(!e[3])bad[id]=(bad[id]||0)+1;});
      (e[5]||[]).forEach(function(g){if(typeof p85IsCh==="function"&&p85IsCh(g))chs[g]=(chs[g]||0)+1;});
      if(e[1]==="compose"&&typeof CMAP!=="undefined"&&CMAP[e[2]]&&m.sents.indexOf(e[2])<0)m.sents.push(e[2]);});
    /* その日に初めて習った言葉も入れる */
    try{Object.keys(progress).forEach(function(id){var p=progress[id];if(!WMAP[id]||!p||!p.firstSeen)return;var t=p.firstSeen;if(t<1e12)t*=1000;if(ks[todayKey(new Date(t))])cnt[id]=(cnt[id]||0)+1;});}catch(_){}
    m.miss=Object.keys(bad).sort(function(a,b){return bad[b]-bad[a];});
    m.words=Object.keys(cnt).filter(function(id){return !bad[id];}).sort(function(a,b){return cnt[b]-cnt[a];});
    m.ch=Object.keys(chs).sort(function(a,b){return chs[b]-chs[a];}).slice(0,3);}
  if(m.words.length+m.miss.length<5){m.fresh=true;var known=[];try{Object.keys(progress).forEach(function(id){var p=progress[id];if(WMAP[id]&&p&&p.status&&p.status!=="new")known.push(id);});}catch(_){}
    var add=known.slice(-20);if(add.length<5){add=[];try{VOCAB.forEach(function(w){if(add.length<15&&(w.level==="A1"||!w.level))add.push(w.id);});}catch(_){}}
    add.forEach(function(id){if(m.words.indexOf(id)<0&&m.miss.indexOf(id)<0)m.words.push(id);});}
  m.talkW=p98WeakIds(14).filter(function(id){return m.miss.indexOf(id)<0;}).slice(0,6);
  m.last=p98Recs()[0]||null;
  return m;
}
/* 場面（毎日少しずつ変わる。前回と同じ話題は避ける。政治・宗教の話題は入れない） */
var P98_SCN={"食べ物・飲み物":["カフェで飲み物と食べ物を注文する","友だちと晩ごはんに何を作るか相談する"],"場所・街":["街で道をたずねる","おすすめの場所を教え合う"],
  "交通・方向":["駅で切符を買い、乗り場をたずねる","タクシーで行き先を伝える"],"人・家族":["家族や友だちを紹介し合う","写真を見せながら家族の話をする"],
  "時間・曜日・月":["会う日と時間を決める","一週間の予定を話す"],"買い物":["店で服や品物を選んで買う","市場で値段をたずねる"],"数・時間":["値段や時間をたずねる","電話番号や部屋の番号を確かめる"]};
var P98_FREE=["初めて会った人と自己紹介をする","週末にしたことを話す","好きなこと・趣味について話す","天気と、今日の予定を話す","ホテルのフロントで用事を伝える","体の調子を伝える（病院・薬局）"];
function p98Scene(m){
  var cats={};m.miss.concat(m.words).slice(0,25).forEach(function(id){var c=(WMAP[id]||{}).category;if(c)cats[c]=(cats[c]||0)+1;});
  var top=Object.keys(cats).sort(function(a,b){return cats[b]-cats[a];})[0],list=(P98_SCN[top]||[]).concat(P98_FREE);
  var dn=Math.floor(Date.now()/86400000),last=m.last&&m.last.tp?String(m.last.tp):"";
  for(var i=0;i<list.length;i++){var sc=list[(dn+i)%list.length];if(!last||last.indexOf(sc.slice(0,4))<0)return sc;}
  return list[0];
}
function p98Lv(){var lv="A1";try{lv=p90Level().cur.lv||lv;}catch(_){try{lv=P_LVLS[0];}catch(__){}}return lv;}
function p98W(ids,n){return ids.slice(0,n).map(function(id){var w=WMAP[id];return w.word+"（"+String(w.meaning||"").split(/[、,;／]/)[0]+"）";}).join("、");}
/* ---- 会話の文（プロンプト） ---- */
function p98Prompt(rg,len){
  var m=p98Mat(rg),lv=p98Lv(),L=P55_LANG_JA,ru=p98LangRu(),scene=p98Scene(m),turns={10:14,15:20,20:26}[len]||20;
  var lvTxt={A1:"CEFR A1（入門）",A2:"CEFR A2（初級）",B1:"CEFR B1（中級）"}[lv]||lv;
  var last=m.last,lastTxt="";
  if(last){var mx=(last.mx||[]).slice(0,3).map(function(x){return "「"+x[0]+"」→「"+x[1]+"」";}).join("、");
    lastTxt="# 前回の会話（"+p98Md(last.d)+"）\n"+(last.tp?"話題："+last.tp+"\n":"")+(mx?"まちがえた文："+mx+"\n":"")+(last.nx?"次回の課題："+last.nx+"\n":"")+"→ 今日はちがう場面で話しながら、上のまちがいと課題も、もう一度練習させてください。\n\n";}
  var gr=m.ch.map(function(g){try{return p85ChName(g);}catch(_){return "";}}).filter(Boolean);
  var weak=m.miss.concat(m.talkW).filter(function(id,i,a){return a.indexOf(id)===i;});
  var t="あなたは"+L+"の会話練習の相手です。わたしは日本語を話す"+L+"の学習者で、レベルは"+lvTxt+"くらいです。これから約"+len+"分、"+L+"で会話の練習をします。音声の会話モードで話すこともあります。\n\n"+
    "# 今日の材料（"+(m.fresh?"最近の言葉":m.lab+"の勉強から")+"）\n"+
    (m.words.length?"- 練習した言葉："+p98W(m.words,12)+"\n":"")+
    (weak.length?"- 苦手な言葉（会話の中で、それぞれ2回以上使ってください）："+p98W(weak,8)+"\n":"")+
    (gr.length?"- いま学んでいる文法："+gr.join("、")+"\n":"")+"\n"+
    lastTxt+
    "# 場面\n"+scene+"。あなたは"+L+"を話す相手の役、わたしは日本から来た学習者の役です。\n\n"+
    "# 進め方\n"+
    "1. 話すのは短い"+L+"1〜2文ずつ。"+(lv==="A1"?"1文は8語くらいまで。ゆっくり、やさしい言葉で。":(lv==="A2"?"1文は12語くらいまで。":"ふつうの速さで。"))+"\n"+
    "2. "+(lv==="A1"?L+"のあとに、日本語訳を短くつけてください（音声のときは訳も声で）。":"日本語訳は、わたしが「訳して」と言ったときだけつけてください。")+"\n"+
    "3. 質問は一度に1つだけ。わたしが日本語で答えたり、言葉に詰まったりしたら、言える"+L+"の文を1つ示して、まねして言わせてください。\n"+
    "4. まちがいは会話の流れを止めずに、正しい文を言い直して見せ、理由は日本語で1文だけ（"+(ru?"性・格・動詞の形など":"語尾・格・母音の調和など")+"）。\n"+
    "5. 上の言葉をなるべく使い、わたしにも使わせてください。知らなそうな言葉には訳をつけてください。\n"+
    "6. 約"+len+"分（"+turns+"往復くらい）たったら、またはわたしが「終わり」「レポート」と言ったら、会話をやめて、下のレポートを出してください。\n\n"+
    "# 最後のレポート（アプリに読み込むので、この形のまま）\n"+
    "レポートは声で読み上げず、文字で、コードブロックの中に書いてください。\n"+
    "```\n[会話レポート]\n時間: 〇分\n話題: \n練習した言葉: \nつまった言葉: \nまちがい:\n- 誤: 〇〇 / 正: 〇〇 / 理由: 〇〇\nよくできたこと: \n次回の課題: \n[ここまで]\n```\n"+
    "- 時間：最初のあいさつから終わりまでの、おおよその分。わからなければ「不明」。\n"+
    "- 言葉は"+L+"の辞書の形で、「、」で区切る（"+(ru?"名詞は主格の単数、動詞は不定形":"このアプリの単語帳の形")+"）。つまった言葉＝思い出せなかった・まちがえた言葉。\n"+
    "- まちがいは5つまで。なければ「なし」。理由は日本語で短く。\n"+
    "- 話題・よくできたこと・次回の課題は、日本語で1行ずつ。\n\n"+
    "準備ができたら、"+L+"で最初のひとことを話しかけてください。";
  return {t:t,m:m,scene:scene,lv:lv};
}

/* ---- レポートの読み取り（形が少し崩れていても読む） ---- */
var P98_LAB=[["min",/^(時間|会話の?時間|話した時間|分数|minutes?|time|duration)$/i],["tp",/^(話題|テーマ|場面|topics?|theme)$/i],["u",/^(練習した言葉|使った言葉|練習した単語|使った単語|言葉|words?( practi[cs]ed)?|vocabulary)$/i],
  ["w",/^(つまった言葉|詰まった言葉|苦手な言葉|まちがえた言葉|間違えた言葉|思い出せなかった言葉|weak words?|difficult words?)$/i],["mx",/^(まちがい|間違い|誤り|ミス|訂正|mistakes?|errors?|corrections?)$/i],
  ["ok",/^(よくできたこと|できたこと|良かった点|よかった点|good|strengths?)$/i],["nx",/^(次回の課題|次回|次の課題|課題|next( time)?|next steps?)$/i]];
function p98Cut(s,n){s=String(s==null?"":s).replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim();return s.length>n?s.slice(0,n)+"…":s;}
function p98Words(v){
  var out=[],seen={};String(v||"").replace(/[（(][^）)]*[）)]/g," ").split(/[、,，;；\/／・\n]+/).forEach(function(x){
    var c=(x.match(/[A-Za-zА-Яа-яЁёҢңӨөҮүӘә́][A-Za-zА-Яа-яЁёҢңӨөҮүӘә́\s-]*/)||[""])[0].trim();
    if(!c||!/[А-Яа-яЁёҢңӨөҮү]/.test(c)||c.length>40)return;var n=p98Norm(c);if(!n||seen[n])return;seen[n]=1;out.push(c.replace(/́/g,""));});
  return out.slice(0,30);
}
function p98Mistake(line){
  var s=String(line).replace(/^\s*(?:[-*・•]|\d+[.)．、])\s*/,"").trim();if(!s||/^なし|^特になし|^none/i.test(s))return null;
  var a="",b="",why="",m;
  if((m=/誤(?:り)?\s*[:：]\s*(.+?)\s*[\/／|｜]\s*正(?:しい)?\s*[:：]\s*(.+?)(?:\s*[\/／|｜]\s*理由\s*[:：]\s*(.+))?$/.exec(s))){a=m[1];b=m[2];why=m[3]||"";}
  else if((m=/^(.+?)\s*(?:→|->|⇒|=>)\s*(.+?)(?:\s*[（(]([^）)]+)[）)])?\s*$/.exec(s))){a=m[1];b=m[2];why=m[3]||"";
    var w2=/^(.+?)\s*[\/／|｜]\s*理由\s*[:：]\s*(.+)$/.exec(b);if(w2){b=w2[1];why=w2[2];}}
  else return null;
  a=p98Cut(a.replace(/^["「『«]|["」』»]$/g,""),120);b=p98Cut(b.replace(/^["「『«]|["」』»]$/g,""),120);why=p98Cut(why,120);
  return (a&&b)?[a,b,why]:null;
}
function p98Parse(raw){
  var txt=String(raw||"").slice(0,12000).replace(/\r/g,"");
  var i=txt.search(/\[\s*会話レポート\s*\]|【\s*会話レポート\s*】|会話レポート/);if(i>=0)txt=txt.slice(i);
  var j=txt.search(/\[\s*ここまで\s*\]|【\s*ここまで\s*】/);if(j>=0)txt=txt.slice(0,j);
  var o={min:null,minRaw:"",tp:"",u:[],w:[],mx:[],ok:"",nx:""},cur="",hits=0;
  txt.split("\n").forEach(function(line){
    var l=line.replace(/```\w*/g,"").replace(/\*\*|__/g,"").replace(/^#+\s*/,"").trim();if(!l||/会話レポート/.test(l))return;
    var m=/^(?:[-*・•]\s*)?([^:：]{1,16}?)\s*[:：]\s*(.*)$/.exec(l),key="";
    if(m){var lab=m[1].trim();P98_LAB.forEach(function(p){if(!key&&p[1].test(lab))key=p[0];});}
    if(key){hits++;cur=key;var v=m[2].trim();
      if(key==="min"){o.minRaw=v;var n=/(\d+(?:[.,]\d+)?)/.exec(v.replace(/[０-９]/g,function(c){return String.fromCharCode(c.charCodeAt(0)-65248);}));if(n){var x=parseFloat(n[1].replace(",","."));if(/時間|hour/i.test(v)&&!/分|min/i.test(v))x*=60;o.min=Math.round(x);}}
      else if(key==="tp")o.tp=p98Cut(v,80);else if(key==="ok")o.ok=p98Cut(v,160);else if(key==="nx")o.nx=p98Cut(v,160);
      else if(key==="u"||key==="w")o[key]=o[key].concat(p98Words(v));
      else if(key==="mx"&&v){var mk=p98Mistake(v);if(mk)o.mx.push(mk);}
      return;}
    /* 見出しのない続きの行 */
    if(cur==="mx"){var mk2=p98Mistake(l);if(mk2)o.mx.push(mk2);}
    else if(cur==="u"||cur==="w")o[cur]=o[cur].concat(p98Words(l));
    else if(cur==="ok"||cur==="nx"||cur==="tp"){var lim=cur==="tp"?80:160;o[cur]=p98Cut(o[cur]+" "+l.replace(/^[-*・•]\s*/,""),lim);}
  });
  o.mx=o.mx.slice(0,8);
  var dd=function(a){var s={};return a.filter(function(x){var n=p98Norm(x);if(s[n])return false;s[n]=1;return true;});};o.u=dd(o.u);o.w=dd(o.w);
  o.hits=hits;o.hs=p50Hash?String(p50Hash(txt.replace(/\s+/g,""))):"";
  /* 言葉を単語帳に合わせる */
  var map=function(a){var ids=[],rest=[];a.forEach(function(x){var id=p98Id(x);if(id&&ids.indexOf(id)<0)ids.push(id);else if(!id)rest.push(p98Cut(x,40));});return [ids,rest];};
  var U=map(o.u),W=map(o.w);o.uI=U[0];o.uR=U[1].slice(0,15);o.wI=W[0];o.wR=W[1].slice(0,15);
  /* 練習した言葉に「つまった言葉」が混ざっていたら、つまった方だけに */
  o.uI=o.uI.filter(function(id){return o.wI.indexOf(id)<0;});
  return o;
}
/* 記録する分の案：レポートの分と、文をコピーしてからの時間を比べる（大きすぎる数は上限まで） */
function p98Suggest(res){
  var cp=p98St().cp,el=null,note=[];
  if(cp&&cp.at){var e=Math.round((Date.now()-cp.at)/60000);if(e>=1&&e<=180)el=e;}
  var r=res.min,v;
  if(r!=null&&r>0){v=r;note.push("レポートでは "+r+"分");if(el!=null&&r>el+5){v=Math.max(1,el);note.push("文をコピーしてから "+el+"分しかたっていないので、"+v+"分にしました");}}
  else{v=el!=null&&el<=P98_MAXMIN?el:(cp&&cp.len)||15;note.push(res.minRaw?"レポートの時間が読めませんでした（「"+p98Cut(res.minRaw,20)+"」）":"レポートに時間がありませんでした");note.push(el!=null?"文をコピーしてから "+el+"分":"予定の長さ");}
  if(v>P98_MAXMIN){v=P98_MAXMIN;note.push("1回は"+P98_MAXMIN+"分までにしています");}
  return {v:Math.max(1,Math.round(v)),note:note.join("。")};
}

/* ---- 画面 ---- */
function p98Chips(ids,rest,cls){
  var h=ids.map(function(id){var w=WMAP[id];return '<span class="p98-chip '+(cls||"")+'"><b>'+esc(w.word)+'</b>'+esc(String(w.meaning||"").split(/[、,;／]/)[0])+'</span>';}).join("");
  h+=(rest||[]).map(function(x){return '<span class="p98-chip out" title="単語帳にない言葉"><b>'+esc(x)+'</b>単語帳になし</span>';}).join("");
  return h||'<span class="p98-none">なし</span>';
}
function p98Tabs(){
  var n=p98Recs().length;
  return '<div class="p98-tabs" role="tablist">'+[["make","① 会話の文"],["paste","② レポート"],["hist","記録"+(n?" "+n:"")]].map(function(x){return '<button type="button" role="tab" aria-selected="'+(P98.v===x[0]||(P98.v==="check"&&x[0]==="paste"))+'" class="'+((P98.v===x[0]||(P98.v==="check"&&x[0]==="paste"))?"on":"")+'" data-act="p98tab" data-val="'+x[0]+'">'+x[1]+'</button>';}).join("")+'</div>';
}
function p98MakeHtml(){
  if(!P98.rg)P98.rg=p98DefRange();
  var hasPrev=!!p98PrevDay(),T=p98Prompt(P98.rg,P98.len),m=T.m;
  var seg=function(act,cur,opts){return '<div class="p98-seg">'+opts.map(function(o){return '<button type="button" class="'+(String(cur)===String(o[0])?"on":"")+'" data-act="'+act+'" data-val="'+o[0]+'"'+(o[2]?' disabled':'')+'>'+o[1]+'</button>';}).join("")+'</div>';};
  var h='<ol class="p98-steps"><li><b>文をコピー</b>して ChatGPT などに貼る</li><li>約'+P98.len+'分、話す（音声モードでも）</li><li>最後に出る<b>会話レポート</b>を、②に貼る</li></ol>';
  h+='<div class="p98-k">何の勉強から作るか</div>'+seg("p98rg",P98.rg,[["prev","前回の学習日",!hasPrev],["today","今日"],["week","この7日"]]);
  h+='<div class="p98-k">会話の長さ</div>'+seg("p98len",P98.len,[[10,"10分"],[15,"15分"],[20,"20分"]]);
  h+='<button type="button" class="p47-btn primary p98-wide" data-act="p98copy">会話の文をコピーする</button>';
  var weak=m.miss.concat(m.talkW).filter(function(id,i,a){return a.indexOf(id)===i;});
  h+='<div class="p98-box"><div class="p98-row"><span>場面</span><b>'+esc(T.scene)+'</b></div>'+
    '<div class="p98-row"><span>材料</span><b>'+esc(m.fresh?"記録が少ないので、最近の言葉":m.lab+" ・ "+m.n+"問")+'</b></div>'+
    (weak.length?'<div class="p98-row"><span>苦手</span><div class="p98-chips">'+p98Chips(weak.slice(0,8),[],"weak")+'</div></div>':'')+
    (m.last?'<div class="p98-row"><span>前回</span><b>'+esc(p98Md(m.last.d)+" "+(m.last.tp||"")+(m.last.nx?" → 課題："+m.last.nx:""))+'</b></div>':'')+'</div>';
  h+='<div class="p98-k">コピーされる文</div><textarea class="p90-ta" id="p98ta" readonly rows="9" aria-label="会話練習の文">'+esc(T.t)+'</textarea>'+
    '<p class="p98-note">名前などの個人の情報は入りません。アプリからChatGPTには何も送りません（貼りつけるのはあなたです）。'+(P47_LANG==="ky"?'キルギス語は、外のAIでは正確さが落ちることがあります。':'')+'</p>';
  return h;
}
function p98PasteHtml(){
  var h='<p class="p98-note" style="margin-top:0">会話の最後に ChatGPT が出した「[会話レポート]」から「[ここまで]」までをコピーして、下に貼ります。レポートが出ていなければ、ChatGPT に「レポート」と送ってください。</p>'+
    '<textarea class="p90-ta p98-in" id="p98in" rows="9" maxlength="12000" placeholder="[会話レポート]&#10;時間: 15分&#10;話題: …&#10;…&#10;[ここまで]" aria-label="会話レポートを貼る">'+esc(P98.txt)+'</textarea>'+
    (P98.err?'<p class="p98-err" role="alert">'+esc(P98.err)+'</p>':'')+
    '<div class="p98-btns"><button type="button" class="p47-btn" data-act="p98clip">貼りつける</button><button type="button" class="p47-btn primary" data-act="p98read">読み取る</button></div>';
  return h;
}
function p98CheckHtml(){
  var r=P98.res;if(!r)return p98PasteHtml();
  var sg=p98Suggest(r);if(P98.min==null)P98.min=sg.v;
  var h='<p class="p98-note" style="margin-top:0">読み取った内容です。まちがいがないか見てから、記録してください。</p>';
  h+='<div class="p98-box"><div class="p98-row"><span>時間</span><div class="p98-minw"><input type="number" id="p98min" inputmode="numeric" min="1" max="'+P98_MAXMIN+'" value="'+esc(P98.min)+'" aria-label="会話した分"> 分</div></div>'+
    '<p class="p98-sub">'+esc(sg.note)+'。直せます。</p>'+
    '<div class="p98-row"><span>日付</span><div class="p98-seg sm">'+[[0,"今日"],[1,"昨日"]].map(function(o){return '<button type="button" class="'+(P98.day===o[0]?"on":"")+'" data-act="p98day" data-val="'+o[0]+'">'+o[1]+'（'+p98Md(p98DayKey(o[0]))+'）</button>';}).join("")+'</div></div>'+
    '<div class="p98-row"><span>話題</span><b>'+esc(r.tp||"（なし）")+'</b></div>'+
    '<div class="p98-row"><span>練習</span><div class="p98-chips">'+p98Chips(r.uI.slice(0,20),r.uR)+'</div></div>'+
    '<div class="p98-row"><span>つまった</span><div class="p98-chips">'+p98Chips(r.wI,r.wR,"weak")+'</div></div>'+
    '<div class="p98-row"><span>まちがい</span><div>'+(r.mx.length?'<ul class="p98-mx">'+r.mx.map(function(x){return '<li><s>'+esc(x[0])+'</s><b>'+esc(x[1])+'</b>'+(x[2]?'<small>'+esc(x[2])+'</small>':'')+'</li>';}).join("")+'</ul>':'<span class="p98-none">なし</span>')+'</div></div>'+
    (r.ok?'<div class="p98-row"><span>できた</span><b class="p98-n">'+esc(r.ok)+'</b></div>':'')+
    (r.nx?'<div class="p98-row"><span>次回</span><b class="p98-n">'+esc(r.nx)+'</b></div>':'')+'</div>';
  h+='<p class="p98-sub">記録すると：時間が今日の勉強時間に入ります。つまった言葉は、明日からの「今日やること」・昨日の復習リスニング・次の会話の文で優先します。<b>定着率や現在地の%は変わりません</b>（アプリの問題で正解したときだけ上がります）。</p>';
  h+='<div class="p98-btns"><button type="button" class="p47-btn" data-act="p98tab" data-val="paste">貼りなおす</button><button type="button" class="p47-btn primary" data-act="p98save">この内容で記録</button></div>';
  return h;
}
function p98HistHtml(){
  var R=p98Recs(),h='';
  if(P98.saved)h+='<p class="p98-ok" role="status">'+esc(P98.saved)+'</p>';
  if(!R.length)return h+'<p class="p98-none" style="display:block;padding:18px 4px">まだ記録はありません。「① 会話の文」から始めて、終わったらレポートを「②」に貼ると、ここにたまります。</p>';
  var w7=0;for(var i=0;i<7;i++)w7+=p98DaySec(p98DayKey(i));
  h+='<p class="p98-note" style="margin-top:0">この7日の会話 <b>'+Math.round(w7/60)+'分</b> ・ 全部で '+R.length+'回 '+Math.round(p98AllSec()/60)+'分</p>';
  h+=R.slice(0,30).map(function(r){
    var ww=(r.w||[]).filter(function(id){return WMAP[id];});
    return '<details class="p98-rec"><summary><span class="p98-rd">'+esc(p98Md(r.d))+'</span><span class="p98-rt">'+esc(r.tp||"会話")+'</span><b>'+esc(r.min)+'分</b></summary>'+
      '<div class="p98-recb"><div class="p98-row"><span>つまった</span><div class="p98-chips">'+p98Chips(ww,r.ww||[],"weak")+'</div></div>'+
      ((r.mx||[]).length?'<ul class="p98-mx">'+r.mx.map(function(x){return '<li><s>'+esc(x[0])+'</s><b>'+esc(x[1])+'</b>'+(x[2]?'<small>'+esc(x[2])+'</small>':'')+'</li>';}).join("")+'</ul>':'')+
      (r.nx?'<p class="p98-sub">次回の課題：'+esc(r.nx)+'</p>':'')+
      '<button type="button" class="p98-del" data-act="p98del" data-val="'+esc(r.id)+'">'+(P98.del===r.id?'もう一度押すと消します':'この記録を消す')+'</button></div></details>';}).join("");
  return h;
}
function p98Body(){return p98Tabs()+'<div class="p98-pane">'+(P98.v==="paste"?p98PasteHtml():P98.v==="check"?p98CheckHtml():P98.v==="hist"?p98HistHtml():p98MakeHtml())+'</div>';}
function p98Render(top){
  var pb=document.querySelector("#p85sheet .p81-pb");
  if(!pb||!document.querySelector('#p85sheet [data-p98]')){p85Sheet("AIと会話練習",'<div data-p98="1">'+p98Body()+'</div>');}
  else{var keep=top?0:pb.scrollTop;pb.firstChild.innerHTML=p98Body();pb.scrollTop=keep;}
}
function p98Open(v){P98.v=v||"make";P98.err="";P98.saved="";P98.del="";P85.lecOpen=null;p98Render(true);}
async function p98Copy(){
  var ta=document.getElementById("p98ta");if(!ta)return;var ok=false;
  try{if(navigator.clipboard&&navigator.clipboard.writeText){await navigator.clipboard.writeText(ta.value);ok=true;}}catch(_){}
  if(!ok){try{ta.removeAttribute("readonly");ta.focus();ta.select();ta.setSelectionRange(0,ta.value.length);ok=document.execCommand("copy");ta.setAttribute("readonly","");}catch(_){}}
  if(ok){p98St().cp={at:Date.now(),rg:P98.rg,len:P98.len};try{saveAll();}catch(_){}try{p85CTap("p98");}catch(_){}}
  toast(ok?"コピーしました。ChatGPT に貼りつけて送ってください":"コピーできませんでした。文を長押しして選んでコピーしてください");
}
async function p98Clip(){
  var t="";try{if(navigator.clipboard&&navigator.clipboard.readText)t=await navigator.clipboard.readText();}catch(_){}
  if(!t){toast("ここからは読めませんでした。入力欄を長押しして「ペースト」してください");var i=document.getElementById("p98in");if(i)i.focus();return;}
  P98.txt=String(t).slice(0,12000);P98.err="";p98Render();
}
function p98Read(){
  var i=document.getElementById("p98in");if(i)P98.txt=i.value;
  var t=String(P98.txt||"").trim();
  if(!t){P98.err="まだ何も貼られていません。ChatGPT の会話レポートをコピーして、上の欄に貼ってください。";p98Render();return;}
  var r=p98Parse(t);
  if(r.hits<2&&!r.mx.length){P98.err="会話レポートの形が見つかりませんでした。「[会話レポート]」で始まる部分を貼ってください。出ていなければ、ChatGPT に「レポート」と送ると出ます。";p98Render();return;}
  if(r.hs&&p98Recs().some(function(x){return x.hs===r.hs;})){P98.err="このレポートは、もう記録しています（記録のタブで見られます）。";p98Render();return;}
  P98.res=r;P98.min=null;P98.day=0;P98.err="";P98.v="check";p98Render(true);
}
function p98Save(){
  var r=P98.res;if(!r)return;var inp=document.getElementById("p98min"),v=Math.round(+(inp?inp.value:P98.min));
  if(!(v>=1)){toast("分を1以上の数で入れてください");if(inp)inp.focus();return;}
  if(v>P98_MAXMIN){v=P98_MAXMIN;toast("1回は"+P98_MAXMIN+"分までにしました");}
  var d=p98DayKey(P98.day),left=P98_DAYMAX-Math.round(p98DaySec(d)/60);if(left<=0){toast("この日の会話は"+P98_DAYMAX+"分までにしています");return;}v=Math.min(v,left);
  var S=p98St(),rec={id:"t"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),d:d,at:Date.now(),min:v,tp:r.tp,u:r.uI.slice(0,30),uw:r.uR,w:r.wI.slice(0,20),ww:r.wR,mx:r.mx,ok:r.ok,nx:r.nx,hs:r.hs};
  S.h.unshift(rec);S.h=S.h.slice(0,P98_MAXREC);delete S.cp;
  try{saveAll();}catch(_){}
  P98.res=null;P98.txt="";P98.min=null;P98.v="hist";P98.saved=p98Md(d)+"の会話 "+v+"分を記録しました。"+(rec.w.length?"つまった言葉 "+rec.w.length+"語を、明日からの復習で優先します。":"");
  p98Render(true);try{render();}catch(_){}
}
document.addEventListener("input",function(e){if(e.target&&e.target.id==="p98in")P98.txt=e.target.value;else if(e.target&&e.target.id==="p98min")P98.min=e.target.value;},true);
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;var a=el.getAttribute("data-act"),v=el.getAttribute("data-val");
  if(["p98open","p98tab","p98rg","p98len","p98copy","p98clip","p98read","p98save","p98day","p98del"].indexOf(a)<0)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(a==="p98open"){p98Open(v||"make");return;}
  if(a==="p98tab"){if(v==="paste"&&P98.v==="check"){P98.v="paste";}else P98.v=v;P98.err="";P98.saved="";P98.del="";p98Render(true);return;}
  if(a==="p98rg"){P98.rg=v;p98Render();return;}
  if(a==="p98len"){P98.len=+v||15;p98Render();return;}
  if(a==="p98day"){var mi=document.getElementById("p98min");if(mi)P98.min=mi.value;P98.day=+v||0;p98Render();return;}
  if(a==="p98copy"){p98Copy();return;}
  if(a==="p98clip"){p98Clip();return;}
  if(a==="p98read"){p98Read();return;}
  if(a==="p98save"){p98Save();return;}
  if(a==="p98del"){if(P98.del!==v){P98.del=v;p98Render();var b=document.querySelector('[data-act="p98del"][data-val="'+v+'"]');if(b){var dt=b.closest("details");if(dt)dt.open=true;}return;}
    var S=p98St();S.h=S.h.filter(function(x){return x.id!==v;});if(S.del.indexOf(v)<0)S.del.push(v);P98.del="";try{saveAll();}catch(_){}p98Render();try{render();}catch(_){}toast("記録を消しました");return;}
},true);
/* 前からある「外のAIで会話練習」（phase90）の入口は、こちらの画面を開く */
p90OpenTalk=function(){p98Open("make");};
/* 「このあと」シートの行の文言 */
if(typeof p87PlanHtml==="function"){var _p98Plan87=p87PlanHtml;p87PlanHtml=function(){var h=String(_p98Plan87.apply(this,arguments));
  var n=Math.round(p98DaySec(todayKey())/60);
  return h.replace("<b>外のAIで会話練習</b><small>ChatGPT などに貼る、今日のあなた用の文</small>","<b>AIと会話練習（ChatGPT など）</b><small>"+(n?"今日 "+n+"分 ・ ":"")+"会話の文を作る → 終わったらレポートを読み込む</small>");};}

/* ---- 今日やること ---- */
if(typeof p85Plan==="function"){
  var _p98Plan=p85Plan;
  p85Plan=function(){
    var it=_p98Plan.apply(this,arguments);if(!Array.isArray(it))return it;
    try{
      it=it.slice();var R=p98Recs(),c=null;try{c=p85Crs();}catch(_){}
      var pur=c&&c.pur,todayMin=Math.round(p98DaySec(todayKey())/60);
      /* ① 会話でつまった言葉（直近3日の会話から。アプリで2回正解した言葉は外れる） */
      var W=p98WeakIds(3).slice(0,12);
      if(W.length){
        var tk=todayKey(),ans={};try{p85Recent(1).forEach(function(e){if(todayKey(new Date(e[0]*1000))===tk&&e[6])e[6].forEach(function(id){ans[id]=1;});});}catch(_){}
        var dn=W.filter(function(id){return ans[id];}).length,per=20;try{per=p85SecPerQ();}catch(_){}
        var lastD=(R[0]||{}).d;
        var row={k:"talkw",act:"p98w",ids:W,title:"会話でつまった言葉",amt:W.length+"語 ・ 約"+Math.max(1,Math.round(W.length*per/60))+"分",sec:W.length*per,
          why:(lastD?p98Md(lastD)+"の":"")+"AIとの会話で、思い出せなかった・まちがえた言葉です。会話の記憶が新しいうちに解くと、次は口から出やすくなります。",done:dn>=Math.ceil(W.length*0.8)};
        /* よくまちがえる言葉の項目と重ならないように */
        it=it.map(function(x){if(x.k!=="weakw"||!x.ids)return x;var s={};W.forEach(function(id){s[id]=1;});var y={};Object.keys(x).forEach(function(k){y[k]=x[k];});y.ids=x.ids.filter(function(id){return !s[id];});return y.ids.length>=3?y:null;}).filter(Boolean);
        var at=-1;it.forEach(function(x,i){if(x.k==="rev"||x.k==="test"||x.k==="ylis")at=i;});it.splice(at+1,0,row);
      }
      /* ② AIと会話：一度でも記録がある人と、会話を目的にした100日コースの人だけ。コースの「AI会話」はこちらに置きかえる */
      var talk={k:"talk",act:"p98",title:"AIと会話（ChatGPT など）",amt:"約15分 ・ 話す",sec:900,
        why:"今日までの勉強から、会話の文を作ります。終わったら会話レポートを貼ると、時間と内容が記録され、次の日の復習に生かされます。",done:todayMin>=10};
      var ci=-1;it.forEach(function(x,i){if(x.act==="p55talk")ci=i;});
      if(ci>=0)it[ci]=talk;
      else if((R.length||pur==="talk")&&it.length<6&&!it.some(function(x){return x.act==="p98";}))it.push(talk);
    }catch(_){}
    return it;
  };
}
if(typeof p85Go==="function"){var _p98Go=p85Go;p85Go=function(v){v=String(v);
  if(v==="p98"){p98Open("make");return;}
  if(v==="p98w"){var it=p85Plan().filter(function(x){return x.act==="p98w";})[0],ids=(it&&it.ids)||p98WeakIds(3);if(!ids.length){toast("会話でつまった言葉は、もう復習できています");return;}
    ui.mixQueue=null;clearTransientUI();ui.bnav="wordbook";ui.view="word";ui.learnOpen=true;startSessionFromIds(ids.slice(0,15),"会話でつまった言葉");return;}
  return _p98Go.apply(this,arguments);};}

(function(){
  var css='.p98-tabs{display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin:0 0 12px;padding:3px;border:1px solid var(--line);border-radius:12px;background:var(--card)}'+
    '.p98-tabs button{min-height:40px;border:0;border-radius:9px;background:none;color:var(--muted);font:inherit;font-size:13px;font-weight:700;cursor:pointer;padding:0 4px}.p98-tabs button.on{background:var(--card2);color:var(--ink)}'+
    '.p98-steps{margin:0 0 12px;padding-left:20px;font-size:13px;line-height:1.75;color:var(--ink)}'+
    '.p98-k{font-size:12px;font-weight:700;color:var(--muted);margin:10px 0 5px}'+
    '.p98-seg{display:flex;gap:4px}.p98-seg button{flex:1;min-width:0;min-height:40px;padding:0 4px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:13px;font-weight:700;cursor:pointer}'+
    '.p98-seg button.on{border-color:var(--accent);color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}.p98-seg button:disabled{opacity:.4;cursor:default}.p98-seg.sm button{min-height:36px;font-size:12.5px}'+
    '.p98-box{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:6px 12px;margin:12px 0}'+
    '.p98-row{display:flex;gap:10px;align-items:flex-start;padding:7px 0;border-top:1px solid var(--line)}.p98-row:first-child{border-top:0}'+
    '.p98-row>span{flex:0 0 56px;font-size:12px;font-weight:700;color:var(--muted);padding-top:2px}.p98-row>b,.p98-row>div{flex:1;min-width:0;font-size:13.5px;line-height:1.6;overflow-wrap:anywhere}.p98-row .p98-seg{flex:1}'+
    '.p98-n{font-weight:500}.p98-chips{display:flex;flex-wrap:wrap;gap:5px}.p98-chip{display:inline-flex;gap:5px;align-items:baseline;font-size:12px;padding:3px 8px;border-radius:8px;background:var(--card2);color:var(--muted);max-width:100%;overflow-wrap:anywhere}.p98-chip b{font-size:13.5px;color:var(--ink)}'+
    '.p98-chip.weak{box-shadow:inset 0 0 0 1.5px var(--accent)}.p98-chip.out{background:none;border:1px dashed var(--line)}.p98-none{font-size:13px;color:var(--muted)}'+
    '.p98-mx{list-style:none;margin:0;padding:0}.p98-mx li{padding:4px 0;font-size:13.5px;line-height:1.55;overflow-wrap:anywhere}.p98-mx s{color:var(--muted);margin-right:6px}.p98-mx b{display:block}.p98-mx small{display:block;color:var(--muted);font-size:12px}'+
    '.p98-wide{width:100%;margin-top:10px;min-height:48px}.p98-btns{display:flex;gap:8px;margin-top:12px}.p98-btns .p47-btn{flex:1;min-height:48px}'+
    '.p98-note,.p98-sub{font-size:12.5px;line-height:1.7;color:var(--muted);margin:10px 0 0}.p98-sub{margin:2px 0 8px}.p98-sub b{color:var(--ink)}'+
    '.p98-err{font-size:13px;line-height:1.6;color:#C0392B;margin:8px 0 0;font-weight:700}[data-theme="dark"] .p98-err,.dark .p98-err{color:#FF8A80}'+
    '.p98-ok{font-size:13.5px;line-height:1.6;margin:0 0 10px;padding:10px 12px;border-radius:12px;background:var(--card2);color:var(--ink);font-weight:700}'+
    '.p98-minw{display:flex;align-items:center;gap:6px;font-size:14px}.p98-minw input{width:84px;min-height:40px;box-sizing:border-box;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;font-size:16px;font-weight:700;padding:0 10px}'+
    '.p98-in{font-size:16px}'+/* iPhone で入力欄を押したときに画面が拡大されないよう 16px */
    '.p98-rec{border:1px solid var(--line);border-radius:12px;background:var(--card);margin:0 0 8px}.p98-rec summary{display:flex;gap:8px;align-items:center;padding:11px 12px;cursor:pointer;list-style:none;min-height:24px}.p98-rec summary::-webkit-details-marker{display:none}'+
    '.p98-rd{font-size:12px;color:var(--muted);font-weight:700;flex:0 0 auto}.p98-rt{flex:1;min-width:0;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.p98-rec summary b{font-size:14px;font-variant-numeric:tabular-nums}'+
    '.p98-recb{padding:0 12px 10px}.p98-del{margin-top:6px;min-height:36px;border:0;background:none;color:var(--muted);font:inherit;font-size:12.5px;text-decoration:underline;cursor:pointer;padding:0}';
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
