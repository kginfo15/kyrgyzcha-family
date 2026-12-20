/* ===== PHASE122：週次レポートの作り直し（2026-12-07 Yuta の要望） =====
   要望：「週次レポートは回答や苦手を徹底的に分析して、統計的に苦手を出す。何回もまちがえていればAIが特別な解説。
          何分復習できるかを答えると、その分量で文法よりやさしい週のおさらい。覚え方の提案もエビデンスつきで」
   1) 苦手の判定（統計）：
      ・材料は1問ごとの記録（phase85 の P85.log）の、その週の終わりまでの28日分。
      ・項目は「言葉（単語ごと）」と「文法（解説書の章ごと・語の形ごと）」。形の問題（f: のタグがある問題）は文法として数え、言葉には入れない。
      ・「ふつう」＝その人の全体の正答率（言葉と文法で別々）。記録が少ないうちは 80% に寄せる。
      ・項目ごとに、最初に「ふつうの正答率で4回答えた」とみなす分を足してから正答率を見積もる（ベイズ推定。少ない回数で極端な%にならない）。
      ・「ふつうより本当に低い」確からしさ（事後確率）が80%以上で、答えが3回以上・まちがいが2回以上 → 苦手。
        まちがいはあるが回数が足りない → 様子見（まだ苦手と決めない）。
      ・最近3回続けて正解なら「回復中」として順位を下げる。
   2) AIの特別解説：苦手のうち、28日でまちがいが3回以上の項目。終わった週のレポートを開いたとき、いちばん上の1つだけ自動で作る
      （1週間に1回の通信）。ほかは押したときだけ。settings.p122.ai[キー]={t,at,m}（12件まで、設定と一緒にクラウド保存）。
   3) 週のおさらい：何分できるか（5/10/15/20分、settings.p122.min）から問題数を決める（1問 約20秒：2択に答えて解説を読む時間）。
      2択だけ・自分が前にまちがえた問題と苦手な言葉から・答えるとすぐ解説、なので文法の練習よりやさしい。
      結果は settings.p122.h["週の月曜"]={d,n,ok,min}（12週分）。正答率・弱点の集計（コーチの記録）には入れない
      （やさしい2択で数字がゆがまないように。phase100 と同じ考え）。かかった時間は勉強時間（settings.p85.rt）に入る。
      最初にまちがえた言葉（もう習った言葉）は、次の復習を明日にくり上げる（記憶の強さは下げない）。
   4) 覚え方：研究で確かめられた方法だけを、項目に合わせて出す（根拠は画面の「根拠」に書いた）。
   入口：週次レポート（記録の画面・「このあと」の帯）と、「このあと」シートの「週のおさらい」の行（ロシア語版だけ。コーチの画面と同じ）。 */
var P122={open:0,view:"q",cur:null,t0:0,hid:0,hidAt:0,busy:null,week:null};
var P122_DAYS=28,P122_PRIOR=4,P122_PROB=0.8,P122_MINN=3,P122_MINMISS=2,P122_AIMISS=3,P122_SPQ=20;
function p122On(){return typeof P47_LANG==="undefined"||P47_LANG==="ru"||P47_LANG==="ky";}
function p122Set(){
  if(!settings.p122||typeof settings.p122!=="object")settings.p122={};
  var s=settings.p122;if([5,10,15,20].indexOf(s.min)<0)s.min=10;
  if(!s.ai||typeof s.ai!=="object")s.ai={};if(!s.h||typeof s.h!=="object")s.h={};
  return s;
}

/* ===== 統計の道具：ベータ分布の累積確率（正則化不完全ベータ関数、連分数で計算） ===== */
function p122LnGamma(z){
  var g=[676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
  if(z<0.5)return Math.log(Math.PI/Math.sin(Math.PI*z))-p122LnGamma(1-z);
  z-=1;var x=0.99999999999980993;for(var i=0;i<8;i++)x+=g[i]/(z+i+1);
  var t=z+7.5;return 0.5*Math.log(2*Math.PI)+(z+0.5)*Math.log(t)-t+Math.log(x);
}
function p122Cf(x,a,b){
  var MAXIT=200,EPS=3e-10,FPMIN=1e-30,qab=a+b,qap=a+1,qam=a-1,c=1,d=1-qab*x/qap;
  if(Math.abs(d)<FPMIN)d=FPMIN;d=1/d;var h=d;
  for(var m=1;m<=MAXIT;m++){var m2=2*m,aa=m*(b-m)*x/((qam+m2)*(a+m2));
    d=1+aa*d;if(Math.abs(d)<FPMIN)d=FPMIN;c=1+aa/c;if(Math.abs(c)<FPMIN)c=FPMIN;d=1/d;h*=d*c;
    aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));
    d=1+aa*d;if(Math.abs(d)<FPMIN)d=FPMIN;c=1+aa/c;if(Math.abs(c)<FPMIN)c=FPMIN;d=1/d;var del=d*c;h*=del;
    if(Math.abs(del-1)<EPS)break;}
  return h;
}
/* P(θ ≤ x)  θ〜Beta(a,b) */
function p122BetaCdf(x,a,b){
  if(x<=0)return 0;if(x>=1)return 1;
  var bt=Math.exp(p122LnGamma(a+b)-p122LnGamma(a)-p122LnGamma(b)+a*Math.log(x)+b*Math.log(1-x));
  return x<(a+1)/(a+b+2)?bt*p122Cf(x,a,b)/a:1-bt*p122Cf(1-x,b,a)/b;
}

/* ===== 1問の記録を、項目（キー）に分ける ===== */
/* "w:単語ID"（意味の問題）／"g:章ID"（解説書の章）／"f:形の名前"（生格・単数 など） */
function p122Keys(e){
  var ks=[],gram=false,tg=Array.isArray(e[5])?e[5]:(typeof e[5]==="string"&&e[5]?[e[5]]:[]);
  tg.forEach(function(g){g=String(g);
    if(/^f:/.test(g)){ks.push(g);gram=true;}
    else if(typeof p85IsCh==="function"&&p85IsCh(g)){ks.push("g:"+g);gram=true;}
  });
  /* 1問を2つの文法項目に数えない：解説書の章があれば章、なければ語の形（同じまちがいが2回出題されないように） */
  if(ks.some(function(k){return k[0]==="g";}))ks=ks.filter(function(k){return k[0]!=="f";});
  if(ks.length>1){var f0=ks.filter(function(k){return k[0]==="g";})[0]||ks[0];ks=[f0];}
  if(!gram){var id=e[2],wid=WMAP[id]?id:null;
    if(!wid){var mm=/^trki:vo:(.+)$/.exec(String(id||""));if(mm&&WMAP[mm[1]])wid=mm[1];}
    if(wid)ks.push("w:"+wid);}
  return ks;
}
function p122Name(k){
  var t=k.slice(2);
  if(k[0]==="w"){var w=WMAP[t];return w?(w.accent||w.word):t;}
  if(k[0]==="g")return (typeof p85ChName==="function"&&p85ChName(t))||t;
  return "語の形「"+t+"」";
}
function p122Kind(k){return k[0]==="w"?"言葉":"文法";}
function p122EndTs(key){var R=p85WkRange(key);return Math.min(Date.now(),R[1].getTime())/1000;}
/* その週の終わりまでの28日を集計する */
function p122Stats(key){
  var end=p122EndTs(key),from=end-P122_DAYS*86400,wk=p85WkRange(key)[0].getTime()/1000,B={},tot={w:{n:0,ok:0},g:{n:0,ok:0}};
  Object.keys(P85.log).sort().forEach(function(m){var L=P85.log[m];if(!Array.isArray(L))return;L.forEach(function(e){
    if(!Array.isArray(e)||typeof e[0]!=="number"||e[0]<from||e[0]>=end)return;
    var ks=[];try{ks=p122Keys(e);}catch(_){}
    if(ks.length){var T=tot[ks[0][0]==="w"?"w":"g"];T.n++;T.ok+=e[3]?1:0;}
    ks.forEach(function(k){
      var b=B[k]||(B[k]={k:k,n:0,ok:0,wn:0,wmiss:0,seq:[],bad:[],last:0});
      b.n++;b.ok+=e[3]?1:0;b.seq.push(e[3]?1:0);b.last=Math.max(b.last,e[0]);
      if(e[0]>=wk){b.wn++;if(!e[3])b.wmiss++;}
      if(!e[3])b.bad.push(e);
    });
  });});
  /* 「ふつう」の正答率：記録が少ないうちは 80% に寄せる（20問ぶん） */
  var base={w:(tot.w.ok+16)/(tot.w.n+20),g:(tot.g.ok+16)/(tot.g.n+20)};
  var weak=[],watch=[];
  Object.keys(B).forEach(function(k){
    /* 「ふつう」は、その項目自身を抜いた正答率（苦手な項目が基準を下げないように） */
    var T=tot[k[0]==="w"?"w":"g"],b=B[k],p0=(T.ok-b.ok+16)/(T.n-b.n+20),miss=b.n-b.ok;
    b.p0=p0;b.miss=miss;b.pct=Math.round(b.ok/b.n*100);
    var a=b.ok+P122_PRIOR*p0,bb=miss+P122_PRIOR*(1-p0);
    b.est=a/(a+bb);b.prob=p122BetaCdf(p0,a,bb);
    var l3=b.seq.slice(-3);b.rec=l3.length===3&&l3[0]&&l3[1]&&l3[2];
    b.score=b.prob*Math.max(0,p0-b.est)*(b.rec?0.4:1);
    if(b.n>=P122_MINN&&miss>=P122_MINMISS&&b.prob>=P122_PROB)weak.push(b);
    else if(miss>=1&&!b.rec&&(b.n<P122_MINN||b.prob>=0.5))watch.push(b);
  });
  weak.sort(function(a,b){return b.score-a.score;});
  watch.sort(function(a,b){return b.miss-a.miss||b.last-a.last;});
  return {weak:weak,watch:watch,base:base,tot:tot,n:tot.w.n+tot.g.n};
}

/* ===== 覚え方（研究で確かめられた方法を、項目に合わせて） ===== */
function p122Pair(b){/* 取りちがえた相手（いちばん多いもの） */
  var c={},best=null;b.bad.forEach(function(e){var x=e[7];if(!x||!x[2])return;var p=String(x[2]);if(typeof p85Plain==="function"&&p85Plain(p)===p85Plain(String(x[1]||"")))return;c[p]=(c[p]||0)+1;if(!best||c[p]>c[best])best=p;});
  return best?{p:best,n:c[best]}:null;
}
function p122Tip(b){
  var k=b.k,spell=b.bad.some(function(e){return e[7]&&/つづり|聞き取り/.test(String(e[7][3]||""));});
  if(k[0]==="w"){
    var P=p122Pair(b),w=WMAP[k.slice(2)]||{},pid=P&&typeof p85WordByText==="function"?p85WordByText(P.p):null;
    if(P)return "<b>並べて比べる</b>："+esc(w.accent||w.word||"")+"（"+esc(w.meaning||"")+"）と "+esc(P.p)+(pid&&WMAP[pid]?"（"+esc(WMAP[pid].meaning)+"）":"")+" を取りちがえています。2つを並べて、ちがいを1つ自分の言葉で言ってから、見ないでどちらか答える練習をします。";
    if(spell)return "<b>見ないで書く</b>：つづりの問題でまちがえています。見ながら書き写すより、意味を見てから<b>何も見ずに書き、答え合わせ</b>するほうが残ります。";
    return "<b>思い出してから見る</b>：答えを見る前に、意味を自分で言ってみます（声に出すなら1回で十分）。明日・3日後と、間をあけてもう一度思い出します。";
  }
  return "<b>理由を言える1文を持つ</b>：正しい例文を1回声に出して読み、「なぜこの形か」（例：в のあとで場所なので前置格）を自分に説明します。次の日、見ないでその文を言えるか試します。";
}
var P122_EVID=[
  ["◎","見ないで思い出す","読み直すより、答えを隠して思い出すほうが長く残ります。外国語の単語の実験でも、くり返し思い出す練習をした語は1週間後によく残り、読み直しだけの語は大きく減りました。","Roediger & Karpicke 2006／Karpicke & Roediger 2008（Science）／Dunlosky ほか 2013 で「効果が高い」"],
  ["◎","間をあけてくり返す","同じ回数なら、1日に10回まとめるより、日をあけて数回のほうが長く残ります。1回の中で何度もくり返した分の上乗せは、数週間で消えやすいことも分かっています。このアプリの復習の間隔は、この考えで決めています。","Cepeda ほか 2006（多数の研究のまとめ）／Rohrer ほか 2005／Dunlosky ほか 2013 で「効果が高い」"],
  ["○","声に出して読む","黙って読むより、声に出した語のほうが覚えやすくなります（プロダクション効果）。ただ、効果は中くらいで、10回読めば10倍になるわけではありません。1〜2回、意味を思いながら読めば十分です。","MacLeod ほか 2010／MacLeod & Bodner 2017"],
  ["△","書き写す","つづりを覚える助けにはなりますが、1週間後には差が消えた研究があり、意味を覚えるのには効きにくいという報告もあります。書くなら「見ないで書いて答え合わせ」にすると、思い出す練習になります。","Candry ほか 2018／Barcroft 2006"],
  ["○","混ざる2つを比べる・理由を説明する","似たもの同士を並べて練習する、なぜそうなるかを自分に説明する、は「中くらいの効果」とされています。","Dunlosky ほか 2013"],
  ["×","読み直し・線を引くだけ","やった気にはなりますが、記憶への効果は低いとされています。","Dunlosky ほか 2013"]
];
function p122EvidHtml(){
  return '<div class="p85c-wsec p122-ev"><b>覚え方：研究で分かっていること</b>'+
    '<p class="p122-p">「10回読む・10回書く」は、まとめてくり返すやり方です。研究では、<b>回数より「見ないで思い出す」ことと「日をあけること」</b>のほうが効きます。おすすめは「1回声に出して読む → 隠して言えるか試す → 明日もう一度」です。</p>'+
    '<div class="p122-evl">'+P122_EVID.map(function(r){return '<div class="p122-evr"><span class="p122-evm m'+(r[0]==="◎"?3:r[0]==="○"?2:r[0]==="△"?1:0)+'">'+r[0]+'</span><div><b>'+r[1]+'</b><p>'+r[2]+'</p></div></div>';}).join("")+'</div>'+
    '<details class="p122-src"><summary>根拠（論文）</summary><ul>'+P122_EVID.map(function(r){return '<li><b>'+r[1]+'</b>：'+r[3]+'</li>';}).join("")+'</ul><p>◎＝効果がはっきりしている　○＝効果はあるが中くらい　△＝条件しだい　×＝効果が低い。研究の多くは英語話者の大学生の実験なので、ロシア語の学習でも同じ大きさとは限りません。</p></details></div>';
}

/* ===== レポートの中身 ===== */
function p122ItemHtml(b,i,key){
  var S=p122Set(),c=S.ai[b.k],canAI=b.miss>=P122_AIMISS,h='';
  h+='<div class="p122-it"><div class="p122-ith"><span class="p122-num">'+(i+1)+'</span><div class="p122-itx"><b>'+esc(p122Name(b.k))+'</b>'+
     (b.k[0]==="w"&&WMAP[b.k.slice(2)]?'<span class="p122-mean">'+esc(WMAP[b.k.slice(2)].meaning)+'</span>':'')+
     '<em>'+p122Kind(b.k)+' ・ '+b.n+'回中 '+b.ok+'回正解（'+b.pct+'%）'+(b.wn?' ・ この週 '+b.wn+'回':'')+(b.rec?' ・ 回復中':'')+'</em>'+
     '<small>苦手の確からしさ <b>'+(b.prob>=0.995?'99%以上':Math.round(b.prob*100)+'%')+'</b>（ふつうは '+Math.round(b.p0*100)+'% 正解のところ、見積もり '+Math.round(b.est*100)+'%）</small></div></div>';
  h+='<p class="p122-tip">'+p122Tip(b)+'</p>';
  if(canAI){
    h+='<div class="p122-ai" id="p122ai-'+i+'">';
    if(c&&c.t&&P122.redo!==b.k)h+='<b>AIの特別解説</b><div class="p122-ait">'+esc(c.t).replace(/\n/g,"<br>")+'</div><small>Claude（AI）が、あなたのまちがい方を読んで書いた説明です。まちがいがあるかもしれません。</small><button type="button" class="p85c-airedo" data-act="p122ai" data-val="'+esc(b.k)+'" data-redo="1">書き直してもらう</button>';
    else h+='<button type="button" class="p47-btn" data-act="p122ai" data-val="'+esc(b.k)+'">'+(P122.busy===b.k?'AIが考えています…':'AIの特別解説を作る（まちがい '+b.miss+'回）')+'</button><p class="p122-aiw"></p>';
    h+='</div>';
  }
  if(b.k[0]==="g")h+='<button type="button" class="p122-lk" data-act="p85lec" data-val="'+esc(b.k)+'">この章のあなた専用の講義を開く ›</button>';
  return h+'</div>';
}
function p122ReportHtml(key){
  var St=p122Stats(key),S=p122Set(),h='';
  if(!St.n)return '';
  P122.week=key;
  /* 苦手 */
  h+='<div class="p85c-wsec p122-sec"><b>苦手（記録から統計で判定）</b>';
  h+='<p class="p122-p">この週の終わりまでの28日、'+St.n+'回の答えから計算しました。全体の正答率は 言葉 '+Math.round(St.base.w*100)+'%・文法 '+Math.round(St.base.g*100)+'%（これを「ふつう」とします）。</p>';
  if(!St.weak.length)h+='<div class="p122-none">今は、統計ではっきり苦手と言える項目はありません。'+(St.watch.length?'まちがえたものは下の「様子見」に入れています。':'')+'</div>';
  else h+=St.weak.slice(0,6).map(function(b,i){return p122ItemHtml(b,i,key);}).join("")+(St.weak.length>6?'<p class="p122-p">ほかに '+(St.weak.length-6)+' 項目あります（週のおさらいには入ります）。</p>':'');
  if(St.watch.length)h+='<div class="p122-watch"><b>様子見 '+St.watch.length+'</b>（まちがいはあるけれど、回数が少なく、まだ苦手とは言えないもの）<span>'+St.watch.slice(0,8).map(function(b){return esc(p122Name(b.k));}).join("、")+(St.watch.length>8?' など':'')+'</span></div>';
  h+='<details class="p122-how"><summary>苦手の決め方（くわしく）</summary>'+
     '<p>まちがいの「回数」だけで並べると、たくさん出た言葉ほど上に来てしまいます。また、2回答えて1回まちがえただけでは、たまたまかもしれません。そこで次のように決めています。</p>'+
     '<ol><li>あなたの全体の正答率を「ふつう」とします（言葉と文法は別々）。</li>'+
     '<li>項目ごとの正答率は、最初に「ふつうの正答率で4回答えた」とみなす分を足してから見積もります。回数が少ないうちは「ふつう」に近く、回数が増えるほど本当の成績に近づきます（ベイズ推定という方法です）。</li>'+
     '<li>その見積もりが「ふつうより本当に低い」確からしさを計算し、<b>80%以上</b>で、答えが<b>3回以上</b>・まちがいが<b>2回以上</b>なら「苦手」にします。</li>'+
     '<li>まちがいがあっても条件に届かないものは「様子見」。最近3回続けて正解したものは「回復中」として順位を下げます。</li>'+
     '<li>文法は、解説書の章ごとに数えます（章の分からない問題は、語の形「生格・単数」などごとに）。形を選ぶ問題は文法に入れ、言葉の成績には入れません。</li>'+
     '<li>「ふつう」は、その項目自身を除いた正答率です（苦手な項目が基準を下げないように）。</li></ol>'+
     '<p>使うのは端末とクラウドに残っている1問ごとの記録だけで、計算はアプリの中でします（通信しません）。</p></details>';
  h+='</div>';
  /* 週のおさらい */
  var done=S.h[key],thisWk=p85WkKey(),runKey=key===thisWk||key===p85ShiftKey(thisWk,-1);
  if(runKey){
    var q=Math.max(6,Math.round(S.min*60/P122_SPQ));
    h+='<div class="p85c-wsec p122-sec"><b>週のおさらい</b>'+
       '<p class="p122-p">上の苦手と、この週にまちがえた問題だけを<b>2択</b>で。答えるとすぐ解説が出ます。文法の練習より軽く、続けるための復習です。</p>'+
       '<div class="p122-lab">何分できますか？</div><div class="p122-seg" role="radiogroup" aria-label="おさらいの時間">'+[5,10,15,20].map(function(m){return '<button type="button" role="radio" aria-checked="'+(S.min===m)+'" class="'+(S.min===m?"on":"")+'" data-act="p122min" data-val="'+m+'">'+m+'分</button>';}).join("")+'</div>'+
       '<button type="button" class="p122-pri" data-act="p122start" data-val="'+key+'">始める（約'+q+'問 ・ '+S.min+'分）</button>'+
       (done?'<p class="p122-done">この週のおさらいは '+esc(done.d.slice(5).replace("-","/"))+' に済みました（'+done.n+'問中 '+done.ok+'問正解）。もう一度やってもかまいません。</p>':'')+'</div>';
  }
  h+=p122EvidHtml();
  return h;
}
/* レポートの「次の週の重点」（まちがいの回数で並べていた部分）を、統計の判定に置きかえる */
var _p122WkHtml=p85WkHtml;
p85WkHtml=function(key){
  var h=String(_p122WkHtml.apply(this,arguments));
  if(!p122On())return h;
  try{
    var add=p122ReportHtml(key);if(!add)return h;
    var i=h.indexOf('<div class="p85c-wsec"><b>次の週の重点</b>');
    if(i>=0){var j=h.indexOf('</ul></div>',i);if(j>=0){
      /* 試験のペース・学習日の行は残す（苦手の行だけ外す） */
      var sec=h.slice(i,j+11),keep=[];sec.replace(/<li>([\s\S]*?)<\/li>/g,function(m,t){if(!/^文法「|^2回以上まちがえた言葉/.test(t))keep.push(t);return m;});
      var rep=add+(keep.length?'<div class="p85c-wsec"><b>次の週</b><ul>'+keep.map(function(t){return '<li>'+t+'</li>';}).join("")+'</ul></div>':'');
      return h.slice(0,i)+rep+h.slice(j+11);}}
    var a=h.indexOf('<div class="p85c-ai" id="p85ai">');
    return a>=0?h.slice(0,a)+add+h.slice(a):h+add;
  }catch(_){return h;}
};
/* 終わった週のレポートを開いたら、いちばん上の苦手（まちがい3回以上）の特別解説を1つだけ自動で作る */
var _p122OpenWeek=p85OpenWeek;
p85OpenWeek=function(key){
  var r=_p122OpenWeek.apply(this,arguments);
  try{
    if(!p122On())return r;
    var k=P85.wkOpen;if(k!==p85ShiftKey(p85WkKey(),-1))return r;/* 自動は「先週」だけ（過去の週を開いても通信しない） */
    var St=p122Stats(k),top=St.weak.filter(function(b){return b.miss>=P122_AIMISS;})[0],S=p122Set();
    S.auto=S.auto||{};
    if(top&&!(S.ai[top.k]&&S.ai[top.k].t)&&S.auto[k]!==top.k&&!P122.busy){S.auto[k]=top.k;var ks=Object.keys(S.auto).sort();while(ks.length>8)delete S.auto[ks.shift()];setTimeout(function(){p122AI(top.k);},400);}
  }catch(_){}
  return r;
};

/* ===== AIの特別解説 ===== */
function p122Plainish(s){return String(s==null?"":s).replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim();}
async function p122AI(k,redo){
  if(P122.busy)return;
  var key=P85.wkOpen||p85WkKey(),St;try{St=p122Stats(key);}catch(_){St={weak:[],watch:[]};}var b=St.weak.concat(St.watch).filter(function(x){return x.k===k;})[0];
  var box=function(t){document.querySelectorAll("#p85sheet .p122-ai").forEach(function(el){var bt=el.querySelector('[data-val="'+k.replace(/"/g,'\\"')+'"]');if(bt){var w=el.querySelector(".p122-aiw");if(w)w.textContent=t;}});};
  if(!b){box("この項目の記録が見つかりませんでした。");return;}
  var s=null;try{s=await p55Sample();}catch(_){}
  if(!s){box("AIの解説は、Claudeのページとして開いたときに使えます。");return;}
  P122.busy=k;box("AIが考えています…（10〜30秒）");
  var seen={},mis=[];b.bad.slice().reverse().forEach(function(e){var x=e[7];if(!x)return;var id=x[0]+"|"+x[2];if(seen[id])return;seen[id]=1;if(mis.length<6)mis.push({問題文:p122Plainish(x[0]),正解:p122Plainish(x[1]),選んだ答え:p122Plainish(x[2]),メモ:p122Plainish(x[3])});});
  var data={項目:p122Name(k),種類:p122Kind(k),答えた回数:b.n,正解:b.ok,まちがえた問題:mis},vocab=[];
  if(k[0]==="w"){var w=WMAP[k.slice(2)]||{};data.言葉={語:w.accent||w.word,意味:w.meaning,説明:w.simpleExp||"",例文:w.exRu||"",例文の訳:w.exJa||""};
    mis.forEach(function(m){var id=typeof p85WordByText==="function"?p85WordByText(m.選んだ答え):null;if(id&&WMAP[id])vocab.push({語:WMAP[id].accent||WMAP[id].word,意味:WMAP[id].meaning});});
    if(vocab.length)data.取りちがえた語=vocab;}
  if(k[0]==="g"){try{var G=p85GuideParts(k.slice(2));if(G)data.解説書の要点=p122Plainish(G.easy).slice(0,700);var EX=p85GuideEx(k.slice(2));if(EX.length)data.解説書の例文=EX.map(function(e){return p122Plainish(e.ru)+"（"+p122Plainish(e.ja)+"）";});}catch(_){}}
  var lang=typeof P55_LANG_JA!=="undefined"?P55_LANG_JA:"ロシア語";
  var prompt="あなたは日本人の初心者に"+lang+"を教える先生です。次は、ある学習者が何度もまちがえている項目と、その記録です。\n"+JSON.stringify(data)+"\n\n"+
    "日本語で、この人のためだけの特別解説を書いてください。ルール：\n"+
    "1. 【何をまちがえているか】まちがい方に共通することを1〜2文で。記録にないことは推測と分かるように書く。\n"+
    "2. 【正しい答えの理由】問題ごとに、なぜ正解がその語・その形になるのかを、性（男性・女性・中性）・格（文の中の役目）・前置詞や動詞の決まりなどの理由まで書く。選んだ答えがなぜちがうのかも書く。専門用語には短い言いかえをつける。\n"+
    "3. 【見分け方】次に同じ問題が来たとき、どこを見れば正しく選べるかを1つ。\n"+
    "4. 【覚え方】上のデータにある例文の中から覚える1文を選び、「1回声に出して読む → 隠して言えるか試す → 明日もう一度」という形で勧める。何回も書く・何十回も読む、のような回数のくり返しは勧めない。\n"+
    "5. "+lang+"は、上のデータに出てくる語と文だけを使う。新しい文や単語を作らない。教科書やサイトの文を引用しない。\n"+
    "6. 見出しは【】で4つ。全体で600字くらいまで。絵文字・「！」の連発・大げさなほめ言葉は使わない。\n"+(typeof P55_SAFE==="string"?"7. "+P55_SAFE+"\n":"")+
    "前置きは書かず、解説だけを返してください。";
  try{
    var r=await s(prompt),t=String(r&&r.text||"").replace(/^#+\s*/gm,"").replace(/\*\*/g,"").trim().slice(0,1500);if(!t)throw {};
    var S=p122Set();S.ai[k]={t:t,at:Date.now(),m:b.miss};
    var ks=Object.keys(S.ai).sort(function(a,c){return (S.ai[a].at||0)-(S.ai[c].at||0);});while(ks.length>12)delete S.ai[ks.shift()];
    try{saveAll();}catch(_){}
    P122.busy=null;P122.redo=null;p122Refresh();
  }catch(e){P122.busy=null;P122.redo=null;p122Refresh();box(typeof p55ErrMsg==="function"?p55ErrMsg(e):"うまく書けませんでした。もう一度押してください。");}
}
/* 週次レポートが開いていれば、スクロール位置を保って描き直す */
function p122Refresh(){
  var pb=document.querySelector("#p85sheet .p81-pb");if(!pb||!P85.wkOpen||!document.querySelector('#p85sheet [aria-label="週次レポート"]'))return;
  var top=pb.scrollTop;pb.innerHTML=p85WkHtml(P85.wkOpen);pb.scrollTop=top;
}

/* ===== 週のおさらい（2択だけの、やさしい復習） ===== */
function p122Shuffle(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
var P122_CAT=null;
function p122Distract(id,avoid){/* 同じ分類から、意味のちがう言葉を1つ */
  if(!P122_CAT){P122_CAT={};Object.keys(WMAP).forEach(function(x){var c=WMAP[x].category||"";(P122_CAT[c]||(P122_CAT[c]=[])).push(x);});}
  var w=WMAP[id],pool=(P122_CAT[w.category||""]||[]).filter(function(x){return x!==id&&WMAP[x].meaning!==w.meaning&&(!avoid||x!==avoid);});
  if(pool.length<3)pool=Object.keys(WMAP).filter(function(x){return x!==id&&WMAP[x].meaning!==w.meaning;});
  /* 習った言葉を優先 */
  var lr=pool.filter(function(x){return progress[x]&&progress[x].status&&progress[x].status!=="new";});
  var src=lr.length>=3?lr:pool;return src[Math.floor(Math.random()*src.length)];
}
/* 1つの項目から問題を作る（最大2問） */
function p122Qs(b){
  var out=[],k=b.k;
  if(k[0]==="w"){var id=k.slice(2),w=WMAP[id];if(!w)return out;
    var P=p122Pair(b),pid=P&&typeof p85WordByText==="function"?p85WordByText(P.p):null;if(pid&&(!WMAP[pid]||WMAP[pid].meaning===w.meaning))pid=null;
    var d1=pid||p122Distract(id),d2=p122Distract(id,d1);
    out.push({t:"rj",id:id,k:k,u:k+"|rj",o:p122Shuffle([id,d1])});
    out.push({t:"jr",id:id,k:k,u:k+"|jr",o:p122Shuffle([id,pid||d2])});
    return out;}
  /* 文法：自分がまちがえた穴埋めの問題を、正解と自分が選んだ答えの2択で */
  var seen={};b.bad.slice().reverse().forEach(function(e){var x=e[7];if(!x||out.length>=2)return;
    var sen=String(x[0]||""),a=String(x[1]||""),p=String(x[2]||"");
    if(!/＿|_{2,}/.test(sen)||!a||!p)return;
    var pa=typeof p85Plain==="function"?p85Plain(a):a,pp=typeof p85Plain==="function"?p85Plain(p):p;if(pa===pp||seen[sen])return;seen[sen]=1;
    out.push({t:"g2",k:k,u:k+"|g2|"+sen,x:[sen.replace(/_{2,}/,"＿＿"),a,p,x[3]||""],o:p122Shuffle([a,p])});});
  /* まちがえた問題の文が残っていない章は、例文を1つ声に出して読む（点数はつけない） */
  if(!out.length&&k[0]==="g"){try{var EX=p85GuideEx(k.slice(2));if(EX.length){var e=EX[Math.floor(Math.random()*EX.length)];out.push({t:"rd",k:k,u:k+"|rd",ru:e.ru,ja:e.ja});}}catch(_){}}
  return out;
}
function p122Build(key,min){
  var St=p122Stats(key),need=Math.max(6,Math.round(min*60/P122_SPQ)),groups=[],used={};
  var sens={};
  var add=function(b){if(used[b.k])return;used[b.k]=1;var q=p122Qs(b).filter(function(x){if(x.t!=="g2")return true;var s0=x.x[0];if(sens[s0])return false;sens[s0]=1;return true;});if(q.length)groups.push(q);};
  St.weak.forEach(add);St.watch.forEach(add);
  /* まだ足りなければ、復習の時期が来ている言葉（2択の意味の問題）で */
  if(groups.reduce(function(s,g){return s+g.length;},0)<need){try{p85DueIds().slice(0,need).forEach(function(id){add({k:"w:"+id,bad:[],seq:[]});});}catch(_){}}
  /* 同じ項目が続かないように、1周目は各項目の1問目、2周目に2問目（間をあけて2回思い出す） */
  var q=[];[0,1].forEach(function(r){groups.forEach(function(g){if(g[r])q.push(g[r]);});});
  q=q.slice(0,need);
  return {key:key,min:min,q:q,pos:0,res:[],first:{},again:{},ans:null};
}
/* ---- 時間（phase100 と同じ数え方：問題が出てから答えるまで、最大60秒、ほかのアプリにいた時間は引く） ---- */
document.addEventListener("visibilitychange",function(){
  if(document.visibilityState==="hidden"){P122.hidAt=Date.now();}
  else if(P122.hidAt){P122.hid+=Date.now()-P122.hidAt;P122.hidAt=0;}
});
function p122Clock(){P122.t0=Date.now();P122.hid=0;P122.hidAt=document.visibilityState==="hidden"?Date.now():0;}
function p122Stop(q){
  if(!P122.t0)return 0;var now=Date.now(),hid=P122.hid+(P122.hidAt?now-P122.hidAt:0);
  var sec=Math.max(1,Math.min(60,Math.round((now-P122.t0-hid)/1000)));P122.t0=0;
  try{if(typeof P85!=="undefined"){P85.racc=(P85.racc||0)+sec;if(typeof p85SessAdd==="function")p85SessAdd(sec,q?1:0);if(P85.racc>=30&&typeof p85RtFlush==="function")p85RtFlush();}}catch(_){}
  return sec;
}
if(typeof p85Active==="function"){var _p122Active=p85Active;p85Active=function(){if(P122.open)return true;return _p122Active.apply(this,arguments);};}
function p122Tomorrow(id){/* 最初にまちがえた、もう習った言葉は、次の復習を明日にくり上げる */
  try{var p=progress[id];if(!p||p.status==="new"||!p.lastReviewed)return;var d=new Date();d.setDate(d.getDate()+1);d.setHours(4,0,0,0);var t=d.getTime();if(!p.nextReview||p.nextReview>t){p.nextReview=t;saveAll();}}catch(_){}
}
function p122Pick(i){
  var o=P122.cur;if(!o||o.ans)return;var it=o.q[o.pos];if(!it)return;
  p122Stop(true);
  var ok=it.t==="g2"?it.o[i]===it.x[1]:(it.t==="rd"?true:it.o[i]===it.id);
  o.ans={i:i,ok:ok};
  var fk=it.u;if(o.first[fk]==null){o.first[fk]=ok?1:0;o.res.push(ok?1:0);}
  if(!ok){if(it.id)p122Tomorrow(it.id);
    /* まちがえた問題は、4問あとにもう一度（1問につき1回まで） */
    if(!o.again[fk]){o.again[fk]=1;o.q.splice(Math.min(o.q.length,o.pos+4),0,it);}}
  try{if(it.t==="rj"||it.t==="jr")speak(WMAP[it.id].word);else if(it.t==="g2"){var full=it.x[0].replace(/＿+/,it.x[1]).replace(/（[^（）]*）\s*$/,"");speak(full);}}catch(_){}
  p122Render();
}
function p122Next(){
  var o=P122.cur;if(!o)return;o.ans=null;o.pos++;
  if(o.pos>=o.q.length){
    var S=p122Set(),n=o.res.length,okN=o.res.filter(function(x){return x;}).length;
    S.h[o.key]={d:todayKey(),n:n,ok:okN,min:o.min};var ks=Object.keys(S.h).sort();while(ks.length>12)delete S.h[ks.shift()];
    try{saveAll();}catch(_){}
    P122.view="done";
  }
  p122Render();
}
/* ---- 画面 ---- */
function p122El(){var m=document.getElementById("p122");if(!m){m=document.createElement("div");m.id="p122";document.body.appendChild(m);}return m;}
function p122Spk(t){return '<button type="button" class="p122-spk" data-act="p122say" data-val="'+esc(t)+'" aria-label="読み上げ"><svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg></button>';}
function p122QHtml(){
  var o=P122.cur,it=o.q[o.pos],A=o.ans,pct=Math.round(o.pos/o.q.length*100),h='',w=it.id?WMAP[it.id]:null,again=o.first[it.u]===0&&!A?'<span class="p122-again">もう一度</span>':'';
  h+='<div class="p122-prog"><span>'+(o.pos+1)+' / '+o.q.length+'</span><div class="p122-meter"><i style="width:'+pct+'%"></i></div></div><div class="p122-card">'+again;
  var opt=function(lab,i,right){var c=A?(right?" ok":(A.i===i?" ng":" dim")):"";return '<button type="button" class="p122-opt'+c+'" data-act="p122pick" data-val="'+i+'"'+(A?' disabled':'')+'>'+lab+'</button>';};
  if(it.t==="rj"){
    h+='<div class="p122-q">この意味は？</div><div class="p122-wd">'+esc(w.accent||w.word)+'</div>'+p122Spk(w.word)+'<div class="p122-opts">'+it.o.map(function(id,i){return opt(esc(WMAP[id].meaning),i,id===it.id);}).join("")+'</div>';
  }else if(it.t==="jr"){
    h+='<div class="p122-q">'+(typeof P55_LANG_JA!=="undefined"?P55_LANG_JA:"ロシア語")+'で言うと？</div><div class="p122-mn">'+esc(w.meaning)+'</div><div class="p122-opts">'+it.o.map(function(id,i){return opt(esc(WMAP[id].accent||WMAP[id].word),i,id===it.id);}).join("")+'</div>';
  }else if(it.t==="g2"){
    var m=/^([\s\S]*?)（([^（）]*)）\s*$/.exec(it.x[0]),sen=m?m[1]:it.x[0],ja=m?m[2]:"";
    h+='<div class="p122-q">'+esc(p122Name(it.k))+' ・ 前にまちがえた問題</div><div class="p122-sen">'+esc(sen).replace(/＿+/,'<span class="p122-bl">'+(A?esc(it.x[1]):'＿＿')+'</span>')+'</div>'+(ja?'<div class="p122-ja">'+esc(ja)+'</div>':'')+
       '<div class="p122-opts">'+it.o.map(function(t,i){return opt(esc(t),i,t===it.x[1]);}).join("")+'</div>';
  }else{
    h+='<div class="p122-q">'+esc(p122Name(it.k))+' ・ 例文を1回声に出して読む</div><div class="p122-sen">'+it.ru+'</div><div class="p122-ja">'+it.ja+'</div>'+p122Spk(p122Plainish(it.ru))+
       '<p class="p122-note">太字が、この文法の形です。読んだら、文を見ないで言えるか心の中で試してみてください。</p>';
  }
  if(A&&it.t!=="rd"){
    h+='<div class="p122-fb '+(A.ok?"ok":"ng")+'"><b>'+(A.ok?"○ 正解":"× ざんねん")+'</b>';
    if(it.t==="rj"||it.t==="jr"){
      h+='<p><b>'+esc(w.accent||w.word)+'</b> ＝ '+esc(w.meaning)+'</p>'+(w.simpleExp?'<small>'+esc(typeof jpEasy==="function"?jpEasy(w.simpleExp):w.simpleExp)+'</small>':'');
      var other=it.o.filter(function(x){return x!==it.id;})[0];if(other&&WMAP[other])h+='<p class="p122-oth">もう1つの '+esc(WMAP[other].accent||WMAP[other].word)+' は「'+esc(WMAP[other].meaning)+'」です。</p>';
      if(w.exRu)h+='<div class="p122-ex"><p>'+esc(w.exRu)+'</p>'+(w.exJa?'<small>'+esc(w.exJa)+'</small>':'')+p122Spk(w.exRu)+'</div>';
    }else{
      try{h+='<div class="p122-why">'+p85MistakeWhy({x:it.x})+'</div>';}catch(_){h+='<p>正解は <b>'+esc(it.x[1])+'</b> です。</p>';}
    }
    h+='</div>';
  }
  h+='</div><div class="p122-foot">'+(A||it.t==="rd"?'<button type="button" class="p122-pri" data-act="'+(it.t==="rd"&&!A?"p122read":"p122next")+'">'+(it.t==="rd"&&!A?"読んだ":(o.pos+1>=o.q.length?"おわり":"次へ"))+'</button>':'<p class="p122-hint">2つのうち、正しいほうを押してください</p>')+'</div>';
  return h;
}
function p122DoneHtml(){
  var o=P122.cur,n=o.res.length,okN=o.res.filter(function(x){return x;}).length,bad={};
  o.q.forEach(function(it){if(o.first[it.u]===0)bad[it.k]=1;});
  var h='<div class="p122-card p122-end"><div class="p122-q">おつかれさまでした</div><div class="p122-big"><b>'+n+'</b>問 ・ はじめの答えで <b>'+okN+'</b> 問正解</div>'+
    '<p class="p122-p">このおさらいの答えは正答率の記録には入れません（2択でやさしいので）。かかった時間は勉強時間に入ります。</p></div>';
  var ks=Object.keys(bad);
  if(ks.length)h+='<div class="p122-lab">まちがえたもの</div><div class="p122-list">'+ks.map(function(k){return '<div><b>'+esc(p122Name(k))+'</b><span>'+p122Kind(k)+(k[0]==="w"&&WMAP[k.slice(2)]?' ・ '+esc(WMAP[k.slice(2)].meaning):'')+'</span></div>';}).join("")+'</div>'+
    '<p class="p122-p">まちがえた言葉は、明日の復習にも出します。明日、答えを見る前に思い出せるか試すと、いちばん記憶に残ります。</p>';
  else h+='<p class="p122-p">全部できました。間をあけてまた思い出すと、さらに長く残ります。</p>';
  return h+'<button type="button" class="p122-pri" data-act="p122close">終わる</button>';
}
function p122Render(){
  var m=p122El();if(!P122.open){m.className="";m.innerHTML="";return;}
  m.className="show";
  var body=P122.view==="done"?p122DoneHtml():(P122.cur&&P122.cur.q.length?p122QHtml():'<div class="p122-card"><p class="p122-p">おさらいする問題がありません。問題を解いてまちがえたものが、ここに入ります。</p></div><button type="button" class="p122-pri" data-act="p122close">閉じる</button>');
  m.innerHTML='<div class="p122-top"><button type="button" class="p122-x" data-act="p122close" aria-label="閉じる">‹</button><b>週のおさらい</b></div><div class="p122-body'+(P122.view==="q"?" is-q":"")+'">'+body+'</div>';
  var b=m.querySelector(".p122-body");if(b)b.scrollTop=0;
  try{if(P122.view==="q"&&P122.cur&&!P122.cur.ans){p122Clock();var it=P122.cur.q[P122.cur.pos];if(it&&it.t==="rj"&&settings.ptwmute!==1)speak(WMAP[it.id].word);}}catch(_){}
  /* 解説の中のロシア語も押せるように（講義と同じしくみ） */
  try{if(typeof p72Wrap==="function"){m.querySelectorAll(".p122-why p,.p122-sen,.p122-ex p").forEach(function(e){e.classList.add("p72-gru");});p72Wrap(m);}}catch(_){}
}
function p122Open(key,min){
  key=key||p85WkKey();var S=p122Set();if(min){S.min=min;}
  try{P122.cur=p122Build(key,S.min);}catch(_){P122.cur={key:key,min:S.min,q:[],pos:0,res:[],first:{},again:{},ans:null};}P122.view="q";P122.open=1;
  try{if(typeof p85CloseExam==="function")p85CloseExam();}catch(_){}
  document.body.classList.add("p81-open");p122Render();
}
function p122Close(){
  if(P122.view==="q"&&P122.t0)p122Stop(false);
  try{if(typeof p85RtFlush==="function")p85RtFlush();}catch(_){}
  P122.open=0;P122.cur=null;document.body.classList.remove("p81-open");p122Render();try{render();}catch(_){}
}
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;
  var a=el.getAttribute("data-act"),v=el.getAttribute("data-val");
  if(!/^p122/.test(a))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(a==="p122open"){/* 「このあと」から：今週（月〜水は先週分も含む28日）でおさらい */p122Open(p85WkKey());}
  else if(a==="p122start")p122Open(v);
  else if(a==="p122min"){p122Set().min=+v;try{saveAll();}catch(_){}p122Refresh();}
  else if(a==="p122ai"){/* 書き直しでも、新しい解説ができるまで古い解説は消さない */P122.redo=el.getAttribute("data-redo")?v:null;p122Refresh();p122AI(v);}
  else if(a==="p122pick")p122Pick(+v);
  else if(a==="p122read"){p122Stop(false);var o=P122.cur;if(o){o.ans=null;}p122Next();}
  else if(a==="p122next")p122Next();
  else if(a==="p122say"){try{speak(v);}catch(_){}}
  else if(a==="p122close")p122Close();
},true);

/* ===== 「このあと」シート：「ほかのやり方」の最初に「週のおさらい」の行 ===== */
if(typeof p87PlanHtml==="function"){
  var _p122Plan=p87PlanHtml;
  p87PlanHtml=function(){
    var h=String(_p122Plan.apply(this,arguments));
    if(!p122On())return h;
    try{
      var key=p85WkKey(),S=p122Set(),St=p122Stats(key),done=S.h[key],n=St.weak.length;
      if(!St.n)return h;
      var sub=done?'今週は済み（'+done.n+'問中 '+done.ok+'問正解）':(n?'統計で出た苦手 '+n+'個から ・ 2択でやさしく ・ '+S.min+'分':'まちがえた問題から ・ 2択でやさしく ・ '+S.min+'分');
      var row='<button type="button" class="p81-row" data-act="p87go" data-val="p122open"><span class="p81-ric">'+p81Ic("loop",20)+'</span><span class="p81-rtx"><b>週のおさらい</b><small>'+sub+'</small></span><span class="p81-rgo">'+p81Ic("go",16)+'</span></button>'+
              '<button type="button" class="p81-row" data-act="p87go" data-val="p85week"><span class="p81-ric">'+p81Ic("book",20)+'</span><span class="p81-rtx"><b>週次レポート</b><small>苦手の分析・AIの特別解説・覚え方</small></span><span class="p81-rgo">'+p81Ic("go",16)+'</span></button>';
      var i=h.indexOf('ほかのやり方</div><div class="p81-box">');
      if(i>=0){i=h.indexOf('<div class="p81-box">',i)+21;return h.slice(0,i)+row+h.slice(i);}
      return h;
    }catch(_){return h;}
  };
}
/* ===== 複数の端末：settings.p122 を、クラウドの設定と足し合わせる（丸ごと上書きで消さない） ===== */
function p122Merge(a,b){
  a=(a&&typeof a==="object")?a:{};b=(b&&typeof b==="object")?b:{};var o={};
  Object.keys(a).forEach(function(k){o[k]=a[k];});Object.keys(b).forEach(function(k){o[k]=b[k];});
  var ai={};[a.ai||{},b.ai||{}].forEach(function(src){Object.keys(src).forEach(function(k){var x=src[k];if(x&&(!ai[k]||(x.at||0)>(ai[k].at||0)))ai[k]=x;});});o.ai=ai;
  var h={};[a.h||{},b.h||{}].forEach(function(src){Object.keys(src).forEach(function(k){var x=src[k];if(x&&(!h[k]||String(x.d||"")>String(h[k].d||"")))h[k]=x;});});o.h=h;
  var au={};[a.auto||{},b.auto||{}].forEach(function(src){Object.keys(src).forEach(function(k){if(src[k])au[k]=src[k];});});o.auto=au;
  return o;
}
if(typeof p85MergeSettings==="function"){var _p122MS=p85MergeSettings;p85MergeSettings=function(remote){var r=_p122MS.apply(this,arguments);try{if(remote&&remote.p122)settings.p122=p122Merge(settings.p122,remote.p122);}catch(_){}return r;};}
if(typeof p50Adopt==="function"){var _p122Ad=p50Adopt;p50Adopt=function(id,obj){var before=id==="settings"?settings.p122:null;var r=_p122Ad.apply(this,arguments);try{if(id==="settings"&&before)settings.p122=p122Merge(before,settings.p122);}catch(_){}return r;};}
/* 1問ごとの記録の画面のモード名 */
try{if(typeof P85_MODE==="object")P85_MODE.wkr="週のおさらい";}catch(_){}
/* 古いコツの文「声に出して3回読みましょう」を、研究に合わせた言い方に（講義の③） */
if(typeof p85Tips==="function"){
  var _p122Tips=p85Tips;
  p85Tips=function(){var t=_p122Tips.apply(this,arguments);try{t=t.map(function(s){return String(s).replace("声に出して3回読みましょう。","1回声に出して読み、次に文を隠して言えるか試しましょう（何回も読むより、思い出すほうが残ります）。");});}catch(_){}return t;};
}

(function(){
  var css=
  /* レポートの中 */
  '.p122-sec .p122-p,.p122-ev .p122-p{font-size:13px;line-height:1.75;margin:6px 0 8px;color:var(--ink)}'+
  '.p122-none{padding:12px;border-radius:12px;background:var(--card2);font-size:13.5px;line-height:1.7}'+
  '.p122-it{border:1px solid var(--line);border-radius:14px;background:var(--card);padding:12px;margin:8px 0}'+
  '.p122-ith{display:flex;gap:10px;align-items:flex-start}.p122-num{flex:none;width:24px;height:24px;border-radius:50%;background:var(--accent);color:#fff;font-size:12.5px;font-weight:800;display:flex;align-items:center;justify-content:center;margin-top:2px}'+
  '.p122-itx{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.p122-itx>b{font-size:17px;font-weight:800;overflow-wrap:anywhere}.p122-mean{font-size:13.5px;color:var(--ink)}'+
  '.p122-itx em{font-style:normal;font-size:12px;color:var(--muted);line-height:1.5}.p122-itx small{font-size:12px;color:var(--muted);line-height:1.5}.p122-itx small b{color:var(--ink)}'+
  '.p122-tip{margin:10px 0 0;padding:9px 11px;border-radius:10px;background:var(--card2);font-size:13px;line-height:1.7}'+
  '.p122-ai{margin-top:10px}.p122-ai>b{font-size:13.5px}.p122-ai .p47-btn{width:100%;font-size:13.5px}.p122-ait{font-size:13.5px;line-height:1.85;margin-top:6px;overflow-wrap:anywhere}.p122-ai small{display:block;font-size:11.5px;color:var(--muted);margin-top:6px}.p122-aiw{font-size:12.5px;color:var(--muted);margin:6px 0 0}'+
  '.p122-lk{display:block;margin-top:6px;border:0;background:none;color:var(--accent);font:inherit;font-size:13px;font-weight:700;padding:8px 0;min-height:40px;cursor:pointer;text-align:left}'+
  '.p122-watch{margin-top:10px;font-size:12.5px;line-height:1.7;color:var(--muted)}.p122-watch b{color:var(--ink)}.p122-watch span{display:block;color:var(--ink);font-size:13.5px}'+
  '.p122-how,.p122-src{margin-top:10px;border:1px solid var(--line);border-radius:12px;background:var(--card);padding:0 12px}.p122-how summary,.p122-src summary{min-height:44px;display:flex;align-items:center;font-size:13px;font-weight:700;cursor:pointer;color:var(--accent)}'+
  '.p122-how p,.p122-how li,.p122-src li,.p122-src p{font-size:12.5px;line-height:1.75}.p122-how ol,.p122-src ul{padding-left:20px;margin:4px 0 8px}'+
  '.p122-lab{font-size:12.5px;color:var(--muted);font-weight:700;margin:10px 2px 6px}'+
  '.p122-seg{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:3px;border:1px solid var(--line);border-radius:12px;background:var(--card)}.p122-seg button{min-height:44px;border:0;border-radius:9px;background:none;color:var(--muted);font:inherit;font-size:14px;font-weight:700;cursor:pointer}.p122-seg button.on{background:var(--accent);color:#fff}'+
  '.p122-pri{display:block;width:100%;min-height:52px;border:0;border-radius:14px;background:var(--accent);color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer;margin-top:12px}'+
  '.p122-done{font-size:12.5px;color:var(--muted);line-height:1.6;margin:8px 2px 0}'+
  '.p122-evl{display:flex;flex-direction:column;gap:8px}.p122-evr{display:flex;gap:10px;align-items:flex-start}.p122-evr b{font-size:13.5px}.p122-evr p{margin:2px 0 0;font-size:12.5px;line-height:1.7}'+
  '.p122-evm{flex:none;width:28px;height:28px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px;background:var(--card2)}.p122-evm.m3{color:var(--good,#1E9152)}.p122-evm.m2{color:#2F6FB5}.p122-evm.m1{color:#B57A08}.p122-evm.m0{color:#C2412D}'+
  /* おさらいの画面 */
  '#p122{display:none}#p122.show{display:flex;flex-direction:column;position:fixed;inset:0;z-index:213;background:var(--bg);color:var(--ink)}'+
  '.p122-top{display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 6px}.p122-top b{font-size:17px}'+
  '.p122-x{flex:none;width:40px;height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-size:24px;line-height:1;cursor:pointer}'+
  '.p122-body{flex:1;overflow-y:auto;padding:4px 16px calc(28px + env(safe-area-inset-bottom));max-width:600px;width:100%;margin:0 auto;box-sizing:border-box}.p122-body.is-q{display:flex;flex-direction:column;padding-bottom:0}'+
  '.p122-prog{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;color:var(--muted);font-variant-numeric:tabular-nums}.p122-meter{flex:1;height:6px;border-radius:3px;background:var(--card2);overflow:hidden}.p122-meter i{display:block;height:100%;background:var(--accent);border-radius:3px;transition:width .3s}'+
  '.p122-card{position:relative;flex:1;min-height:0;overflow-y:auto;border:1px solid var(--line);border-radius:18px;background:var(--card);padding:16px 14px;margin-top:12px;display:flex;flex-direction:column;align-items:center;text-align:center}.p122-end{flex:none}'+
  '.p122-again{align-self:flex-start;margin-bottom:2px;font-size:11px;font-weight:800;color:var(--accent);border:1px solid var(--accent);border-radius:99px;padding:1px 8px}'+
  '.p122-q{font-size:12.5px;font-weight:700;color:var(--muted);margin-top:6px}.p122-wd{font-size:32px;font-weight:800;line-height:1.25;margin:8px 0 6px;overflow-wrap:anywhere}.p122-mn{font-size:22px;font-weight:800;line-height:1.4;margin:8px 0 4px;overflow-wrap:anywhere}'+
  '.p122-sen{font-size:20px;font-weight:700;line-height:1.6;margin:10px 0 2px;overflow-wrap:anywhere}.p122-bl{display:inline-block;min-width:3em;border-bottom:2px solid var(--accent);color:var(--accent)}.p122-ja{font-size:13.5px;color:var(--muted);line-height:1.6;margin-bottom:6px}'+
  '.p122-spk{width:46px;height:46px;border-radius:50%;border:1px solid var(--line);background:var(--card2);color:var(--accent);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex:none}'+
  '.p122-opts{width:100%;display:grid;grid-template-columns:1fr;gap:8px;margin-top:14px}.p122-opt{min-height:54px;border-radius:14px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;font-size:17px;font-weight:700;cursor:pointer;padding:8px 12px;overflow-wrap:anywhere}'+
  '.p122-opt.ok{border-color:var(--good,#1E9152);background:var(--good,#1E9152);color:#fff}.p122-opt.ng{border-color:#C2412D;color:#C2412D}.p122-opt.dim{opacity:.55}.p122-opt[disabled]{cursor:default}'+
  '.p122-fb{width:100%;text-align:left;margin-top:14px;padding:12px;border-radius:14px;border:1.5px solid var(--line);box-sizing:border-box}.p122-fb.ok{border-color:var(--good,#1E9152)}.p122-fb.ng{border-color:#C2412D}.p122-fb>b{font-size:15px}.p122-fb.ok>b{color:var(--good,#1E9152)}.p122-fb.ng>b{color:#C2412D}'+
  '.p122-fb p{font-size:14px;line-height:1.7;margin:6px 0 0}.p122-fb small{display:block;font-size:12.5px;color:var(--muted);line-height:1.6;margin-top:2px}.p122-oth{color:var(--muted)}'+
  '.p122-ex{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:10px;padding:10px 12px;border-radius:12px;background:var(--card2)}.p122-ex p{flex:1 1 70%;margin:0!important;font-size:15px!important}.p122-ex small{flex-basis:100%;order:3}'+
  '.p122-why{margin-top:6px;font-size:13.5px;line-height:1.7}.p122-note{font-size:12.5px;color:var(--muted);line-height:1.7;margin:12px 0 0}'+
  '.p122-foot{flex:none;padding:10px 0 calc(14px + env(safe-area-inset-bottom));background:var(--bg)}.p122-foot .p122-pri{margin-top:0}.p122-hint{margin:0;text-align:center;font-size:12.5px;color:var(--muted);min-height:52px;display:flex;align-items:center;justify-content:center}'+
  '.p122-big{font-size:15px;font-weight:700;margin-top:4px}.p122-big b{font-size:28px;font-weight:800}'+
  '.p122-list{display:flex;flex-direction:column;border:1px solid var(--line);border-radius:14px;background:var(--card);overflow:hidden}.p122-list>div{display:flex;gap:8px;align-items:baseline;padding:9px 12px;border-top:1px solid var(--line);font-size:13px}.p122-list>div:first-child{border-top:0}.p122-list b{font-size:15px}.p122-list span{color:var(--muted)}'+
  '@media (max-width:350px){.p122-wd{font-size:27px}.p122-sen{font-size:18px}.p122-seg button{font-size:13px}}';
  try{var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);}catch(_){}
})();
