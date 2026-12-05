/* ===== Phase114：B1に届くための見直し（2026-12-05 Yuta「確実にB1になれるようなアプリにしてほしい」） =====
   点検で見つかった「足りないところ」のうち、すぐ直せるものをここで直す。
   （文法の3章は phase114_guide.js、長めの読解・聴解は phase114_trki.js）
   1) 手紙を書く練習（検定 ТРКИ-1 の「書く」の形）：
      「話す・書く練習」に3つ目のタブ。場面と「書くこと」4〜5点を見て10文以上の手紙を書く → AI が
      書くことを全部書けたか・文の数・1文ずつの直し・お手本の書き出しを返す。
      これまでは3文の作文だけで、B1の「書く」（まとまった手紙）の練習がなかった。
      記録：settings.psw.lh = [{d:日付, t:お題の番号, n:文の数, c:書けた点の数/全体, ok:直しなしの文の数}]（最新20件。前からある settings.psw.h はそのまま）
   2) 休んだあとの復習の書き方：「400語が復習の日をすぎています」だけだと重く見えるので、
      「今日は27語だけで大丈夫・残りは次の日から少しずつ」と書く（量そのものは前と同じ）。 */

/* ---------- 1) 手紙を書く ---------- */
var P114_LETTERS=[
 {t:"引っ越した町のことを、友だちに知らせる",to:"友だちへの手紙",p:["新しい町はどんな所か","どこに住んでいるか（部屋・家）","仕事や勉強のこと","困っていること・うれしいこと","友だちを遊びに誘う"]},
 {t:"授業を休むことを、先生に知らせる",to:"先生へのメール",p:["自分がだれか","いつ休むか","なぜ休むか","宿題や次の授業をどうするか","おわびとお礼"]},
 {t:"週末の計画に、友だちを誘う",to:"友だちへのメッセージ",p:["何をするか","いつ・どこで会うか","だれが来るか","持ってくるもの","返事をたのむ"]},
 {t:"新しい文通の相手に、自分のことを紹介する",to:"文通の相手への手紙",p:["名前・年齢・住んでいる所","家族","仕事や勉強","好きなこと（趣味）","相手への質問を2つ"]},
 {t:"最近の旅行のことを、友だちに書く",to:"友だちへの手紙",p:["どこへ・だれと行ったか","何を見たか・何をしたか","食べ物や天気","何がいちばんよかったか","また行きたいか、その理由"]},
 {t:"町と田舎、どちらに住みたいか意見を書く",to:"意見の文",p:["自分の意見","理由を2つ","反対の意見もあることを書く","まとめ"]},
 {t:"ホテルに、部屋の予約について問い合わせる",to:"ホテルへのメール",p:["泊まりたい日と人数","どんな部屋がいいか","値段を聞く","朝食について聞く","返事をたのむ・あいさつ"]},
 {t:"自分の毎日の生活と、変えたいことを書く",to:"友だちへの手紙",p:["何時に起きて、何時に寝るか","仕事や勉強の一日","食事や運動","変えたいこと・その理由","相手の毎日を聞く"]},
 {t:"誕生日のお祝いとお礼を、友だちに書く",to:"友だちへの手紙",p:["お祝いの言葉","パーティーや会のお礼","いちばん楽しかったこと","プレゼントのこと","次に会う約束"]},
 {t:"好きな本か映画を、友だちにすすめる",to:"友だちへのメッセージ",p:["題名と、どんな話か","いつ・どこで読んだ（見た）か","好きな人物・場面","なぜすすめるのか","相手の好きな本・映画を聞く"]}
];
var P114L={i:-1,text:"",res:null,busy:0,t0:0};
function p114LSet(){var S=pswSet();if(!Array.isArray(S.lh))S.lh=[];return S;}
function p114LNew(){var n=P114_LETTERS.length,i=Math.floor(Math.random()*n);if(i===P114L.i)i=(i+1)%n;P114L={i:i,text:"",res:null,busy:0,t0:Date.now()};}
/* 文の数（. ! ? と改行で区切る） */
function p114Sents(t){return String(t||"").replace(/([.!?…])\s+/g,"$1\n").split(/\n+/).map(function(x){return x.trim();}).filter(function(x){return /[A-Za-zА-Яа-яЁёҢңӨөҮү]/.test(x);});}
async function p114LCorrect(){
  var L=P114L,T=P114_LETTERS[L.i];if(!T)return;var el=document.getElementById("pswin");if(el)L.text=el.value;
  var ss=p114Sents(L.text);
  if(ss.length<3){toast("3文以上書いてから添削を押してください");return;}
  try{if(PSW.dict&&PSW.dState!=="idle")PSW.dict.stop();}catch(_){}
  var s=null;try{s=await p55Sample();}catch(_){}
  if(!s){L.res={err:"AIの添削は、Claudeのページとして開いたときに使えます。"};pswRender();return;}
  L.busy=1;L.res={wait:1};pswRender();
  var prompt="あなたは日本人の学習者（"+pLvRange()+"レベル、目標はB1）に"+P55_LANG_JA+"を教える先生です。学習者が次の課題で手紙を書きました。\n"+
    "課題：「"+T.t+"」（"+T.to+"）\n書くこと："+JSON.stringify(T.p)+"\n手紙（1文ずつ）："+JSON.stringify(ss.slice(0,30))+"\n\n"+
    "次のJSONだけを返してください：{\"cover\":[{\"p\":\"書くことの項目\",\"ok\":真偽値,\"note\":\"足りないときだけ短く\"}],\"s\":[{\"orig\":\"書いた文\",\"fixed\":\"最小限に直した文\",\"ok\":真偽値,\"why\":[\"直した理由\"]}],\"good\":\"よかったところ\",\"next\":\"次に気をつけること\",\"model\":\"この課題の手紙の書き出し（"+P55_LANG_JA+"で2〜3文、学習者のレベルの語で）\"}\n"+
    "ルール：\n1. cover は「書くこと」の各項目を、手紙の中で書けているかどうか判断する（順番どおり、全項目）。\n"+
    "2. s は手紙の全部の文を順に。意味を変えず、学習者のレベルで自然な形に最小限だけ直す。正しい文は ok:true、fixed はそのまま、why は空。\n"+
    "3. why は初心者が一度で分かる日本語で、なぜその形か（名詞の性、格〔文の中での役目で語尾が変わること〕、動詞の人称・時制・体など）を具体的に。専門用語には（）で短い言いかえ。1つ80字まで、1文につき最大2つ。\n"+
    "4. 手紙の書き出しと結びのあいさつ（呼びかけ・署名）が不自然なら、それも直す。\n"+
    "5. 日本語で書かれた部分があれば、"+P55_LANG_JA+"での言い方を fixed に入れ、why で教える。\n6. good と next は日本語でそれぞれ70字まで。ほめすぎない。\n"+
    (P47_LANG==="ru"?"7. ロシア語にアクセント記号は付けない。\n":"")+"8. "+P55_SAFE;
  try{
    var r=s.json?await s.json(prompt):JSON.parse(String((await s(prompt)).text).replace(/^[^{]*/,"").replace(/[^}]*$/,""));
    var arr=(r&&Array.isArray(r.s))?r.s:[];if(!arr.length)throw {};
    var cov=(r&&Array.isArray(r.cover))?r.cover:[];
    L.res={n:ss.length,
      cover:T.p.map(function(p,i){var c=cov[i]||{};return {p:p,ok:!!c.ok,note:String(c.note||"").slice(0,80)};}),
      s:arr.slice(0,30).map(function(x){return {o:String(x.orig||"").slice(0,240),f:String(x.fixed||"").slice(0,240),ok:!!x.ok,why:(Array.isArray(x.why)?x.why:[]).slice(0,2).map(function(y){return String(y).slice(0,160);})};}),
      good:String(r.good||"").slice(0,140),next:String(r.next||"").slice(0,140),model:String(r.model||"").slice(0,400)};
    var S=p114LSet(),R=L.res;
    S.lh.unshift({d:todayKey(),t:L.i,n:R.n,c:R.cover.filter(function(c){return c.ok;}).length+"/"+R.cover.length,ok:R.s.filter(function(x){return x.ok;}).length});S.lh=S.lh.slice(0,20);
    try{saveAll();}catch(_){}
    try{coachLog({m:"write",id:"letter:"+todayKey(),ok:R.s.every(function(x){return x.ok;}),s:Math.min(120,Math.round((Date.now()-(L.t0||Date.now()))/1000)),g:["write","letter"],w:[]});}catch(_){}
  }catch(e){L.res={err:(typeof p55ErrMsg==="function"&&e&&e.code)?p55ErrMsg(e):"添削がうまくいきませんでした。もう一度押してください。"};}
  L.busy=0;pswRender();
}
function p114LetterHtml(){
  if(P114L.i<0)p114LNew();var L=P114L,T=P114_LETTERS[L.i],h='';
  var n=p114Sents(L.text).length;
  h+='<div class="psw-card"><div class="psw-qs">'+esc(T.to)+'</div><div class="psw-q">'+esc(T.t)+'</div>'+
     '<div class="psw-qs">次のことを全部入れて、'+P55_LANG_JA+'で書きましょう。目安は <b>10文以上</b>'+(P47_LANG==="ru"?'（B1の検定では15〜20文くらい）':'')+'。</div>'+
     '<ol class="p114-pts">'+T.p.map(function(p){return '<li>'+esc(p)+'</li>';}).join("")+'</ol>'+
     '<div class="p114-tip">書き出しの例：'+(P47_LANG==="ru"?'<b>Привет, …!</b>（友だち）／<b>Здравствуйте, …!</b>（先生・ホテル）。結び：<b>Пока!</b>／<b>С уважением, …</b>':'呼びかけで始めて、あいさつと名前で結びます。')+'</div></div>';
  var R=L.res;
  if(!R||R.err){
    h+='<textarea id="pswin" class="psw-in p114-in" rows="7" placeholder="1文ずつ改行して書く" autocapitalize="sentences" autocomplete="off" spellcheck="false" lang="'+pswDictLang()+'">'+esc(L.text)+'</textarea><div id="pswpart" class="psw-part"></div>'+
       '<div class="p114-cnt" id="p114cnt">いま '+n+' 文</div>'+pswMicHint()+
       (R&&R.err?'<div class="psw-note">'+esc(R.err)+'</div>':'')+
       '<div class="psw-row">'+pswMicBtn()+'<button type="button" class="psw-pri" data-act="p114lcorrect">添削してもらう</button></div>'+
       '<button type="button" class="psw-link" data-act="p114lnext">別のお題にする</button>';
  }else if(R.wait){h+='<div class="psw-res"><b>添削しています…</b><span>長い手紙は30秒ほどかかります。</span></div>';}
  else{
    var cOk=R.cover.filter(function(c){return c.ok;}).length,sOk=R.s.filter(function(x){return x.ok;}).length;
    h+='<div class="p114-sum"><div><b>'+cOk+' / '+R.cover.length+'</b><span>書くこと</span></div><div><b>'+R.n+'</b><span>文</span></div><div><b>'+sOk+' / '+R.s.length+'</b><span>直しなし</span></div></div>';
    h+='<ul class="p114-cov">'+R.cover.map(function(c){return '<li class="'+(c.ok?"ok":"ng")+'"><i>'+(c.ok?"✓":"！")+'</i><span>'+esc(c.p)+(c.ok||!c.note?'':'<em>'+esc(c.note)+'</em>')+'</span></li>';}).join("")+'</ul>';
    if(R.n<10)h+='<div class="psw-note">文の数が '+R.n+' 文でした。次は10文以上を目標に、「書くこと」1つにつき2文ずつ書いてみましょう。</div>';
    h+=R.s.map(function(x,i){return '<div class="psw-ws'+(x.ok?" ok":"")+'"><div class="psw-wn">'+(i+1)+(x.ok?' ・ そのままで正しい':' ・ 直したところ')+'</div><p class="o">'+esc(x.o)+'</p>'+(x.ok?'':'<p class="f">'+esc(x.f)+'<button type="button" class="psw-spk" data-act="pswspeakt" data-val="'+esc(x.f)+'" aria-label="読み上げ">▶</button></p>')+(x.why.length?'<ul>'+x.why.map(function(y){return '<li>'+esc(y)+'</li>';}).join("")+'</ul>':'')+'</div>';}).join("");
    if(R.good)h+='<div class="psw-kv"><span>よかったところ</span><p>'+esc(R.good)+'</p></div>';
    if(R.next)h+='<div class="psw-kv"><span>次に気をつけること</span><p>'+esc(R.next)+'</p></div>';
    if(R.model)h+='<div class="psw-kv"><span>お手本の書き出し</span><p class="psw-model">'+esc(R.model)+'</p></div>';
    h+='<div class="psw-ai">AIの添削です。まちがうこともあります。</div><button type="button" class="psw-pri wide" data-act="p114lnext">次のお題で書く</button>';
  }
  var H=p114LSet().lh;
  if(H.length)h+='<details class="psw-hist"><summary>これまでの手紙（'+H.length+'）</summary>'+H.map(function(x){var T2=P114_LETTERS[x.t];return '<div><span>'+esc(x.d)+' ・ '+esc(T2?T2.t:"")+'</span><p>'+x.n+' 文 ・ 書くこと '+esc(x.c)+' ・ 直しなし '+x.ok+' 文</p></div>';}).join("")+'</details>';
  return h;
}
/* 画面：タブを3つに（もとの pswRender と同じ作りに「手紙を書く」を足す） */
pswRender=function(){
  var m=pswEl();if(!PSW.open){m.className="";m.innerHTML="";return;}
  var y=0,b0=m.querySelector(".psw-body");if(b0)y=b0.scrollTop;
  var foc=document.activeElement&&document.activeElement.id==="pswin";
  m.className="show";
  var tb=function(k,l){return '<button type="button" class="'+(PSW.tab===k?"on":"")+'" data-act="pswtab" data-val="'+k+'">'+l+'</button>';};
  m.innerHTML='<div class="psw-top"><button type="button" class="psw-x" data-act="pswclose" aria-label="閉じる">‹</button><b>話す・書く練習</b></div>'+
    '<div class="psw-tabs p114-t3" role="tablist">'+tb("say","作文で答える")+tb("write","3文作文")+tb("letter","手紙を書く")+'</div>'+
    '<div class="psw-body">'+(PSW.tab==="say"?pswSayHtml():PSW.tab==="letter"?p114LetterHtml():pswWriteHtml())+'</div>';
  var b=m.querySelector(".psw-body");if(b)b.scrollTop=y;
  var el=document.getElementById("pswin");
  if(el){el.addEventListener("input",function(){
      if(PSW.tab==="say")PSW.ans=el.value;else if(PSW.tab==="letter"){P114L.text=el.value;var c=document.getElementById("p114cnt");if(c)c.textContent="いま "+p114Sents(el.value).length+" 文";}else if(PSW.w)PSW.w.text=el.value;});
    if(foc)el.focus();}
};
/* 声で入力したとき：手紙のタブなら手紙の欄に足す */
var _p114Append=pswAppend;
pswAppend=function(t){
  if(PSW.tab!=="letter")return _p114Append(t);
  var el=document.getElementById("pswin"),cur=el?el.value:P114L.text||"";
  if(!cur.trim())t=t.replace(/^\s+/,"");P114L.text=cur+t;if(el)el.value=P114L.text;pswLive();
};
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;
  var a=el.getAttribute("data-act");if(a!=="p114lcorrect"&&a!=="p114lnext")return;
  e.stopImmediatePropagation();e.preventDefault();
  if(a==="p114lcorrect"){if(!P114L.busy)p114LCorrect();}
  else{try{if(PSW.dict&&PSW.dState!=="idle")PSW.dict.stop();}catch(_){}p114LNew();pswRender();var b=document.querySelector("#psw .psw-body");if(b)b.scrollTop=0;}
},true);
(function(){var st=document.createElement("style");st.textContent=
  '.psw-tabs.p114-t3{grid-template-columns:1fr 1fr 1fr}.psw-tabs.p114-t3 button{font-size:13px;padding:0 2px}'+
  '.p114-pts{margin:8px 0 4px;padding-left:22px;font-size:14.5px;line-height:1.6}.p114-pts li{margin:2px 0}'+
  '.p114-tip{margin-top:8px;font-size:12.5px;line-height:1.55;color:var(--muted)}.p114-tip b{color:var(--ink);font-weight:700}'+
  '.p114-in{min-height:150px}.p114-cnt{margin:4px 2px 0;font-size:12.5px;color:var(--muted);text-align:right}'+
  '.p114-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 10px}.p114-sum div{border:1px solid var(--line);border-radius:12px;background:var(--card);padding:8px 4px;text-align:center}.p114-sum b{display:block;font-size:18px}.p114-sum span{font-size:12px;color:var(--muted)}'+
  '.p114-cov{list-style:none;margin:0 0 12px;padding:0}.p114-cov li{display:flex;gap:8px;align-items:flex-start;padding:6px 0;border-bottom:1px solid var(--line);font-size:14px;line-height:1.5}.p114-cov i{font-style:normal;font-weight:800;width:18px;flex:none;text-align:center}.p114-cov li.ok i{color:#2e9e5b}.p114-cov li.ng i{color:#d9822b}.p114-cov em{display:block;font-style:normal;font-size:12.5px;color:var(--muted)}';
  document.head.appendChild(st);})();

/* ---------- 2) 休んだあとの復習の書き方 ---------- */
(function(){
  if(typeof p85Plan!=="function")return;
  var _p=p85Plan;
  p85Plan=function(){
    var items=_p.apply(this,arguments);
    try{(items||[]).forEach(function(x){
      if(!x||x.k!=="rev"||x.done)return;var n=(x.p102&&x.p102.g)||parseInt(String(x.act||"").split(":")[1],10)||0,all=p85DueIds().length+((x.p102&&x.p102.n)||0);
      if(n>0&&all>n)x.why="復習の日をすぎた言葉が "+all+" 語ありますが、今日は "+n+" 語だけで大丈夫です。残りは次の日から少しずつ、忘れかけている順に出します。";
    });}catch(_){}
    return items;
  };
})();

/* 手紙のタブで「声で答える」を押したとき：書きかけを手紙の欄に残す（もとの処理は3文作文の欄に入れてしまうため、先に受ける） */
window.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest('[data-act="pswmic"]');if(!el||PSW.tab!=="letter")return;
  e.stopImmediatePropagation();e.preventDefault();
  var d=PSW.dict;if(!d)return;
  if(PSW.dState!=="idle"){d.stop().catch(function(){});return;}
  var inp=document.getElementById("pswin");if(inp)P114L.text=inp.value;
  d.start({language:pswDictLang()}).catch(function(err){var c=err&&err.code;
    if(c==="not_granted")toast("マイクが許可されていません。キーボードのマイクか、文字で書いてください");
    else if(c==="unavailable"){PSW.dict=null;toast("この画面では声の入力が使えません。キーボードのマイクで話してください");pswRender();}});
},true);

/* ---------- 3) 100日コース：新しい3章で、前からの章の予定日がずれないように ----------
   前からの章は「新しい3章を除いた数」で1〜75日目に割り振り（今までと同じ日）、新しい3章は76・79・82日目に置く。 */
(function(){
  if(typeof p85ChDay!=="function")return;
  var NEW=["gov","modal","pos"],_d=p85ChDay;
  p85ChDay=function(i,n){
    try{var ch=p85Chs();if(n===ch.length){var k=0;NEW.forEach(function(id){if(ch.indexOf(id)>=0)k++;});
      var n0=n-k;if(k&&i>=n0)return 76+(i-n0)*3;if(k)return _d(i,n0);}}catch(_){}
    return _d(i,n);
  };
})();
