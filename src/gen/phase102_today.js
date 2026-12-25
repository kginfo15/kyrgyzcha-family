/* ===== Phase102：今日の分を固定して「あと何問」を見せる・最初の5分・冒険モードの表示・弱点講義で止まる不具合
   2026-12-02 Yuta の要望（音声入力）：
   1) 最初の5分：初めて開いた人に、目的（検定／会話／両方）と今のレベル、1日の時間を聞き、最初の1レッスンまで案内する
   2) 答えを押したら、その単語の音声を流す（到達テスト・今日の単語のカードに足りなかった）
   3) 閉じると今日の進捗が消えた気がする
      原因：「今日やること」の量は開くたびに計算し直していた。途中までやって閉じると「復習 20語」がまた20語と出て、
            チェックもつかないので、進んだ分が消えたように見えた。記録（1問ごとの記録）自体は消えていない。
            あわせて、画面を閉じるときのクラウド保存を強くした（保存中に閉じた場合も、終わったあともう一度保存）。
   4) 今日の量と残りをはっきり：朝いちばんに開いたときの「今日やること」を settings.p102.day に固定し、
      記録から「12 / 20語」と数える。ホームとシートに「今日の分 1/3 ・ のこり約N問」。練習中は上に小さな帯で残りを出す。
   5) シートのチェックマーク（✓）は、固定した今日の分に対して、実際に解いた数で付く。一度付いたら消えない。
   6) 冒険モード：一歩レッスンが冒険モードのときは、レッスンの上に「冒険モード中・○○の道」と出す。今日やることにも書く。
   7) 弱点講義を読んで問題を解いても「済み」にならず、ホームが同じ講義のままになることがあった。
      原因：済みの条件が「講義を開いた日＝今日」だったが、開いた日は1回目の確認が終わるまで更新されず、
            2回目以降に開いた日は今日にならなかった。また「まちがえた言葉だけ練習」で解いた言葉が別の分類だと数に入らなかった。
      直し方：講義を開いた日を毎回 settings.p102.lec に残し、講義のボタンから始めた練習は分類に関係なく数える。
   やらないこと（Yuta）：機能を隠す・減らす変更（機能の絞り込み）。
   保存：settings.p102 = {pur, lv, at, day:{d, sig, it:[…]}, lec:{d, rd:{キー:1}, pr:{キー:開始秒}}}（settings なのでクラウドにも入る） */

var P102={cur:null,ob:null};
function p102S(){if(!settings.p102||typeof settings.p102!=="object")settings.p102={};return settings.p102;}
function p102Ru(){return typeof p85On==="function"&&p85On()&&typeof p85Plan==="function";}
function p102Save(){try{saveAll();}catch(_){}}
var P102_PUR={trki:"検定（ТРКИ）",talk:"会話",both:"検定と会話"};
var P102_LV=["はじめて","少しだけ","A1くらい","A2以上"];

/* ---------- 弱点講義：開いた日と、講義から始めた練習を覚える ---------- */
function p102Lec(){var S=p102S(),t=todayKey();if(!S.lec||S.lec.d!==t)S.lec={d:t,rd:{},pr:{}};return S.lec;}
if(typeof p85OpenLec==="function"){
  var _p102OpenLec=p85OpenLec;
  p85OpenLec=function(k,keep){if(!keep&&k){p102Lec().rd[k]=1;p102Save();}return _p102OpenLec.apply(this,arguments);};
}
if(typeof p85LecGo==="function"){
  var _p102LecGo=p85LecGo;
  p85LecGo=function(v){try{var k=P85.lecOpen;if(k){var L=p102Lec();L.rd[k]=1;if(!L.pr[k])L.pr[k]=Math.floor(Date.now()/1000)-2;p102Save();}}catch(_){}return _p102LecGo.apply(this,arguments);};
}
/* 講義の確認で解く数（まちがえた言葉が少ないときは、その数まで） */
function p102LecGoal(k,recheck){
  if(recheck)return 3;
  var n=5;try{if(k[0]==="w"){var b=p85Lec(k),c=Object.keys((b&&b.ids)||{}).length;if(c)n=Math.min(5,c);}}catch(_){}
  return n;
}
function p102LecCount(k){
  var L=p102Lec(),from=L.pr[k]||0,n=0;
  try{p85TodayLog().forEach(function(e){if((from&&e[0]>=from)||p85Keys(e).indexOf(k)>=0)n++;});}catch(_){}
  return n;
}

/* ---------- 今日の分を固定する ---------- */
function p102Goal(){try{return typeof p85Goal==="function"?p85Goal():p85Set().min;}catch(_){return 30;}}
function p102Sig(){return todayKey()+"|"+p102Goal()+"|"+(p102S().pur||"")+"|"+(p102S().lv==null?"":p102S().lv);}
/* 項目ごとの量と、いま何問（何語・何レッスン）済んだか */
function p102Unit(it){
  var k=it.k,a=String(it.act||""),m;
  if(k==="rev")return {u:"語",g:+(a.split(":")[1])||parseInt(it.amt,10)||10,q:1};
  if(k==="new")return {u:"レッスン",g:it.ln||parseInt(it.amt,10)||1,q:18};
  if(k==="weak")return {u:"問",g:10,q:1};
  if(k==="weakw")return {u:"語",g:(it.ids&&it.ids.length)||parseInt(it.amt,10)||10,q:1};
  if(k==="compose")return {u:"文",g:((m=/(\d+)文/.exec(it.amt+" "+it.title))?+m[1]:10),q:1};
  if(k==="trki")return {u:"問",g:((m=/(\d+)問/.exec(it.amt+" "+it.title))?+m[1]:10),q:1};
  if(k==="test")return {u:"問",g:45,q:1};
  if(k==="lec"){var rc=/^講義の確認/.test(it.title||"");return {u:"問",g:p102LecGoal(a.slice(4),rc),q:1,lec:1,rc:rc};}
  return {u:"",g:1,q:10,bin:1};
}
function p102Count(it,U){
  var L=[];try{L=p85TodayLog();}catch(_){}
  var cnt=function(f){return L.filter(f).length;};
  var k=it.k;
  if(k==="rev")return cnt(function(e){return e[1]==="card"||e[1]==="quiz";});
  if(k==="new"){var n=0;try{n=p85LessonsToday();}catch(_){}return n;}
  if(k==="weak"){var ch=String(it.act).slice(3);return cnt(function(e){return e[1]==="gp"&&e[5]&&e[5].indexOf(ch)>=0;});}
  if(k==="weakw"){var ids=it.ids||[];return cnt(function(e){return ids.indexOf(e[2])>=0;});}
  if(k==="compose")return cnt(function(e){return e[1]==="compose";});
  if(k==="trki")return cnt(function(e){return e[1]==="trki";});
  if(k==="test")return cnt(function(e){return e[1]==="test";});
  if(k==="lec"){var key=String(it.act).slice(4);if(!U.rc&&!p102Lec().rd[key])return 0;return p102LecCount(key);}
  return 0;
}
function p102Day(base){
  var S=p102S(),sig=p102Sig(),D=S.day;
  if(!D||D.sig!==sig||!Array.isArray(D.it)||!D.it.length){
    var old=(D&&D.d===todayKey()&&Array.isArray(D.it))?D.it:[];
    D=S.day={d:todayKey(),sig:sig,it:base.map(function(x){
      var o={};Object.keys(x).forEach(function(kk){if(kk!=="done")o[kk]=x[kk];});
      /* 時間を変えて作り直したときも、済んだ項目の✓は残す */
      if(old.some(function(y){return y.k===x.k&&y.dn;}))o.dn=1;return o;})};
    p102Save();
  }
  return D;
}
/* 今日の分（固定）に、いまの進み具合をのせて返す */
function p102Apply(base){
  var D=p102Day(base),ch=false,out=[];
  D.it.forEach(function(s){
    var U=p102Unit(s),n=p102Count(s,U),cur=base.filter(function(x){return x.act===s.act;})[0]||base.filter(function(x){return x.k===s.k&&x.k!=="lec";})[0];
    var done=!!s.dn;
    if(!done){
      /* 文法書の章は、その章そのものが終わったかで見る（ほかの章で代用すると「まだ」のままになる。2026-12-25） */
      var cid=s.k==="ch"&&String(s.act).indexOf("ch:")===0?String(s.act).slice(3):"",crs=cid&&p85Crs();
      if(cid&&crs)done=p85ChDone(crs,cid);
      else if(U.bin)done=cur?!!cur.done:true;               /* 数えられない項目：元の判定。今の提案から消えた＝終わった */
      else if(U.lec)done=n>=U.g||(cur?!!cur.done:false);
      else if(s.k==="test")done=n>=U.g||!cur;           /* 到達テストを終えると提案から消える */
      else done=n>=U.g||(cur?!!cur.done&&n>0:false);
      /* 2026-12-04：復習の時期の語がもう残っていなければ済み（ほかの練習で復習した場合も。前は「あと2語」のまま終わらなかった） */
      if(!done&&s.k==="rev"){try{if(!p85DueIds().length)done=true;}catch(_){}}
      if(done){s.dn=1;ch=true;}
    }
    var o={};Object.keys(s).forEach(function(kk){o[kk]=s[kk];});
    o.done=done;o.p102={n:Math.min(n,U.g),g:U.g,u:U.u,q:U.q,bin:!!U.bin};
    /* 残りだけを始めるように（復習は残りの語数） */
    if(s.k==="rev"&&!done&&n>0)o.act="rev:"+Math.max(1,U.g-n);
    if(!U.bin&&U.u){o.amt=done?(U.g+U.u+" ・ 済み"):(n>0?(Math.min(n,U.g)+" / "+U.g+U.u+" 済み ・ あと"+(U.g-Math.min(n,U.g))+U.u):(s.amt));}
    else if(done)o.amt=(s.amt?s.amt+" ・ ":"")+"済み";
    /* 冒険モードでレッスンが進むときは、そう書いておく */
    if(s.k==="new"&&p102Adv())o.title=s.title.replace(/（冒険モード）$/,"")+"（冒険モード）";
    out.push(o);
  });
  if(ch)p102Save();
  return out;
}
/* のこりの問題数（レッスンは1つ約18問、数えられない項目は約10問として） */
function p102Left(P){var q=0,dn=0;P.forEach(function(it){var x=it.p102;if(it.done){dn++;return;}if(!x){q+=10;return;}q+=x.bin?x.q:Math.max(0,x.g-x.n)*x.q;});return {q:q,dn:dn,n:P.length};}
function p102Total(P){var q=0;P.forEach(function(it){var x=it.p102;if(!x){q+=10;return;}q+=x.bin?x.q:x.g*x.q;});return q;}

/* ---------- 目的とレベルを今日の提案に反映 ---------- */
function p102Tune(items){
  var S=p102S(),lv=S.lv,pur=S.pur;
  try{
    /* はじめて・少しだけの人に、最初から45問の到達テストは重い → 出さない（あとで記録の画面から受けられる） */
    if(lv!=null&&lv<=1)items=items.filter(function(x){return x.k!=="test";});
    var has=function(k){return items.some(function(x){return x.k===k;});};
    var crs=false;try{crs=!!(typeof p85Crs==="function"&&p85Crs());}catch(_){}
    if(!crs&&pur){
      if((pur==="talk"||pur==="both")&&!has("compose")&&items.length<4&&(lv==null||lv>=1||has("rev")))
        items.push({k:"compose",act:"compose",title:"瞬間作文（話す練習）",amt:"10文 ・ 約5分",why:"会話のために、日本語を見てすぐロシア語で言う練習です。覚えた言葉を口から出せる形にします。",done:false});
      if((pur==="trki"||pur==="both")&&lv!=null&&lv>=2&&!has("trki")&&!has("mock")&&items.length<4&&window.P86_LG)
        items.push({k:"trki",act:"trki",title:"検定の問題集 10問",amt:"10問 ・ 約5分",why:"検定を目指すので、本番と同じ形の問題に毎日少しずつ慣れていきます。",done:false});
    }
  }catch(_){}
  return items;
}
if(p102Ru()){
  var _p102Plan=p85Plan;
  p85Plan=function(){
    var base=_p102Plan.apply(this,arguments);
    try{
      base=p102Tune(base);
      /* クラウドの記録を読み終えるまでは固定しない（端末の保存が空のとき、古い量で一日が決まってしまうため） */
      if(typeof P50!=="undefined"&&P50.state==="connecting")return base;
      /* 弱点講義の「済み」を直した条件で判定 */
      base.forEach(function(it){if(it.k==="lec"){var U=p102Unit(it);if(p102Count(it,U)>=U.g)it.done=true;}});
      return p102Apply(base);
    }catch(_){return base;}
  };
}

/* ---------- 冒険モードかどうか ---------- */
function p102Adv(){try{return typeof p74Story==="function"&&p74Story()&&!!p74Path();}catch(_){return false;}}

/* ---------- ホーム：今日の分のまとめ ---------- */
function p102SumHtml(P,cls){
  if(!P||!P.length)return "";
  var L=p102Left(P),tot=p102Total(P),per=20;try{per=p85SecPerQ();}catch(_){}
  var dots=P.map(function(it){return '<i class="'+(it.done?"on":"")+'"></i>';}).join("");
  var txt=L.dn>=L.n?'今日の分は全部できました':'のこり 約'+L.q+'問'+(L.q?' ・ 約'+Math.max(1,Math.round(L.q*per/60))+'分':'');
  return '<div class="p102-sum '+(cls||"")+'"><span class="p102-dots" aria-hidden="true">'+dots+'</span><b>今日の分 '+L.dn+' / '+L.n+'</b><span>'+txt+'</span></div>';
}
if(typeof p87Main==="function"&&p102Ru()){
  var _p102Main=p87Main;
  p87Main=function(){
    var h=String(_p102Main.apply(this,arguments));
    try{var P=p85Plan();var i=h.indexOf('<div class="p87-next">');if(i>=0)h=h.slice(0,i)+p102SumHtml(P,"in-main")+h.slice(i);}catch(_){}
    return h;
  };
}
if(typeof p85HomeHtml==="function"&&p102Ru()){
  var _p102HH=p85HomeHtml;
  p85HomeHtml=function(){
    var h=String(_p102HH.apply(this,arguments));
    try{var P=p85Plan(),i=h.indexOf('<div class="p81-box">');
      if(i>=0)h=h.slice(0,i)+p102SumHtml(P,"in-sheet")+h.slice(i);
      /* 項目ごとの細い進みぐあいの棒 */
      P.forEach(function(it){var x=it.p102;if(!x||x.bin||it.done||!x.n)return;var pct=Math.round(x.n/x.g*100);
        h=h.replace('data-val="'+esc(it.act)+'"><span class="p85c-num">','data-val="'+esc(it.act)+'" style="--p102:'+pct+'%"><span class="p85c-num">');});
      /* 目的の選び直しは 2026-12-03 から「設定」だけに移した（Yuta：一度選んだら設定からしか変えない） */
    }catch(_){}
    return h;
  };
}
/* 「始める」で今日の項目を始めたら覚えておく（練習中の帯に使う） */
if(typeof p85Go==="function"&&p102Ru()){
  var _p102Go=p85Go;
  p85Go=function(v){try{var P=p85Plan(),i=P.map(function(x){return x.act;}).indexOf(v);if(i>=0)P102.cur={act:v,k:P[i].k,i:i,at:Date.now()};}catch(_){}return _p102Go.apply(this,arguments);};
}

/* ---------- 練習中の帯：「今日の分 ②/3 ・ 復習 あと8語」 ---------- */
function p102Bar(){
  var el=document.getElementById("p102bar");
  var on=false,txt="";
  try{
    var l7=document.getElementById("p71"),l7on=l7&&/show/.test(l7.className),home=ui.bnav==="home"&&!ui.learnOpen&&!l7on;
    if(P102.cur&&p102Ru()&&!home&&typeof p85Active==="function"&&p85Active()){
      if(!P102.pc||Date.now()-P102.pc.t>2500)P102.pc={t:Date.now(),P:p85Plan()};var P=P102.pc.P,it=P.filter(function(x){return x.k===P102.cur.k;})[0];
      if(it){var x=it.p102,i=P.indexOf(it),nm=it.title.replace(/（.*?）/g,"").replace(/^忘れかけた言葉の/,"").replace(/^新しい言葉の/,"新しい言葉 ");
        var rest=it.done?'この項目は終わりました ・ やめるとホームで次へ':(x&&!x.bin?'あと'+(x.g-x.n)+x.u+'（'+x.n+'/'+x.g+'）':'');
        txt='<b>今日の分 '+(i+1)+'/'+P.length+'</b><span>'+esc(nm)+(rest?' ・ '+rest:'')+'</span>';
        if(p102Adv()&&it.k==="new")txt+='<em>冒険モード</em>';
        on=true;}
    }else if(P102.cur&&Date.now()-P102.cur.at>3000)P102.cur=null;
  }catch(_){}
  if(!on){if(el)el.className="";var r0=document.querySelector("#main .p102-inl");if(r0)r0.remove();return;}
  if(!el){el=document.createElement("div");el.id="p102bar";el.setAttribute("role","status");document.body.appendChild(el);}
  var lm=document.getElementById("p71"),inL=lm&&/show/.test(lm.className)&&typeof P71!=="undefined"&&P71&&!P71.fin;
  if(inL){el.className="";var sm=lm.querySelector(".p71-meta small");if(sm&&!sm.querySelector(".p102-tl")){var it2=document.createElement("b");it2.className="p102-tl";it2.textContent=" ・ 今日の分 "+(txt.match(/今日の分 ([^<]+)/)||["",""])[1];sm.appendChild(it2);}return;}
  /* 問題の画面（#main）の中、上の帯のすぐ下に1行で出す（浮かせると上の帯と重なるため） */
  el.className="";var mn=document.getElementById("main");
  if(mn&&mn.offsetParent!==null){var row=mn.querySelector(".p102-inl");
    if(!row){row=document.createElement("div");row.className="p102-inl";row.setAttribute("role","status");var hd=mn.querySelector(".p52-top,.p51-head");if(hd&&hd.parentNode)hd.parentNode.insertBefore(row,hd.nextSibling);else mn.insertBefore(row,mn.firstChild);}
    if(row.innerHTML!==txt)row.innerHTML=txt;}
}
setInterval(p102Bar,1000);

/* ---------- 冒険モードの一歩レッスン：上に「冒険モード中」 ---------- */
function p102AdvIns(){
  try{var m=document.getElementById("p71");
    if(m&&typeof P71!=="undefined"&&P71&&!P71.fav&&p102Adv()&&!m.querySelector(".p102-adv")){var top=m.querySelector(".p71-top");
      if(top){var P=p74Path();top.insertAdjacentHTML("afterend",'<div class="p102-adv" style="--pc:'+esc(P.color||"#C0392B")+'"><b>冒険モード中</b><span>'+esc(P.name)+' ・ 結果で敵と戦います</span><button type="button" data-act="p102advwhy">これは？</button></div>');}}
  }catch(_){}
}
if(typeof p71Render==="function"){
  var _p102R71=p71Render;
  p71Render=function(){var r=_p102R71.apply(this,arguments);p102AdvIns();return r;};
}
setInterval(p102AdvIns,700);
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest('[data-act="p102advwhy"]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
  toast("「冒険」の道を選んでいるので、レッスンの結果で敵と戦う形になります。ふつうのレッスンにするには、ホームの「冒険」→「ストーリーなしにする」。");
},true);

/* ---------- 答えを押したら単語の音声（足りなかった画面） ---------- */
/* 到達テスト：語彙の問題は、答えたときに問題の言葉（意味を選ぶ）か、選んだロシア語（ロシア語を選ぶ）を読む。
   正解かどうかは読み上げでは分からないようにする（テストなので） */
window.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest('[data-act="p58pick"]');if(!el)return;
  try{var T=ui.p58;if(!T||T.done)return;var it=T.items[T.pos],v=+el.getAttribute("data-val"),nx=T.items[T.pos+1];
    if(!it||it.kind!=="vocab")return;if(nx&&nx.kind==="read"&&nx.mode==="listen")return;/* 次の聞き取り問題の音と重ならないように */
    var w=it.mode==="meaning"?WMAP[it.id]:(v>=0?WMAP[it.opts[v]]:null);if(w)setTimeout(function(){try{speak(w.accent||w.word);}catch(_){}},30);}catch(_){}
},true);
/* 今日の単語のカード：「答えを見る」を押したら、どちらの向きでも言葉を読む */
window.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest('[data-act="ptwflip"]');if(!el)return;
  try{if(settings.ptwmute===1)return;var it=PTW.cur.q[PTW.cur.pos];if(it&&it[1]!=="jr"){var w=ptwW(it[0]);setTimeout(function(){ptwSay(ptwWord(w));},30);}}catch(_){}
},true);

/* ---------- 閉じるときの保存を強く ---------- */
if(typeof p50Flush==="function"){
  var _p102Flush=p50Flush;
  p50Flush=async function(){
    if(P50.busy){P50.again=1;return;}                  /* 保存の途中に閉じたら、終わったあともう一度 */
    await _p102Flush.apply(this,arguments);
    if(P50.again){P50.again=0;await _p102Flush.apply(this,arguments);}
  };
  window.addEventListener("pagehide",function(){try{p50Flush();}catch(_){}});
  document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden"){try{p85SaveLocal();}catch(_){}try{if(P50.coll)p50Flush();}catch(_){}}});
}

/* ---------- 最初の5分：目的・レベル・時間 → 最初のレッスン ---------- */
function p102ObHtml(){
  var O=P102.ob,st=O.step,S=p102S(),h='<div class="p102-ob"><div class="p102-obin">';
  var dots='<div class="p102-obdots">'+[0,1,2,3].map(function(i){return '<i class="'+(i===st?"on":(i<st?"did":""))+'"></i>';}).join("")+'</div>';
  var back=st>0?'<button type="button" class="p102-obback" data-act="p102ob" data-val="back">‹ もどる</button>':(O.re?'<button type="button" class="p102-obback" data-act="p102ob" data-val="close">‹ とじる</button>':'<span></span>');
  h+='<div class="p102-obtop">'+back+dots+(O.re?'<span></span>':'<button type="button" class="p102-obskip" data-act="p102ob" data-val="skip">あとで</button>')+'</div>';
  var opt=function(val,ic,t,s,on){return '<button type="button" class="p102-opt'+(on?" on":"")+'" data-act="p102ob" data-val="'+val+'">'+(ic?'<span class="p102-oic">'+ic+'</span>':'')+'<span class="p102-otx"><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</span></button>';};
  if(st===0){
    h+='<p class="p102-obk">ようこそ</p><h2>何のためにロシア語を学びますか？</h2><p class="p102-obl">選んだ目的に合わせて、毎日の練習を組み立てます。あとから「設定」でいつでも変えられます。</p>';
    var pic=(typeof P85_PIC==="object")?P85_PIC:{};
    h+=opt("pur:trki",pic.trki,"検定（ТРКИ）に合格したい","本番と同じ形の問題と、合格までの計画",O.pur==="trki")+opt("pur:talk",pic.talk,"会話ができるようになりたい","日本語を見てすぐ言う練習・AIとの会話",O.pur==="talk")+opt("pur:both",pic.both,"両方","検定の問題と話す練習を少しずつ",O.pur==="both");
  }else if(st===1){
    h+='<p class="p102-obk">今のレベル</p><h2>ロシア語はどのくらい知っていますか？</h2><p class="p102-obl">だいたいで大丈夫です。最初の練習の選び方が変わります。</p>';
    h+=opt("lv:0","","はじめて","ロシア語の文字もまだ読めない",O.lv===0)+opt("lv:1","","少しだけ","あいさつや、いくつかの単語なら分かる",O.lv===1)+opt("lv:2","","A1くらい","自己紹介や簡単な文が分かる",O.lv===2)+opt("lv:3","","A2以上","日常の話題なら、ゆっくり読める",O.lv===3);
  }else if(st===2){
    h+='<p class="p102-obk">1日の時間</p><h2>1日に何分くらいできますか？</h2><p class="p102-obl">「今日やること」の量をこの時間に合わせます。ホームでいつでも変えられます。</p>';
    [[15,"15分","通勤や休み時間に"],[30,"30分","しっかり毎日"],[60,"60分","短い期間で伸ばしたい"]].forEach(function(r){h+=opt("min:"+r[0],"",r[1],r[2],O.min===r[0]);});
  }else{
    var first=O.lv<=1,talk=O.pur!=="trki",trki=O.pur!=="talk";
    h+='<p class="p102-obk">あなたの始め方</p><h2>最初の1レッスンから始めましょう</h2>';
    h+='<div class="p102-plan"><div><span>1</span><p><b>新しい言葉のレッスン（約7分）</b>あいさつの言葉を絵と音で覚えて、すぐ問題で確かめます。</p></div>'+
      '<div><span>2</span><p><b>毎日「今日やること」を上から順に</b>1日 '+O.min+'分ぶんの量が出ます。ホームに「今日の分 1/3 ・ のこり約○問」と出るので、終わりが分かります。</p></div>'+
      '<div><span>3</span><p><b>'+(talk&&trki?'検定の問題と話す練習':(talk?'話す練習（瞬間作文・AI会話）':'検定の問題（ТРКИ）'))+'</b>'+(first?'言葉が少したまったら、今日やることに入ってきます。':'今日やることに入ります。')+'</p></div></div>';
    h+='<button type="button" class="p102-cta" data-act="p102ob" data-val="go">最初のレッスンを始める</button>';
    if(!first)h+='<button type="button" class="p102-sub" data-act="p102ob" data-val="test">先に到達テストで実力を確かめる（約15分）</button>';
    h+='<button type="button" class="p102-sub" data-act="p102ob" data-val="home">ホームを見てから始める</button>';
  }
  return h+'</div></div>';
}
function p102ObShow(){var m=document.getElementById("p102onb");if(!m){m=document.createElement("div");m.id="p102onb";document.body.appendChild(m);}
  if(!P102.ob){m.className="";m.innerHTML="";return;}m.innerHTML=p102ObHtml();m.className="show";var b=m.querySelector(".p102-obin");if(b)b.scrollTop=0;}
function p102ObOpen(re){var S=p102S(),mn=30;try{mn=p85Set().min;}catch(_){}P102.ob={step:0,re:!!re,pur:S.pur||null,lv:S.lv==null?null:S.lv,min:mn};p102ObShow();}
function p102ObEnd(){
  var O=P102.ob,S=p102S();if(!O)return;
  if(O.pur)S.pur=O.pur;if(O.lv!=null)S.lv=O.lv;S.at=S.at||Date.now();S.asked=1;try{lset(P102_ASKED,true);}catch(_){}
  try{if(O.min)p85Set().min=O.min;}catch(_){}
  try{var c=typeof p85Crs==="function"&&p85Crs();if(c&&O.pur)c.pur=O.pur;}catch(_){}
  settings.p83Onb=1;try{lset(K.onb,true);}catch(_){}
  P102.ob=null;p102ObShow();p102Save();
}
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest('[data-act="p102ob"],[data-act="p102pur"]');if(!el)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(el.getAttribute("data-act")==="p102pur"){try{if(typeof p87Close==="function")p87Close();}catch(_){}p102ObOpen(true);return;}
  var O=P102.ob;if(!O)return;var v=el.getAttribute("data-val")||"",kv=v.split(":");
  if(v==="back"){O.step=Math.max(0,O.step-1);p102ObShow();return;}
  if(v==="close"){P102.ob=null;p102ObShow();return;}
  if(v==="skip"){O.pur=O.pur||null;p102ObEnd();try{render();}catch(_){}return;}
  if(kv[0]==="pur"){O.pur=kv[1];O.step=1;p102ObShow();return;}
  if(kv[0]==="lv"){O.lv=+kv[1];O.step=2;p102ObShow();return;}
  if(kv[0]==="min"){O.min=+kv[1];
    if(O.re){p102ObEnd();try{render();}catch(_){}toast("目的と時間を変えました。今日やることを作り直しました");return;}
    O.step=3;p102ObShow();return;}
  if(v==="go"){p102ObEnd();try{render();}catch(_){}try{P102.cur=null;var P=p85Plan(),it=P.filter(function(x){return x.k==="new";})[0];if(it)p85Go(it.act);else p71Start();}catch(_){try{p71Start();}catch(__){}}return;}
  if(v==="test"){p102ObEnd();try{p58Start(O.lv>=3?"A2":"A1");}catch(_){}return;}
  if(v==="home"){p102ObEnd();try{render();}catch(_){}return;}
},true);
/* 「設定」に「学ぶ目的」の行を出す（2026-12-03：選び直しはここからだけ） */
if(typeof renderSettings==="function"){var _p102Set=renderSettings;renderSettings=function(embed){
  var h=String(_p102Set.apply(this,arguments));if(embed||!p102Ru())return h;
  try{var S=p102S(),mn=30;try{mn=p85Set().min;}catch(_){}
    var row='<div class="p96-grp p102-setg"><div class="p60-dirl">学ぶ目的</div>'+
      '<button type="button" class="p102-pur p102-setrow" data-act="p102pur"><span>目的</span><b>'+(S.pur?P102_PUR[S.pur]:'まだ選んでいません')+(S.lv!=null?' ・ '+P102_LV[S.lv]:'')+' ・ 1日'+mn+'分</b><em>変える ›</em></button></div>';
    var i=h.indexOf('<div class="p96-head">');
    if(i>=0){var j=h.indexOf('</div>',h.indexOf('</b>',i))+6;h=h.slice(0,j)+row+h.slice(j);}else h=row+h;
  }catch(_){}
  return h;};}
/* 初めての人（学習記録なし）は、元の説明スライドの代わりにこの案内を出す */
if(typeof renderOnboardHost==="function"){
  var _p102Onb=renderOnboardHost;
  renderOnboardHost=function(){
    var r=_p102Onb.apply(this,arguments);
    try{if(p102Ru()){var host=document.getElementById("onboardHost");
      if(host&&host.innerHTML.trim()){host.innerHTML="";
        /* 目的をもう選んでいる人（端末の印が消えただけ）には出さない。クラウドを読み終えるまでは判断しない */
        if(p102Chosen()){settings.p83Onb=1;try{lset(K.onb,true);}catch(_){}}
        else if(!P102.ob&&p102CloudReady())p102ObOpen(false);}}}catch(_){}
    return r;
  };
}
/* 前から使っている人：目的をまだ選んでいなければ、一度だけ聞く（「あとで」でも二度は聞かない）
   2026-12-03 Yuta「開くたびに学びたいことの項目が出てくるときがある」→ 原因と直し方：
   ・クラウドの設定を読み込むと settings.p102 は新しい入れ物に置きかわる。前は読み込む前の古い入れ物（S）を見ていたので、
     クラウドには目的が保存されていても「まだ選んでいない」と判断して出していた。「聞いた」印も古い入れ物に書いて消えていた。
     → 判定のたびに p102S() で今の入れ物を見る。
   ・クラウドの読み込みが12秒を過ぎて失敗扱いになったときも、空の端末データで判断して出していた。
     → クラウドを読み終えたとき（またはクラウドを使わない環境）だけ判断する。
   ・念のため「聞いた・選んだ」印を端末にも残し、どちらかにあれば二度と自動では出さない。変更は設定の「学ぶ目的」から。 */
var P102_ASKED=K.set+"_p102asked";
function p102CloudReady(){if(typeof P50==="undefined")return true;
  if(P50.state==="cloud")return true;
  return P50.state==="local"&&!P50.err;}             /* クラウドを使わない環境（ログインなし等）。接続失敗のときは判断しない */
function p102Chosen(){var S=p102S();return !!(S.pur||S.asked||lget(K.set+"_p102asked",false));}
setTimeout(function(){
  try{if(!p102Ru())return;var n=0;
    var wait=function(){
      if(typeof P50!=="undefined"&&(P50.state==="connecting"||!p102CloudReady())){if(++n<60)setTimeout(wait,1000);return;}
      if(p102Chosen()||P102.ob)return;if(!(settings.p83Onb||(typeof p83HasData==="function"&&p83HasData())))return;
      p102S().asked=1;try{lset(P102_ASKED,true);}catch(_){}p102Save();p102ObOpen(true);};
    setTimeout(wait,1500);
  }catch(_){}
},0);

(function(){
  var css=
  '.p102-sum{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--muted);margin:10px 0 2px}.p102-sum b{color:var(--ink);font-size:13px;font-weight:800}'+
  '.p102-sum.in-sheet{margin:0 2px 8px}.p102-dots{display:inline-flex;gap:4px}.p102-dots i{width:9px;height:9px;border-radius:50%;border:1.5px solid var(--accent);box-sizing:border-box}.p102-dots i.on{background:var(--accent)}'+
  '.p85c-it[style*="--p102"]{background:linear-gradient(90deg,color-mix(in srgb,var(--accent) 12%,transparent) var(--p102),transparent var(--p102))}'+
  '.p102-pur{display:flex;align-items:center;gap:8px;width:100%;margin-top:10px;padding:12px 14px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;text-align:left;cursor:pointer;min-height:48px}.p102-pur *{pointer-events:none}'+
  '.p102-pur span{font-size:12px;color:var(--muted);flex:0 0 auto}.p102-pur b{flex:1;min-width:0;font-size:13.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.p102-pur em{font-style:normal;font-size:12.5px;font-weight:700;color:var(--accent);flex:0 0 auto}'+
  '.p102-setg .p102-pur{margin-top:0}.p102-setrow b{white-space:normal}'+
  '.p102-tl{font-weight:800;color:var(--accent)}.p102-inl{display:flex;align-items:center;gap:8px;margin:0 0 10px;padding:7px 12px;border-radius:12px;border:1px solid var(--line);background:var(--card);font-size:12.5px;color:var(--muted);min-width:0}.p102-inl b{color:var(--accent);font-weight:800;flex:0 0 auto}.p102-inl span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.p102-inl em{font-style:normal;font-weight:800;color:#fff;background:#C0392B;border-radius:999px;padding:1px 8px;font-size:11px}#p102bar{position:fixed;left:50%;top:calc(4px + env(safe-area-inset-top));transform:translate(-50%,-160%);z-index:150;display:flex;align-items:center;gap:8px;max-width:calc(100vw - 24px);box-sizing:border-box;padding:6px 12px;border-radius:999px;background:var(--card,#fff);border:1px solid var(--line,#ddd);box-shadow:0 6px 18px -10px rgba(0,0,0,.5);font-size:12px;color:var(--muted,#777);pointer-events:none;transition:transform .3s;white-space:nowrap}'+
  '#p102bar.show{transform:translate(-50%,0)}#p102bar b{color:var(--accent,#0a84ff);font-weight:800}#p102bar span{overflow:hidden;text-overflow:ellipsis}#p102bar em{font-style:normal;font-weight:800;color:#fff;background:#C0392B;border-radius:999px;padding:1px 8px;font-size:11px}'+
  '.p102-adv{display:flex;align-items:center;gap:8px;margin:8px 16px 0;padding:7px 10px 7px 12px;border-radius:12px;border:1.5px solid var(--pc);background:color-mix(in srgb,var(--pc) 12%,transparent);font-size:12.5px;color:var(--ink)}'+
  '.p102-adv b{color:var(--pc);font-weight:800;flex:0 0 auto}.p102-adv span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--muted)}.p102-adv button{flex:0 0 auto;border:0;background:none;color:var(--accent);font:inherit;font-size:12px;font-weight:700;min-height:32px;padding:0 4px;cursor:pointer}'+
  '#p102onb{display:none}#p102onb.show{display:block;position:fixed;inset:0;z-index:320;background:var(--bg,#fff);color:var(--ink)}'+
  '.p102-ob{height:100%;display:flex;justify-content:center}.p102-obin{width:100%;max-width:520px;box-sizing:border-box;height:100%;overflow-y:auto;padding:calc(env(safe-area-inset-top) + 10px) 16px calc(env(safe-area-inset-bottom) + 24px)}'+
  '.p102-obtop{display:flex;align-items:center;justify-content:space-between;min-height:44px;margin-bottom:14px}.p102-obback,.p102-obskip{border:0;background:none;color:var(--muted);font:inherit;font-size:14px;font-weight:700;min-height:44px;padding:0 4px;cursor:pointer}'+
  '.p102-obdots{display:flex;gap:6px}.p102-obdots i{width:8px;height:8px;border-radius:99px;background:var(--line)}.p102-obdots i.did{background:color-mix(in srgb,var(--accent) 45%,transparent)}.p102-obdots i.on{width:22px;background:var(--accent)}'+
  '.p102-obk{margin:0;font-size:13px;font-weight:800;color:var(--accent)}.p102-ob h2{margin:6px 0 8px;font-size:22px;line-height:1.4;font-weight:800}.p102-obl{margin:0 0 18px;font-size:14px;line-height:1.7;color:var(--muted)}'+
  '.p102-opt{display:flex;align-items:center;gap:12px;width:100%;margin-bottom:10px;padding:14px;border-radius:16px;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font:inherit;text-align:left;cursor:pointer;min-height:64px}.p102-opt *{pointer-events:none}'+
  '.p102-opt.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 10%,var(--card))}.p102-oic{flex:0 0 40px;height:40px;border-radius:12px;background:var(--bg);display:flex;align-items:center;justify-content:center}'+
  '.p102-otx{display:flex;flex-direction:column;gap:2px;min-width:0}.p102-otx b{font-size:16px;font-weight:800}.p102-otx small{font-size:13px;color:var(--muted);line-height:1.5}'+
  '.p102-plan{display:flex;flex-direction:column;gap:10px;margin:14px 0 20px}.p102-plan>div{display:flex;gap:12px;padding:12px 14px;border-radius:14px;border:1px solid var(--line);background:var(--card)}'+
  '.p102-plan span{flex:0 0 26px;height:26px;border-radius:50%;background:var(--accent);color:#fff;font-weight:800;font-size:13px;display:flex;align-items:center;justify-content:center}.p102-plan p{margin:0;font-size:13.5px;line-height:1.65;color:var(--muted)}.p102-plan p b{display:block;color:var(--ink);font-size:15px}'+
  '.p102-cta{display:block;width:100%;min-height:54px;border:0;border-radius:16px;background:var(--accent);color:#fff;font:inherit;font-size:16px;font-weight:800;cursor:pointer}'+
  '.p102-sub{display:block;width:100%;min-height:48px;margin-top:8px;border:1px solid var(--line);border-radius:14px;background:none;color:var(--ink);font:inherit;font-size:14px;font-weight:700;cursor:pointer}';
  try{var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);}catch(_){}
})();
/* 画面を描き直したら、すぐ「今日の分」の行も入れ直す（1秒待つと一瞬消えて見えるため） */
(function(){var _r=render;render=function(){var o=_r.apply(this,arguments);try{p102Bar();}catch(_){}return o;};})();
