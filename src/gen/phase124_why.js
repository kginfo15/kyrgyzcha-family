/* ===== Phase124：動詞などの問題も「ひとことで」で「なぜこの形か」「選んだ答えがちがう理由」を出す（ロシア語版だけ） =====
   2026-12-12 Yuta「一旦全て直しておいてもらえる？」（phase123 で格の解説を直したあと、残りの文法の解説も同じ形に）
   ・一歩レッスン・文法の練習の動詞の問題（現在形・過去形・不定形・命令形）：「ひとことで」を作り直す。
   ・章専用の練習問題（P82_Q：体・命令形・行く・比べる・つなぎ言葉・который など）：今まで「ひとことで」がなかったので足す。
     中身は phase86 の分析（window.P86_LAST）と、問題ごとの「この問題のポイント」から作る。
   ・ほかの選択肢に理由がなかった動詞（完了体と不完了体、時・主語のちがい）に理由を足す（window.p123OptWhy、phase86 から呼ぶ）。
   保存するデータは増やさない（表示だけの変更）。文章はすべてこのアプリのために書いたオリジナル。 */
(function(){
var RU=typeof P47_LANG==="undefined"||P47_LANG!=="ky";
if(!RU||typeof p83Sum!=="function")return;
var N=function(s){return String(s||"").replace(/́/g,"").toLowerCase().replace(/ё/g,"е");};
var E=function(s){return typeof esc==="function"?esc(s):String(s);};
var SJ={"я":"я（私）","ты":"ты（きみ）","он":"он（彼）","она":"она（彼女）","оно":"оно（それ）","мы":"мы（私たち）","вы":"вы（あなた）","они":"они（彼ら）"};
var PJ={"я":"я（私）","ты":"ты（きみ）","он・она":"он・она（彼・彼女）","мы":"мы（私たち）","вы":"вы（あなた・あなたたち）","они":"они（彼ら）"};
function info(t){try{return window.trkiInfo?trkiInfo(t):null;}catch(_){return null;}}
/* 動詞の形の種類 */
function cat(l,o){l=String(l||"");if(/命令/.test(l)&&!/вы の形/.test(l))return "imp";if(/過去/.test(l))return "past";if(/不定形|辞書の形/.test(l))return "inf";
  var m=/^(я|ты|он・она|мы|вы|они) の形/.exec(l);if(m)return "pres:"+m[1];if(/вы の形または/.test(l))return "pres:вы";return "";}
function asp(base){var r=null;try{r=p72Look(String(base||"").replace(/́/g,""));}catch(_){}var mm=r&&r.mean||"";return /一回・完了/.test(mm)?"perf":/継続・反復/.test(mm)?"imp":"";}
function catName(c,perf){if(c==="past")return "過去（〜した）の形";if(c==="inf")return "辞書の形（不定形）";if(c==="imp")return "頼む形（命令形：〜して）";
  if(/^pres:/.test(c))return PJ[c.slice(5)]+"が主語の"+(perf?"これから（未来）":"今・いつも（現在）")+"の形";return "";}
function subjOf(s){var i=s.indexOf("＿"),cl=N(s).split(/[.!?;,—]/),pos=0,t=null;for(var q=0;q<cl.length;q++){if(i>=pos&&i<=pos+cl[q].length){t=cl[q];break;}pos+=cl[q].length+1;}
  var w=(t||N(s)).match(/[а-я]+/g)||[];for(var k=0;k<w.length;k++)if(SJ[w[k]]&&!/^(с|со|у|к|о|для|без|от)$/.test(w[k-1]||""))return w[k];return null;}

/* ---------- 1) ほかの選択肢（動詞）の理由 ---------- */
window.p123OptWhy=function(it,A,I,l,o){
  if(!A||!I||A.pos!=="verb"||I.pos!=="verb")return "";
  var ca=cat(A.lab||(N(it.a)===N(A.base)?"辞書の形":""),it.a),co=cat(l,o),aa=asp(A.base),ao=asp(I.base),sameV=N(A.base)===N(I.base);
  /* 接頭辞だけちがうペア（звони́ть／позвони́ть）は、接頭辞のある方を完了体とみなす */
  var PF=/^(прийти|уйти|выйти|войти|пойти|приехать|уехать|выехать|купить|сказать|взять|дать|встать|начать|понять|сесть|лечь|помочь|забыть)$/,IP=/^(приходить|уходить|выходить|входить|приезжать|уезжать|выезжать|покупать|говорить|брать|давать|вставать|начинать|понимать|садиться|ложиться|помогать|забывать)$/;
  [[A,"a"],[I,"o"]].forEach(function(z){var b=N(z[0].base);var v=PF.test(b)?"perf":IP.test(b)?"imp":"";if(v){if(z[1]==="a")aa=aa||v;else ao=ao||v;}});
  var nA=N(A.base),nI=N(I.base);if(!aa&&ao==="imp"&&nA.length>nI.length&&nA.slice(-nI.length)===nI)aa="perf";if(!ao&&aa==="imp"&&nI.length>nA.length&&nI.slice(-nA.length)===nA)ao="perf";
  /* 同じ形の種類で、完了体と不完了体がちがう */
  if(ca&&ca===co&&aa&&ao&&aa!==ao)return aa==="perf"?"これは不完了体（続いている・くり返し）の形です。この文は1回で終わること・その結果を言うので、完了体が必要です":"これは完了体（1回で終わる・結果）の形です。この文は、続いていたこと・くり返し・習慣、または「何をしていた？」のように結果ではなく行為そのものを言うので、不完了体が必要です";
  if(co==="imp"&&ca==="pres:вы"&&/те$/.test(N(o)))return "";
  if(ca&&co&&ca!==co){
    var pa=/^pres:/.test(ca)&&aa==="perf",po=/^pres:/.test(co)&&ao==="perf";
    if(/^pres:/.test(ca)&&/^pres:/.test(co)){var sj=subjOf(it.s);return "これは"+PJ[co.slice(5)]+"が主語のときの形です。"+(sj?"この文の主語は "+SJ[sj]+" なので合いません":"この文の主語とは合いません");}
    return "これは"+catName(co,po)+"です。この文に必要なのは"+catName(ca,pa)+"なので合いません";}
  if(!sameV&&ca===co&&!aa!==!ao&&!(aa&&ao)){var m1=String((p72Look(I.base)||{}).mean||"").split(/[、,;／]/)[0];if(m1)return "意味は「"+m1+"」で、この文の意味（日本語訳）に合いません";}
  return "";
};

/* ---------- 2) 「ひとことで」：phase86 の分析から作る ---------- */
var TIP={past:"過去形は、主語の性・数で語尾が決まります：男性 -л、女性 -ла、中性 -ло、2人以上・вы -ли。я・ты は、話す人・相手が男性か女性かで決めます。",
  pres:"まず主語（я・ты・он／она・мы・вы・они）を探して、その主語の語尾を選びます：я -ю／-у、ты -ешь／-ишь、он・она -ет／-ит、мы -ем／-им、вы -ете／-ите、они -ют／-ят／-ут／-ат。",
  inf:"хочу́（したい）・могу́（できる）・на́до（必要）・люблю́（好き）・начина́ю（始める）・бу́ду（〜する〔未来〕）などのあとの動詞は、辞書の形（-ть）のままです。",
  imp:"「〜して」と頼む形：ты（親しい1人）には -и／-й／-ь、вы（目上の人・2人以上）にはそのうしろに -те をつけます（скажи́ → скажи́те）。",
  asp:"同じ意味の動詞が2つあるとき：続いていた・くり返し・習慣 → 不完了体、1回で終わった・結果・これから1回 → 完了体。",
  fut:"完了体の動詞（прийти́・сде́лать・купи́ть など）に я・ты・он… の語尾をつけると、「今」ではなく「これから〜する（未来）」の意味になります。不完了体の未来は бу́ду・бу́дешь…＋辞書の形（бу́ду чита́ть）です。",
  pos:"置き方で動詞が変わります：立てて置く物（びん・カップ・家具）→ стоя́ть、寝かせて置く物（本・鍵・電話）→ лежа́ть、掛ける物（絵・服）→ висе́ть。「置く」動作なら поста́вить／положи́ть／пове́сить。座っている → сиде́ть、座る動作 → сади́ться／сесть。",
  mot:"「行く」は4つ：今そちらへ1回向かう → идти́（歩き）／е́хать（乗り物）、行って帰る・くり返し通う → ходи́ть／е́здить。"};
function tipFor(L){var A=L.A,c=cat(A.lab||(N(L.it.a)===N(A.base)?"辞書の形":""),L.it.a),t=[],opts=L.it.w.concat([L.it.a]);
  var mot=opts.every(function(o){return /^(ид|ход|хож|шел|шла|шли|ех|ед|езд|езж|пош|пойд)/.test(N(o));});
  if(mot)t.push(TIP.mot);
  var as=opts.map(function(o){var I=info(o);return I&&I.pos==="verb"?asp(I.base):"";});if(!mot&&as.indexOf("perf")>=0&&as.indexOf("imp")>=0)t.push(TIP.asp);
  var pos=opts.every(function(o){return /^(сто|леж|вис|постав|полож|повес|сад|сид|ся[дь]|сел|сесть|ляг|лож)/.test(N(o));});
  if(pos)t.push(TIP.pos);
  if(L.diff)return t;
  if(/^pres:/.test(c)){if(asp(A.base)==="perf")t.push(TIP.fut);t.push(TIP.pres);}else if(TIP[c])t.push(TIP[c]);
  return t;}
/* 選択肢がすべて同じ形の別の動詞（стои́т／лежи́т／виси́т）か */
function diffVerbs(it,A){var ca=cat(A.lab||(N(it.a)===N(A.base)?"辞書の形":""),it.a);if(!ca)return false;
  return (it.w||[]).every(function(o){var I=info(o);return I&&I.pos==="verb"&&N(I.base)!==N(A.base)&&cat(I.lab||"",o)===ca;});}
/* 辞書の意味のずれ（стои́т は стоя́ть＝立っている。сто́ит＝値段だ と同じつづり） */
var HOMO=[[/стои́т|стоя́т/,/〜する価値がある/g,"立っている（立てて置いてある）"],[/[Сс]ади́/,/「乗る」/g,"「座る（腰をおろす）」"]];
function fixHomo(h,it){it=it||{};var all=String(it.a||"")+" "+(it.w||[]).join(" "),sn=N(it.s);
  HOMO.forEach(function(x){if(!x[0].test(all))return;if(/乗る/.test(String(x[1]))&&/(в|на) (автобус|такси|поезд|машин|метро|самол|трамв|троллейб)/.test(sn))return;h=h.replace(x[1],x[2]);});
  /* У меня́ есть（ある）の есть は「食べる」ではない */
  if(/(^|[^а-я])есть([^а-я]|$)/.test(N(all))&&/(^|[^а-я])у [а-я]+/.test(sn))h=h.replace(/есть<\/b>＝「食べる」（辞書の形）/g,"есть</b>＝「ある」").replace(/есть＝「食べる」（辞書の形）/g,"есть＝「ある」").replace(/есть(<\/b>)?＝「ある」（不定形。/g,"есть$1＝「ある」（今の形。");
  return h.replace(/過去・過去形/g,"過去形").replace(/命令形・命令形/g,"命令形");}
if(window.trkiWhy){var _tw=window.trkiWhy;window.trkiWhy=function(o){var h=_tw.apply(this,arguments);try{h=fixHomo(h,o);}catch(_){}return h;};}
var TIMEA=/^(летом|зимой|весной|осенью|утром|днем|вечером|ночью)$/;
/* 選んだ答えがちがう理由（格の説明で理由が出なかったときの予備） */
function pickWhy(it,picked,L){
  var a=N(it.a),p=N(picked),t="";
  var lkf=function(w){var r=null;try{r=p72Look(String(w).replace(/́/g,""));}catch(_){}return r||{};};
  if(p==="н"+a)return "<b>"+E(picked)+"</b> のように頭に н がつくのは、前置詞（к・у・с・о など）のすぐあとだけです。この文では空欄の前に前置詞がないので、н のない <b>"+E(it.a)+"</b> にします。";
  if(a==="н"+p)return "<b>"+E(picked)+"</b> も同じ格の形ですが、он・она・они の形は、前置詞のすぐあとでは頭に н がつきます（к нему́・у неё・с ни́ми）。だから <b>"+E(it.a)+"</b> です。";
  if(/\s/.test(String(picked).trim())&&TIMEA.test(a))return "<b>"+E(picked)+"</b> は前置詞 "+E(String(picked).trim().split(/\s+/)[0])+" をつけた形です。季節・時間帯は前置詞をつけずに、造格の1語だけで「〜に（いつ）」を表します。";
  /* в су́мке（前置格＝ある場所）と в су́мку（対格＝行き先） */
  var aw=String(it.a).trim().split(/\s+/),pw=String(picked).trim().split(/\s+/);
  if(!t&&aw.length===2&&pw.length===2&&/^(в|на)$/.test(N(aw[0]))&&N(aw[0])===N(pw[0])){var Ia=info(aw[1]),Ip=info(pw[1]);
    if(Ia&&Ip&&(Ia.cs||[]).indexOf("acc")>=0&&(Ip.cs||[]).indexOf("pre")>=0)t="<b>"+E(picked)+"</b> は "+E(pw[0])+"＋前置格で「〜の中に（ある・いる）」という場所の形です。この文は物が動く（置く・入れる・行く）ので、「〜へ」を表す "+E(aw[0])+"＋対格 <b>"+E(it.a)+"</b> にします。";
    else if(Ia&&Ip&&(Ia.cs||[]).indexOf("pre")>=0&&(Ip.cs||[]).indexOf("acc")>=0)t="<b>"+E(picked)+"</b> は "+E(pw[0])+"＋対格で「〜へ」という行き先の形です。この文は動きがなく「どこに（ある）」なので、"+E(aw[0])+"＋前置格 <b>"+E(it.a)+"</b> にします。";}
  /* -ся のある・なしで意味が変わる動詞 */
  if(!t&&(a===p+"ся"||a===p+"сь")){var m1=String(lkf(picked).mean||"").split(/[／\/、]/)[0],m2=String(lkf(it.a).mean||"").split(/[／\/、]/)[0];
    t="<b>"+E(picked)+"</b>"+(m1?"（「"+E(m1)+"」）":"")+" は -ся のない形です。-ся のない動詞は「（だれかが）何かを〜する」で、うしろに「〜を」が来ます。この文には「〜を」がなく、主語自身が〜する（または物事がひとりでに〜する）ので、-ся のついた <b>"+E(it.a)+"</b>"+(m2?"（「"+E(m2)+"」）":"")+" にします。";}
  var Ix=!/\s/.test(String(picked).trim())&&info(picked),fake=!Ix||L&&L.A&&N(Ix.base)===N(L.A.base)&&!Ix.lab&&!lkf(picked).form&&p!==N(Ix.base);
  /* ты と вы の頼む形（-те のある・なし） */
  if(!t&&(a===p+"те"||a.replace(/тесь$/,"ся")===p))t="<b>"+E(picked)+"</b> は ты（家族・友だちなど親しい1人）に言う頼む形です。この文は вы（目上の人・知らない人・2人以上）に言っているので、-те をつけた <b>"+E(it.a)+"</b> にします。";
  if(!t&&(p===a+"те"||p.replace(/тесь$/,"ся")===a))t="<b>"+E(picked)+"</b> は вы（目上の人・知らない人・2人以上）に言う頼む形です。この文は ты（親しい1人）に言っているので、-те のない <b>"+E(it.a)+"</b> にします。";
  /* 短い形・сам：主語の性・数で語尾が決まる */
  var gEnd=function(w){w=N(w);return /(а|ая)$/.test(w)?"女性":/(о|ое)$/.test(w)?"中性":/(ы|и|ые|ие)$/.test(w)?"2人以上（複数）":"男性";};
  if(!t&&Ix&&L&&L.A&&p.slice(0,3)===a.slice(0,3)&&(/短い形/.test((Ix.lab||"")+(L.A.lab||""))||/^сам[аио]?$/.test(a))&&gEnd(picked)!==gEnd(it.a))
    t="<b>"+E(picked)+"</b> は"+gEnd(picked)+"の形です。この形は主語の男性・女性・中性・複数に合わせます（男性は語尾なし、女性 -а、中性 -о、複数 -ы／-и）。"+(subjOf(it.s)==="я"?"この文の я（話す人）は"+gEnd(it.a)+"という設定なので <b>"+E(it.a)+"</b> です（話す人が"+(gEnd(it.a)==="男性"?"女性":"男性")+"なら "+E(picked)+" が正しい形です）。":subjOf(it.s)==="вы"?"主語の вы は、1人のていねいな相手に言うときも複数の形を使うので <b>"+E(it.a)+"</b> です。":"この文の主語は"+gEnd(it.a)+"なので <b>"+E(it.a)+"</b> です。");
  /* Мне хо́лодно：感じ・ようすは -о の形 */
  if(!t&&/о$/.test(a)&&/(ый|ий|ой|ая|яя|ое|ее)$/.test(p))t="<b>"+E(picked)+"</b> は形容詞（「寒い部屋」のように名詞をくわしく言う形）です。Мне хо́лодно（私は寒い）のように、人がどう感じるか・まわりのようすを言うときは、名詞がないので -о の形を使います。";
  if(!t&&/^(дома|домой)$/.test(a)&&p==="дом")t="<b>дом</b> は「家」という名詞の辞書の形です。「家で（いる）」は до́ма、「家へ（行く・帰る）」は домо́й という決まった1語を使い、дом の形は使いません。";
  var PSS=/^(мой|моя|мое|мои|твой|твоя|твое|твои|наш|наша|наше|наши|ваш|ваша|ваше|ваши|свой|своя|свое|свои)$/,GE=function(w){return /(я|а)$/.test(w)?"女性":/(е|о)$/.test(w)?"中性":/(и|ы)$/.test(w)?"複数":"男性";};
  if(!t&&PSS.test(p)&&PSS.test(a)&&p.slice(0,2)===a.slice(0,2)&&GE(p)!==GE(a)){var nx=(N(it.s).split("＿")[1]||"").match(/[а-я]+/),gp=GE(p),ga=GE(a);
    t="<b>"+E(picked)+"</b> は"+(gp==="複数"?"2つ以上（複数）のもの":gp+"の名詞")+"につく形です。"+(nx?"うしろの "+E(nx[0])+" は"+(ga==="複数"?"複数":ga+"名詞")+"なので":"この文の名詞は"+ga+"なので")+" <b>"+E(it.a)+"</b> にします。"+(/^(папа|дедушка|дядя|мужчина)$/.test(nx&&nx[0]||"")?"（"+E(nx[0])+" は -а で終わりますが、男の人なので男性名詞です）":"");}
  if(!t&&/(ете|ите)$/.test(a)&&/(ете|ите)$/.test(p)&&subjOf(it.s)==="вы"){var mv=String(lkf(picked).mean||"").split(/[／\/、]/)[0];if(mv&&N(lkf(picked).base)!==N(lkf(it.a).base))t="<b>"+E(picked)+"</b> も вы が主語の形で、形は合っています。でも意味は「"+E(mv)+"」なので、この文の意味には合いません。";}
  var fromRow=!t;
  if(L){var spo=L.rows.filter(function(q){return /ほかの選択肢|4つの動詞|使い分け/.test(q[0]);});
    for(var k=0;k<spo.length&&!t;k++){var ln=lineFor(spo[k][1],picked);if(ln&&N(ln.replace(/<[^>]+>/g,"")).length>p.length+2)t=/<b>/.test(ln)?ln:rowText(ln);}
    var ow=(L.ow||[]).filter(function(x){return N(x.o)===p;})[0];
    if(!t&&ow&&(ow.why||ow.l))t='<b>'+E(ow.o)+'</b>'+(ow.ph?'＝'+E(ow.ph):'')+(ow.l?'（'+E(ow.l)+'）':'')+(ow.why?'。'+E(ow.why)+'。':'。');}
  fromRow=fromRow&&!!t;
  /* 行に理由が書かれていないときは、理由を足す */
  if(t&&fromRow&&!/合いません|ありません|使いません|ではありません|なりません|使えません|ではない|意味になりません|必要です|正解/.test(t.replace(/<[^>]+>/g,""))){
    var Ip2=info(String(picked).trim()),Aq=L&&L.A,lkq=lkf(it.a);
    if(Ip2&&Aq&&N(Ip2.base)===N(Aq.base)){var alq=Aq.lab||lkq.form;t+=alq?"。この文に必要なのは「"+E(alq)+"」なので合いません。":"。この文の形には合いません。";}
    else t+="。この文の意味には合いません。";
    t=t.replace(/。。/g,"。").replace(/）。この/g,"）。この");}
  if(!t&&fake){var mk=L&&L.rows.filter(function(q){return /形の作り方/.test(q[0]);})[0];t="<b>"+E(picked)+"</b> という形はロシア語にありません（語尾の作り方をまちがえた形です）。"+(mk?"<br>"+rowText(mk[1]):"");}
  /* 最後の予備：同じ語の別の形なら形の名前、別の語なら意味で説明する */
  if(!t&&L&&L.A){var I=info(String(picked).trim()),A=L.A;
    var il=I&&(I.lab||lkf(picked).form),al=A.lab||lkf(it.a).form;
    if(I&&N(I.base)===N(A.base)&&!il&&p===N(I.base)&&/^(adjective|pronoun)$/.test(A.pos||""))t="<b>"+E(picked)+"</b> は辞書の形（男性・「〜が・〜は」の形）です。この語はうしろの名詞の男性・女性・中性と、文の中の役（〜が・〜を など）に合わせて形を変えるので、ここでは <b>"+E(it.a)+"</b> にします。";
    else if(I&&N(I.base)===N(A.base)&&il&&!al)t="<b>"+E(picked)+"</b> は「"+E(il)+"」です。この文には合いません。";
    else if(I&&N(I.base)===N(A.base)&&il&&al&&il!==al)t="<b>"+E(picked)+"</b> は「"+E(il)+"」です。この文に必要なのは「"+E(al)+"」なので合いません。";
    if(t&&subjOf(it.s)==="я"&&/^(男性|女性)・過去/.test(il||"")&&/^(男性|女性)・過去/.test(al||""))t+="（я＝話す人が"+(/^男性/.test(al)?"男性":"女性")+"という設定です。話す人が"+(/^男性/.test(al)?"女性":"男性")+"なら "+E(picked)+" が正しい形です）";
    else if(!I||N(I.base)!==N(A.base)){var lk=null;try{lk=p72Look(String(picked).replace(/́/g,""));}catch(_){}
      if(lk&&lk.mean)t="<b>"+E(picked)+"</b>＝「"+E(lk.mean)+"」。"+(it.j?"文の意味「"+E(it.j)+"」には合いません。":"この文の意味には合いません。");}}
  /* я の過去形：話す人の性で決まる */
  if(t&&!/設定/.test(t)&&subjOf(it.s)==="я"&&(/л$/.test(a)&&/ла$/.test(p)||/ла$/.test(a)&&/л$/.test(p)))t+="（я＝話す人が"+(/л$/.test(a)?"男性":"女性")+"という設定の文です。話す人が"+(/л$/.test(a)?"女性":"男性")+"なら "+E(picked)+" が正しい形です）";
  return t;}
function rowText(t){return E(String(t||"")).replace(/&lt;br&gt;/g,"<br>").replace(/&lt;(\/?)b&gt;/g,"<$1b>");}
function lineFor(text,o){/* 「ほかの選択肢」などの行（<br> 区切り）から、その選択肢の行を探す */
  var L=String(text||"").split(/<br\s*\/?>/);for(var i=0;i<L.length;i++){var x=L[i].replace(/<[^>]+>/g,"");var nx=N(x).replace(/^\s+/,""),no=N(o);if(nx.indexOf(no)===0&&!/[а-я\-]/.test(nx.charAt(no.length)))return L[i];}return "";}
function sumIt(it,picked,opt){
  opt=opt||{};if(!window.trkiWhy)return "";
  /* 名詞・代名詞の格の問題は、phase123 の格の説明で */
  if(window.p123CaseBox&&!/^котор/.test(N(it.a))){window.P86_LAST=null;var cb=p123CaseBox(it,picked,opt.point);if(cb){
    if(picked&&N(picked)!==N(it.a)&&cb.indexOf("p123-k ng")<0){var pw=pickWhy(it,picked,window.P86_LAST);
      if(pw)cb=cb.replace(/(<div class="p123-list">|<small>くわしい)/,'<div class="p123-k ng"><b>選んだ '+E(picked)+' がちがう理由</b><p>'+pw+'</p></div>$1');}
    if(it.j)cb=cb.replace(/(ここでは<b>[^<]*<\/b>です。<\/p>)/,'$1<p class="p124-j">文の意味：'+E(it.j)+'</p>');
    return fixHomo(opt.pre?cb.replace('<div class="p83-sumh">ひとことで</div>','<div class="p83-sumh">ひとことで</div>'+opt.pre):cb,it);}}
  window.P86_LAST=null;var html="";try{html=trkiWhy({s:it.s,a:it.a,w:it.w,j:it.j||"",noMeaning:true});}catch(_){}
  var L=window.P86_LAST;if(!L||!L.A)return "";
  var h='<div class="p83-sum p123 p124"><div class="p83-sumh">ひとことで</div>';
  if(opt.pre)h+=opt.pre;
  var aph=L.aph;if(!aph&&L.A.pos==="verb"){var lk=null;try{lk=p72Look(String(it.a).replace(/́/g,""));}catch(_){}if(lk&&lk.mean)aph="「"+String(lk.mean).split(/[／\/]/)[0]+"」"+(L.A.lab?"（"+L.A.lab.replace(/^(.+) の形$/,"$1 が主語の形")+"）":"");}
  L.diff=L.A.pos==="verb"&&diffVerbs(it,L.A);
  h+='<p>答えは <b>'+E(it.a)+'</b>'+(aph?'＝'+E(aph):'')+'。</p>';
  if(it.j)h+='<p class="p124-j">文の意味：'+E(it.j)+'</p>';
  if(opt.point)h+='<div class="p123-k"><b>この問題のポイント</b><p>'+E(opt.point)+'</p></div>';
  var why=L.rows.filter(function(q){return /^(形を決める手がかり)$/.test(q[0]);}).map(function(q){return rowText(q[1]);});
  var sp=L.rows.filter(function(q){return !/^(この問題で見ること|形を決める手がかり|形の作り方|ほかの選択肢|前の語も同じ形に)$/.test(q[0]);});
  if(L.diff){var cn=catName(cat(L.A.lab||"",it.a),asp(L.A.base)==="perf");why=["選択肢はどれも"+(cn?"「"+cn+"」":"同じ形")+"で、形は文に合っています。ちがうのは動詞の意味です。文の意味に合う動詞を選びます。"];}
  if(why.length)h+='<div class="p123-k"><b>'+(L.diff?'どうやって選ぶ？':'なぜこの形？')+'</b>'+why.map(function(t){return '<p>'+t+'</p>';}).join("")+'</div>';
  else if(sp.length)h+='<div class="p123-k"><b>'+E(sp[0][0])+'</b><p>'+(/<b>|<br>/.test(sp[0][1])?sp[0][1]:rowText(sp[0][1]))+'</p></div>';
  if(!why.length&&!sp.length&&!opt.point)return "";
  var tips=L.A.pos==="verb"?tipFor(L):[];
  if(tips.length)h+='<div class="p123-k"><b>見分け方</b>'+tips.map(function(t){return '<p>'+E(t)+'</p>';}).join("")+'</div>';
  if(picked&&N(picked)!==N(it.a)){
    var t=pickWhy(it,picked,L);
    if(t)h+='<div class="p123-k ng"><b>選んだ '+E(picked)+' がちがう理由</b><p>'+t+'</p></div>';}
  return fixHomo(h+'<small>くわしい説明は下にあります。</small></div>',it);
}
window.p124Sum=sumIt;

/* ---------- 3) 一歩レッスン・文法の練習（動詞など、名詞・形容詞以外） ---------- */
var _sum=p83Sum;
p83Sum=function(x,S){
  try{var w=WMAP[x.id],c=x.c,fm=c&&c.forms;
    if(w&&fm&&!/^(noun|adjective)$/.test(w.pos)){
      var tk=c.f.toks.slice();tk[c.f.z]="＿";for(var j=c.f.a;j<c.f.z;j++)tk[j]="";
      var surf=p71Plain(c.f.surface),others=fm.opts.filter(function(o){return p71N(o)!==fm.key;});
      var pre="";if(x.t==="cloze"&&S.picked!==x.id&&S.picked&&WMAP[S.picked])pre='<p>選んだ <b>'+E(WMAP[S.picked].accent||WMAP[S.picked].word)+'</b> は「'+E(WMAP[S.picked].meaning)+'」。この文に合う言葉は <b>'+E(w.accent||w.word)+'</b>（'+E(w.meaning)+'）でした。</p>';
      var h=sumIt({s:tk.join(""),a:surf,w:others,j:c.ja},S.picked2,{pre:pre});
      if(h)return h;}
  }catch(_){}
  return _sum.apply(this,arguments);
};

/* ---------- 4) 章専用の練習問題（P82_Q）に「ひとことで」を足す ---------- */
if(typeof p71Render==="function"){var _r=p71Render;p71Render=function(){
  var o=_r.apply(this,arguments);
  try{var S=P71,x=S&&!S.confirm&&S.steps[S.pos];
    if(x&&x.t==="gq"&&S.picked!==null){var m=document.getElementById("p71"),ex=m&&m.querySelector(".p71-exp");
      if(ex&&!ex.querySelector(".p124")){var q=x.q,h=sumIt({s:q[0],a:q[2],w:q[3],j:q[1]},S.picked,{point:q[4]});
        if(h){ex.insertAdjacentHTML("afterbegin",h);ex.querySelectorAll(":scope > p").forEach(function(p){if(/^(正解は|この問題のポイント)/.test(p.textContent.trim())||p.querySelector("b")&&/^正解/.test(p.textContent.trim()))p.remove();});
          try{p72Wrap(m);}catch(_){}}}}
  }catch(_){}
  return o;};}
/* 見た目：文の意味の行 */
(function(){try{var st=document.createElement("style");st.textContent='.p124 .p124-j{font-size:14px;color:var(--muted,#666);margin:2px 0 4px}';document.head.appendChild(st);}catch(_){}})();
})();
