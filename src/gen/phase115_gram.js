/* ===== Phase115：文法解説書の語注の誤りを直す・元の形を出す・章の練習をレベルに合わせる =====
   2026-12-06 Yuta：生格の章のスクリーンショットと依頼
   ・語注（例文の下の「単語ごとの説明」）に、変化した単語の「元の形（辞書の形）」も出す。
   ・日本語が変なところ・まちがいを直す（шко́лы が「生格複数」、нет が「いいえ」、бра́та が「兄弟の」など）。
     自動の判定だけでは文の意味まで分からないので、解説書の例文は P115_GL に「この文のこの語はこう」と書いて上書きする。
     それ以外は規則で直す：前置詞は後ろの名詞の格で訳し分ける（в＋対格＝〜へ、в＋前置格＝〜で）、нет・есть・бу́ду など。
   ・章の練習を終えたら「この章を終える」と「もう一度」を選べるようにし、終えたら目次にもどる。
   ・まだ A1 なのに章の練習が難しい：原因は単語（A2・B1 の単語と長い文が同じ割合で出ていた）。
     いま覚えている単語・いまのレベルの単語を使う問題から先に出す（p77GpSteps）。
   保存：新しい保存場所は作りません。「この章を終える」は前からある settings.p72g.read（読んだ章の印）に日付を入れるだけです。 */
(function(){
if(typeof p72GuidePost!=="function")return;
var RU=typeof P47_LANG==="undefined"||P47_LANG!=="ky";

/* ---------- 1) 例文ごとの語注の上書き ----------
   キー：例文の単語を小文字・アクセントなし・ё→е にして空白でつないだもの
   値：{単語:[訳（"|" の後ろは助詞として強調）, 形の名前（null＝自動のまま、""＝出さない）, 注（なくてよい）, 元の形（自動で出ないとき）]} */
var P115_GL={
 "я студент":{"студент":["学生（です）","主格"]},
 "мой дом":{"дом":["家","主格"]},
 "мама дома":{"дома":["家|に（いる）",""]},"ты дома":{"дома":["家|に（いる）",""]},
 "он на работе":{"на":["〜に（いる場所）",""],"работе":["職場|に（いる）","前置格"]},
 "я в школе":{"в":["〜に（いる場所）",""],"школе":["学校|に（いる）","前置格"]},
 "вход запрещен":{"запрещен":["禁止されている","受け身の短い形（男性）",null,"запрети́ть"]},"моя мама":{"мама":["母","主格"]},"мое окно":{"окно":["窓","主格"]},
 "новый дом":{"дом":["家","主格"]},"новая машина":{"машина":["車","主格"]},
 "это книга мамы":{"мамы":["母|の","生格"]},
 "это машина брата":{"брата":["兄|の","生格","брат は「兄」にも「弟」にも使います。ここでは訳に合わせて「兄」です。"]},
 "я жду брата":{"брата":["兄|を","対格","人や動物を表す男性名詞は、対格が生格と同じ形になります：брат → бра́та。"]},
 "он работает врачом":{"врачом":["医師|として","造格","「〜として働く」の職業は造格で言います：рабо́тать врачо́м。"]},
 "у меня есть брат":{"есть":["ある・いる",""],"брат":["兄弟|が","主格","у меня́ есть のあとの「あるもの・いる人」は主格（〜が）です。"]},
 "это стоит сто сомов":{"стоит":["（値段が）〜する",""]},
 "сегодня холоднее чем вчера":{"холоднее":["より寒い","比較の形"],"чем":["〜より",""]},
 "говорите пожалуйста медленнее":{"говорите":["話してください","命令形（丁寧）"],"медленнее":["もっとゆっくり","比較の形"]},
 "я боюсь собаки":{"собаки":["犬|が（こわい）","生格","боя́ться（こわがる）のあとは生格です。日本語では「犬が怖い」ですが、ロシア語では「犬の」の形を使います。"]},
 "я боюсь собак":{"собак":["犬|が（こわい）","生格複数","боя́ться のあとは生格。犬全体のことなので、複数の生格 соба́к です。"]},
 "я занимаюсь спортом":{"спортом":["スポーツ|を（する）","造格","занима́ться（取り組む）のあとは造格です。日本語の「〜をする」とずれるところです。"]},
 "вечером я буду дома":{"буду":["いる（これから）",null]},
 "завтра будет холодно":{"будет":["〜になる（これから）",null]},
 "что ты будешь делать летом":{"что":["何|を",""],"будешь":["〜する（これから）",null,"бу́ду・бу́дешь などに不完了体の動詞を続けると「〜する（つもりだ）」という未来になります。"]},
 "я буду читать":{"буду":["〜する（これから）",null]},
 "я вышел из дома в восемь":{"дома":["家|から","生格","из（〜から）のあとは生格：дом → до́ма。「家で（いる）」の до́ма とつづりも読みも同じですが、前に из があるので「家から」と分かります。","дом"],"в":["〜に（時刻）",""],"восемь":["8時",""]},
 "я тебя люблю":{"тебя":["きみ|を","対格","日本語では「きみが好き」ですが、люби́ть の相手は対格（〜を）です。"]},
 "мы говорили о вас":{"вас":["あなた|について","前置格"]},
 "пойдем с нами":{"пойдем":["行こう（さそう言い方）",null],"с":["〜と（一緒に）",""],"нами":["私たち|と一緒に","造格"]},
 "я всегда беру с собой зонт":{"с":["〜と（一緒に）",""],"собой":["自分|と一緒に","造格","с собо́й は「（自分と一緒に）持って」という決まった言い方です。"]},
 "я вижу студентов":{"студентов":["学生たち|を","対格複数","人や動物の複数は、対格が生格と同じ形になります：студе́нты → студе́нтов。"]},
 "я покупаю билеты":{"билеты":["チケット|を","対格複数","物の複数は、対格が主格と同じ形です。"]},
 "я звоню родителям":{"родителям":["両親|に","与格複数"]},
 "я знаю человека который говорит по-японски":{"человека":["人|を","対格","人を表す男性名詞は、対格が生格と同じ形：челове́к → челове́ка。"],"который":["（その人は）〜する","男性・主格"],"говорит":["話す",null]},
 "где письмо которое ты написал":{"письмо":["手紙|は","主格"],"которое":["（その手紙を）〜した","中性・対格"]},
 "это дом в котором я живу":{"в":["〜で（場所）",""],"котором":["（その家）","男性の前置格"]},
 "я думаю что завтра будет дождь":{"что":["〜ということ",""],"будет":["〜だろう（これから）",null],"дождь":["雨|が","主格"]},
 "хотя было холодно мы гуляли":{"было":["〜だった",null]},
 "когда я был ребенком я жил в деревне":{"когда":["〜のとき",""],"в":["〜に（住む場所）",""],"деревне":["村|に（住んでいた）","前置格"],"был":["〜だった",null],"ребенком":["子ども（だった）","造格","「〜だった」の「〜」は造格で言うことが多いです：был ребёнком（子どもだった）。"]},
 "я хотел бы заказать столик":{"хотел":["〜したい（бы と一緒に）",null]},
 "я хотела бы спросить":{"хотела":["〜したい（бы と一緒に）",null]},
 "если пойдет дождь мы будем дома":{"пойдет":["（雨が）降る",null],"дождь":["雨|が","主格"],"будем":["いる（これから）",null]},
 "он спросил где вокзал":{"вокзал":["駅|が（どこか）","主格"]},
 "скажите когда начинается фильм":{"скажите":["教えてください","命令形（丁寧）"],"фильм":["映画|が","主格"]},
 "мама попросила чтобы я позвонил":{"чтобы":["〜するように",""]},
 "здесь никого нет":{"нет":["いない（〜がない）",""]},
 "магазин работает с девяти до восьми":{"работает":["開いている（営業する）",null],"с":["〜から",""],"девяти":["9時|から","生格"],"восьми":["8時|まで","生格"]},
 "я позвоню через час":{"через":["〜後に",""],"час":["1時間（後に）","対格"]},
 "аптека закрыта":{"закрыта":["閉まっている","受け身の短い形（女性）"]},
 "она интересуется историей":{"историей":["歴史|に（興味がある）","造格","интересова́ться（興味をもつ）のあとは造格。日本語の「〜に」とずれるところです。"]},
 "мы готовимся к экзамену":{"к":["〜に向けて",""],"экзамену":["試験|に（向けて）","与格"]},
 "он играет в футбол а она играет на гитаре":{"в":["（スポーツ）を",""],"футбол":["サッカー|を","対格","игра́ть в＋対格＝スポーツやゲームをする。"],"на":["（楽器）を",""],"гитаре":["ギター|を（弾く）","前置格","игра́ть на＋前置格＝楽器を弾く。"]},
 "тебе нужно отдохнуть":{"тебе":["きみ|に","与格","ну́жно（必要だ）の文では、する人を与格で言います：Тебе́ ну́жно…＝きみは〜する必要がある。"]},
 "вчера было очень холодно":{"было":["〜だった",null]},
 "твой телефон лежит на столе":{"на":["〜の上に",""],"столе":["テーブル|の上に","前置格"]},
 "поставь чашку на стол пожалуйста":{"на":["〜の上へ",""],"стол":["テーブル|の上へ","対格","置く先（どこへ）は на＋対格、置いてある場所（どこに）は на＋前置格（на столе́）です。"]},
 "я повесил пальто в шкаф":{"в":["〜の中へ",""],"шкаф":["戸棚|の中へ","対格"]},
 "садитесь пожалуйста":{"садитесь":["座ってください","命令形（丁寧）"]},
 "перейдите улицу здесь":{"перейдите":["渡ってください","命令形（丁寧）"]}
};
window.P115_GL=P115_GL;
/* 前置詞：後ろの名詞の格で訳を決める */
var P115_PREP={"в":{acc:"〜へ（行き先）",pre:"〜で・〜に（場所）"},"во":{acc:"〜へ（行き先）",pre:"〜で・〜に（場所）"},"на":{acc:"〜へ（行き先）",pre:"〜で・〜に（場所）"},
 "с":{ins:"〜と（一緒に）",gen:"〜から"},"со":{ins:"〜と（一緒に）",gen:"〜から"},"к":{dat:"〜のところへ"},"ко":{dat:"〜のところへ"},"о":{pre:"〜について"},"об":{pre:"〜について"},
 "у":{gen:"〜のところに"},"из":{gen:"〜から"},"от":{gen:"〜から"},"до":{gen:"〜まで"},"для":{gen:"〜のために"},"без":{gen:"〜なしで"},"после":{gen:"〜のあとで"},"около":{gen:"〜の近くで"},"через":{acc:"〜後に・〜を通って"}};
/* 人称代名詞の元の形 */
var P115_PRO={"меня":"я","мне":"я","мной":"я","тебя":"ты","тебе":"ты","тобой":"ты","его":"он","ему":"он","него":"он","нему":"он","ним":"он","нем":"он","её":"она","ее":"она","ей":"она","неё":"она","нее":"она","ней":"она","нас":"мы","нам":"мы","нами":"мы","вас":"вы","вам":"вы","вами":"вы","их":"они","них":"они","ними":"они","собой":"себя","себе":"себя"};
function gl(s){var p=String(s).split("|");return esc(p[0])+(p[1]?'<b class="p72-pt">'+esc(p[1])+'</b>':'');}
function sentKey(toks){return toks.map(function(t){return p71N(t);}).join(" ");}
/* 例文1つ分の語注（行の配列）を作る */
function p115Rows(ru,toks){
  var ws=toks.map(function(t){return {t:t,n:p71N(t)};}),OV=P115_GL[sentKey(toks)]||{},G=[],notes=RU?p72SentNotes(ws):[];
  toks.forEach(function(t,k){var g=null;try{g=p72CtxGloss(ws,k);}catch(_){}G.push(g);});
  var hasU=ws.some(function(y,k){return y.n==="у"&&ws[k+1]&&P115_PRO[ws[k+1].n];});
  return toks.map(function(t,k){
    var n=ws[k].n,q=p72Short(t),r=p72Look(t),g=G[k],ov=OV[n];
    var mean=g?g.html:(q?esc(q.m):""),lab=g?g.label:(r&&r.form?r.form:""),note=g&&g.note?g.note:"";
    var gtag=q&&q.t&&/^<i/.test(q.t)?q.t.replace(/<\/i>.*$/,"</i>"):"";
    if(RU){
      /* 前置詞は、後ろの名詞の格で訳し分ける */
      if(P115_PREP[n]){for(var j=k+1;j<toks.length;j++){if(G[j]&&G[j].ck){var tr=P115_PREP[n][G[j].ck];if(tr){mean=esc(tr);lab="";}break;}if(P115_PREP[ws[j].n])break;}}
      /* нет：文の頭で「,」が続くときだけ「いいえ」。それ以外は「〜がない」 */
      if(n==="у"&&ws[k+1]&&P115_PRO[ws[k+1].n]){mean=esc("（次の語と合わせて「〜には」）");lab="";}
      if(n==="нет"){var head=k===0&&/^\s*нет\s*[,!.]/i.test(ru);mean=esc(head?"いいえ":"ない（〜がない）");lab="";}
      if(n==="есть"&&hasU){mean=esc("ある・いる");lab="";}
      if(/^(буду|будешь|будет|будем|будете|будут)$/.test(n)&&!ov){mean=esc("（これから）〜だろう・〜する");}
      if(/^(был|была|было|были)$/.test(n)&&!ov){mean=esc("〜だった・いた");}
      /* у меня́ есть の後ろの名詞は主格（〜が） */
      if(hasU&&g&&g.ck&&k>0&&ws[k-1].n==="есть"&&!ov){mean=gl(String(r&&r.mean||"").split(/[／\/、,・]/)[0].replace(/（.*?）/g,"")+"|が");lab="主格";}
    }
    if(ov){mean=gl(ov[0]);if(ov[1]!==null&&ov[1]!==undefined)lab=ov[1];if(ov[2])note=ov[2];}
    if(/過去/.test(lab))lab=lab.replace(/・過去形/,"");
    if(note&&notes.indexOf(note)<0)notes.push(note);
    /* 元の形（辞書の形）：変化した形なら「元の形 брат」を出す */
    var base=r&&r.base&&p71N(r.base)!==n&&!/\s/.test(r.base)?r.base:(P115_PRO[n]&&RU?P115_PRO[n]:"");
    if(ov&&ov[1]==="")base="";if(ov&&ov[3])base=ov[3];
    if(!RU)base="";/* キルギス語版は語の分け方が別の仕組みなので、元の形は出さない（まちがった形を出さないため） */
    var tag=(gtag+(lab?' '+esc(lab):'')).trim();
    return '<div><b class="p72-bw">'+esc(p71Plain(t))+'</b><span>'+mean+(tag?' <small>'+tag+'</small>':'')+(base?' <small class="p115-base rk-no">元の形 <span class="p115-bw">'+esc(base)+'</span></small>':'')+'</span></div>';
  }).join("")+(notes.length?'<div class="p72-why">'+notes.map(function(x){return '<p>※ '+esc(x)+'</p>';}).join("")+'</div>':'');
}
window.p115Rows=p115Rows;
/* 解説書の例文カード：もとの p72GuidePost が作ったあと、単語ごとの説明（.p72-bd）だけを作り直す */
var _post=p72GuidePost;
p72GuidePost=function(m){
  var r=_post.apply(this,arguments);
  try{m.querySelectorAll(".p72-art .p72-ex li").forEach(function(li){
    var b=li.querySelector(".p72-exru b"),bd=li.querySelector(".p72-bd");if(!b||!bd)return;var ru=b.textContent;
    var toks=ru.split(/[\s,.!?;:—«»"“”()]+/).filter(function(t){return /[А-Яа-яЁёҢңӨөҮү]/.test(t);});if(toks.length<2)return;
    bd.innerHTML=p115Rows(ru,toks);p72Wrap(bd,".p72-bw");
    bd.querySelectorAll(".p72-bw .p72-w").forEach(function(sp){var r2=p72Look(sp.getAttribute("data-val"));if(r2&&r2.base)p72Mark(sp,r2.base);});});}catch(e){try{console.warn("p115",e);}catch(_){}}
  return r;
};

/* ---------- 2) 章の練習：いまのレベルに合った問題から ---------- */
function known(id){try{return typeof p90WordStr==="function"?p90WordStr(progress[id])>0:!!(progress[id]&&progress[id].status&&progress[id].status!=="new");}catch(_){return false;}}
var LV=["A1","A2","B1"];
/* いまのレベル：覚えた単語が、そのレベルの単語の8割に届いていない一番下のレベル */
function curLevel(){var by={};try{VOCAB.forEach(function(w){var b=by[w.level]=by[w.level]||[0,0];b[1]++;if(known(w.id))b[0]++;});}catch(_){}
  for(var i=0;i<LV.length;i++){var b=by[LV[i]];if(b&&b[0]<b[1]*0.8)return i;}return LV.length-1;}
window.p115CurLevel=function(){return LV[curLevel()];};
function lvOf(id){var w=WMAP[id];var i=w?LV.indexOf(w.level):-1;return i<0?0:i;}
/* 文の中でいちばん難しい単語のレベル */
function sentLv(c){var mx=0;try{(c.f.toks||[]).forEach(function(t){if(!/[А-Яа-яЁёҢңӨөҮү]/.test(t))return;var r=p72Look(t);if(r&&r.id&&WMAP[r.id]&&!r.guess)mx=Math.max(mx,lvOf(r.id));});}catch(_){}return mx;}
/* キルギス語版は作文の文から問題を作る別の仕組み（phase79_ky）なので、ロシア語版だけ */
if(RU&&typeof p77GpSteps==="function"){
  p77GpSteps=function(t){
    var TS=p77GpTopics(t),ix=[];TS.forEach(function(k){try{ix=ix.concat(p72WhereIndex()[k]||[]);}catch(_){}});
    var seen={},cand=[];
    ix.forEach(function(r){var L=[];try{L=p71Lessons(r.ti);}catch(_){}(L[r.li]||[]).forEach(function(id){if(!seen[id]){seen[id]=1;cand.push(id);}});});
    var cur=curLevel(),tiers=[[],[],[],[]];
    shuffle(cand).forEach(function(id){if(tiers[0].length+tiers[1].length>=10)return;/* いまのレベルで10問そろったら、それ以上は調べない（速さのため） */var w=WMAP[id],c=null;if(!w)return;try{c=p71Cloze(id);}catch(_){}if(!c)return;
      var lab=c.forms?c.forms.lab[c.forms.key]:"";try{lab=lab||p72FormName(w,c.f.surface);}catch(_){}
      var ts=[];try{ts=p72Topics(w,lab,c.f);}catch(_){}if(!ts.some(function(k){return TS.indexOf(k)>=0;}))return;
      var a=lvOf(id),s=Math.max(a,sentLv(c)),tier=known(id)&&s<=cur?0:s<=cur?1:a<=cur?2:3;
      tiers[tier].push({id:id,w:w,c:c,lv:s});});
    tiers[3].sort(function(x,y){return x.lv-y.lv;});
    var pick=[].concat(tiers[0],tiers[1],tiers[2]);
    /* いまのレベルの問題が少ないときだけ、次のレベルの問題で補う（最低6問） */
    if(pick.length<6)pick=pick.concat(tiers[3].slice(0,6-pick.length));
    pick=pick.slice(0,10);
    return pick.map(function(p){
      if(p.c.forms)return {t:"form",id:p.id,c:p.c};
      var opts=[p.id];try{opts=shuffle([p.id].concat(p71Distract(p.id,p72PoolFor(p.id),3)));}catch(_){}return {t:"cloze",id:p.id,c:p.c,opts:opts};});
  };
}

/* 手書きの問題（P82_Q）がある章も、いまのレベルの単語だけでできた文から先に出す */
function qLv(q){var mx=0;try{var t=p71Plain(String(q[0]).replace("＿",q[2]));t.split(/[\s,.!?;:—«»"“”()]+/).forEach(function(x){if(!/[А-Яа-яЁё]/.test(x))return;var r=p72Look(x);if(r&&r.id&&WMAP[r.id]&&!r.guess)mx=Math.max(mx,lvOf(r.id));});}catch(_){}return mx;}
if(RU&&typeof p77GpStart==="function"){var _gs=p77GpStart;p77GpStart=function(t){var r=_gs.apply(this,arguments);
  try{if(window.P71&&P71.gq&&P71.gp===t&&window.P82_Q&&P82_Q[t]){var cur=curLevel(),by=[[],[],[]];
    P82_Q[t].forEach(function(q,i){var l=qLv(q);by[l<=cur?0:l===cur+1?1:2].push({t:"gq",id:"gq:"+t+":"+i,q:q,opts:shuffle([q[2]].concat(q[3]))});});
    var st=[].concat(shuffle(by[0]),shuffle(by[1]),shuffle(by[2])).slice(0,10);if(st.length){P71.steps=st;P71.pos=0;p71Render();}}}catch(_){}
  return r;};}
/* 練習ボタンの説明に、いまのレベルで出すことを書く */
if(RU&&typeof p72GuideRender==="function"){var _gr=p72GuideRender;p72GuideRender=function(){var r=_gr.apply(this,arguments);
  try{var m=document.getElementById("p72g");if(m&&P72G&&P72G.id)m.querySelectorAll(".p77-gpb small").forEach(function(s){if(!/いまのレベル/.test(s.textContent)){s.innerHTML=s.innerHTML.replace("問題を10問","問題を最大10問");s.insertAdjacentHTML("beforeend",'<br>いまのレベル（'+LV[curLevel()]+'）の単語を使う問題から出します。');}});}catch(_){}return r;};}

/* ---------- 3) 章の練習の結果：「この章を終える」と「もう一度」 ---------- */
function p115IsGp(){return !!(window.P71&&P71.gp&&!P71.steps[P71.pos]&&!P71.confirm);}
if(typeof p71Render==="function"){var _r=p71Render;p71Render=function(){var x=_r.apply(this,arguments);
  try{if(p115IsGp()){var m=document.getElementById("p71"),f=m&&m.querySelector(".p71-foot");
    if(f){f.innerHTML='<button type="button" class="p71-sec" data-act="p77gp" data-val="'+esc(P71.gp)+'">もう一度</button><button type="button" class="p71-main" data-act="p115end">この章を終える</button>';}
    var note=m&&m.querySelector(".p71-body .p71-note p");
    if(note&&/お気に入り/.test(note.textContent))note.textContent="全部、1回目で正解でした。「この章を終える」を押すと文法解説書の目次にもどり、この章に ✓ が付きます。「もう一度」は問題の順番を変えて出します。";
    var body=m&&m.querySelector(".p71-body");
    if(body&&!body.querySelector(".p115-again")&&!body.querySelector('[data-act="p72guide"]'))body.insertAdjacentHTML("beforeend",'<button type="button" class="p72-glink p115-again" data-act="p115read">章の解説を読み直す ›</button>');}}catch(_){}
  return x;};}
function p115End(read){var S=window.P71;if(!S||!S.gp)return;var id=S.gp,name="";
  try{name=((window.P72_GUIDE||[]).filter(function(c){return c.id===id;})[0]||{}).t||"";}catch(_){}
  if(!read){try{var g=p75G();if(!g.read[id]){g.read[id]=todayKey();saveAll();}}catch(_){}}
  try{P78_RET=null;}catch(_){}
  P71=null;try{p71Render();}catch(_){}try{render();}catch(_){}
  try{p72GuideOpen(read?id:null);}catch(_){}
  /* 目次では、終えた章が見える位置まで動かす */
  if(!read){try{var bt=document.querySelector('#p72g .p72-toc button[data-val="'+id+'"]');if(bt)bt.scrollIntoView({block:"center"});}catch(_){}}
  if(!read){try{toast("「"+name.replace(/（.*$/,"")+"」を読んだ章にしました");}catch(_){}}}
window.addEventListener("click",function(e){var el=e.target&&e.target.closest?e.target.closest('[data-act="p115end"],[data-act="p115read"]'):null;if(!el)return;
  e.stopImmediatePropagation();e.preventDefault();p115End(el.getAttribute("data-act")==="p115read");},true);

(function(){var c=document.createElement("style");c.textContent=
 '.p72-bd small.p115-base{display:inline-block;margin-left:6px;white-space:nowrap;color:var(--muted)}.p115-base .p115-bw{font-weight:700;color:var(--ink)}'+
 '.p72-lt{font-weight:700}';document.head.appendChild(c);})();
})();
