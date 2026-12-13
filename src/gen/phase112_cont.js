/* ===== Phase112：続けやすさ（2026-12-04 Yuta「改訂しといて」） =====
   点検（スマホ幅で1日目・翌日・5日休んだ後を動かした）で見つかったことの直しと、続けやすくする3つの案。
   直したこと（ほかのファイル）：
   ・phase85：復習の量を「復習の時期の語」より多くしない（5語に満たない日に「あと2語」が残り、今日の分が終わらなかった）
   ・phase102：復習の時期の語がもう残っていなければ、復習の項目は済み。最初の案内の「このあと」を「設定」に
   ・phase71/72：今日の分がある言語（ロシア語版）では、古い「1日20問」のお祝いを出さない
   ・phase87/89/91：連続日数は、きのうまでに勉強していなければ 0 と表示（前は休んだあとも古い数が出ていた）
   このファイル：
   1) 毎日、終わりが来る：レッスンと単語の練習のあとに「次へ：○○（今日の分 2/3）」。全部済んだら静かな知らせを1回。
      音を出せない日は、リスニングを「今日はとばす」。
   2) 休んだあと：2日以上空いた日は「◯日ぶり」と書き、その日の量を少なめ（いつもの半分くらい）に。
      連続日数の横に「7日で◯日」（1日休んでも、それまでの分が0にならない数）。
   3) 毎日開くきっかけ：設定の「毎日の勉強をカレンダーに入れる」で、毎日くり返す予定（.ics）を保存。iPhone のカレンダーが時間に知らせる。
   保存：settings.p112 = {cd:今日の分の知らせを出した日, lt:量を少なめにした日, cal:{t:"07:00"}}（settings なのでクラウドにも入る）
   キルギス語版（今日の分なし）：2) の「◯日ぶり」と「7日で◯日」、3) のカレンダー、連続日数の直しが入る。 */

function p112S(){if(!settings.p112||typeof settings.p112!=="object")settings.p112={};return settings.p112;}
function p112Ru(){return typeof p102Ru==="function"&&p102Ru();}
function p112Save(){try{saveAll();}catch(_){}}
function p112DiffDays(a,b){var x=new Date(a+"T00:00:00"),y=new Date(b+"T00:00:00");return Math.round((y-x)/86400000);}

/* ---------- 勉強した日（1問ごとの記録と、日ごとの記録から） ---------- */
var P112_DC={sig:"",o:{}};
function p112Days(){
  var sig="";try{Object.keys(P85.log||{}).forEach(function(m){sig+=m+(P85.log[m]||[]).length;});}catch(_){}
  try{sig+="|"+Object.keys(appHist.days||{}).length+"|"+((appHist.streak&&appHist.streak.last)||"");}catch(_){}
  if(sig===P112_DC.sig)return P112_DC.o;
  var o={};
  try{Object.keys(P85.log||{}).forEach(function(m){(P85.log[m]||[]).forEach(function(e){o[todayKey(new Date(e[0]*1000))]=1;});});}catch(_){}
  try{Object.keys(appHist.days||{}).forEach(function(k){var r=appHist.days[k];if(r&&((r.learned||0)+(r.reviewed||0)+(r.studySeconds||0)+(r.composeCount||0)+(r.n||0))>0)o[k]=1;});}catch(_){}
  try{if(appHist.streak&&appHist.streak.last)o[appHist.streak.last]=1;}catch(_){}
  P112_DC={sig:sig,o:o};return o;
}
/* この7日（今日をふくむ）で勉強した日の数 */
function p112Week(){var o=p112Days(),n=0;for(var i=0;i<7;i++){var d=new Date();d.setDate(d.getDate()-i);if(o[todayKey(d)])n++;}return n;}
/* 今日より前で、いちばん最近に勉強した日から何日たったか（なければ 0） */
function p112Gap(){var o=p112Days(),t=todayKey(),last="";Object.keys(o).forEach(function(k){if(k<t&&k>last)last=k;});return last?p112DiffDays(last,t):0;}
function p112StudiedToday(){return !!p112Days()[todayKey()];}
/* 表示用の連続日数：きのうまでに勉強していなければ 0（おやすみ券で守れる日数なら、そのまま） */
function p112Streak(){
  try{var st=appHist.streak;if(!st||!st.last)return 0;var g=p112DiffDays(st.last,todayKey());
    if(g<=1)return st.count||0;if(g-1<=(appHist.freeze||0))return st.count||0;return 0;}catch(_){return 0;}
}
/* クラウドを読み終えたか（読み込み中に判断すると、空の端末データで「久しぶり」と出てしまう） */
function p112Ready(){
  if(typeof P50==="undefined")return true;if(P50.state==="connecting")return false;
  try{if(typeof p102CloudReady==="function")return p102CloudReady();}catch(_){}
  return true;
}

/* ---------- 2) 休んだあと：その日の量を少なめに ---------- */
var P112_MINS=[10,20,30,45,60,90];
function p112Return(){
  try{
    if(!p112Ru()||!p112Ready())return;
    var S=p112S(),t=todayKey();if(S.lt===t)return;
    var g=p112Gap();if(g<3||p112StudiedToday())return;
    var P=p85Set();if(P.today&&P.today.d===t)return;        /* 今日の時間を自分で選んでいたら変えない */
    try{if(typeof p85Crs==="function"&&p85Crs())return;}catch(_){}   /* 100日コース中はコースの量のまま */
    var goal=p85Goal(),want=Math.max(10,Math.round(goal/2)),m=10;
    P112_MINS.forEach(function(x){if(x<=want)m=x;});
    if(m>=goal)return;
    P.today={d:t,min:m};S.lt=t;p112Save();
  }catch(_){}
}

/* ---------- ホームの大きなカード ---------- */
if(typeof p87Main==="function"){
  var _p112Main=p87Main;
  p87Main=function(){
    p112Return();
    var h=String(_p112Main.apply(this,arguments));
    try{
      var g=p112Ready()?p112Gap():0,lab="";
      if(g>=3&&!p112StudiedToday()){
        var lt=p112S().lt===todayKey(),tm=null;try{var T=p85Set().today;if(lt&&T&&T.d===todayKey())tm=T.min;}catch(_){}
        if(lt&&tm&&tm<p112Min())lab=g+'日ぶりです ・ 今日は'+tm+'分にしました<button type="button" class="p112-skip" data-act="p112full">いつもの'+p112Min()+'分にする</button>';
        else lab=g+'日ぶりです ・ '+(p112Ru()?'次は':'少しだけでも大丈夫');
      }
      if(lab)h=h.replace('<small>次は</small>','<small class="p112-back">'+lab+'</small>');
      /* 音を出せない日：リスニングは今日はとばせる */
      if(p112Ru()&&typeof p87Next==="function"){var N=p87Next();
        if(N.it&&N.it.k==="ylis"){var a='<span>'+esc(N.it.amt)+'</span>',i=h.indexOf(a);
          if(i>=0)h=h.slice(0,i)+'<span>'+esc(N.it.amt)+'<button type="button" class="p112-skip" data-act="p112skip" data-val="ylis">音が出せない日は とばす</button></span>'+h.slice(i+a.length);}}
    }catch(_){}
    return h;
  };
}
/* 連続日数の横に「7日で◯日」 */
if(typeof p91Hero==="function"){
  var _p112Hero=p91Hero;
  p91Hero=function(){
    var h=String(_p112Hero.apply(this,arguments));
    try{var w=p112Week();if(w>0)h=h.replace('<i>日連続</i></span>','<i>日連続</i></span><span class="p112-wk">7日で<b>'+w+'</b>日</span>');}catch(_){}
    return h;
  };
}
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest('[data-act="p112full"]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
  try{p85Set().today={d:todayKey(),min:p112Min()};p112Save();}catch(_){}
  try{render();}catch(_){}toast("いつもの量にもどしました");
},true);
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest('[data-act="p112skip"]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
  try{var D=p102S().day;if(D&&D.d===todayKey())D.it.forEach(function(s){if(s.k===el.getAttribute("data-val")){s.dn=1;s.sk=1;}});p112Save();}catch(_){}
  try{render();}catch(_){}toast("今日はリスニングをとばしました。明日またやりましょう");
},true);

/* ---------- はじめての人：最初は話す練習（ロシア語を打つ）を出さない ---------- */
function p112Learned(){var n=0;try{Object.keys(progress).forEach(function(id){var p=progress[id];if(WMAP[id]&&p&&p.status&&p.status!=="new")n++;});}catch(_){}return n;}
if(typeof p102Tune==="function"){
  var _p112Tune=p102Tune;
  p102Tune=function(items){
    items=_p112Tune.apply(this,arguments);
    try{var lv=p102S().lv;if(lv!=null&&lv<=0&&p112Learned()<30)items=items.filter(function(x){return x.k!=="compose";});}catch(_){}
    return items;
  };
}

/* ---------- 1) レッスンのあと：「次へ：○○（今日の分 2/3）」 ---------- */
function p112NextItem(){
  try{if(!p112Ru())return null;var P=p85Plan();if(!P||!P.length)return null;
    var i=0;while(i<P.length&&P[i].done)i++;
    return {P:P,i:i,it:P[i]||null};}catch(_){return null;}
}
function p112Short(t){return String(t||"").replace(/（.*?）/g,"").replace(/^忘れかけた言葉の/,"").replace(/^まず/,"").replace(/^新しい言葉のレッスン$/,"新しいレッスン");}
function p112LessonFoot(){
  try{
    var m=document.getElementById("p71");if(!m||!/show/.test(m.className)||typeof P71==="undefined"||!P71||P71.fav)return;
    var b=m.querySelector('.p71-main[data-act="p71again"]');if(!b||b.getAttribute("data-p112"))return;
    var N=p112NextItem();if(!N)return;b.setAttribute("data-p112","1");
    if(!N.it){b.textContent="今日の分はおしまい";b.setAttribute("data-act","p71close");var sc=m.querySelector('.p71-sec[data-act="p71close"]');if(sc)sc.style.display="none";return;}
    var tag='<small class="p112-tag">今日の分 '+(N.i+1)+'/'+N.P.length+' ・ 次へ</small>';
    if(N.it.k==="new"){b.innerHTML=tag+'<span class="p112-t">次のレッスン</span>';return;}
    b.innerHTML=tag+'<span class="p112-t">'+esc(p112Short(N.it.title))+'</span>';
    b.setAttribute("data-act","p112next");b.setAttribute("data-val",N.it.act);
  }catch(_){}
}
if(typeof p71Render==="function"){
  var _p112R71=p71Render;
  p71Render=function(){
    var r=_p112R71.apply(this,arguments);
    p112LessonFoot();
    /* レッスンの見出しの「今日の分」が1画面おきに消えていた：描き直したらすぐ付け直す */
    try{if(typeof p102Bar==="function")p102Bar();}catch(_){}
    return r;
  };
}
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest('[data-act="p112next"],[data-act="p112go"]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
  var v=el.getAttribute("data-val");
  if(el.getAttribute("data-act")==="p112next"){try{p71Close();}catch(_){}}
  setTimeout(function(){try{p85Go(v);}catch(_){}},60);
},true);

/* 単語の練習のおわり（お疲れさまでした）にも「次へ」 */
function p112SumNext(){
  try{
    if(!p112Ru())return;var mn=document.getElementById("main");if(!mn)return;
    var c=mn.querySelector('[data-act="summarycontinue"]');if(!c||mn.querySelector(".p112-nx"))return;
    var N=p112NextItem();if(!N)return;
    var btn=document.createElement("button");btn.type="button";btn.className="btn full p112-nx";
    if(!N.it){btn.setAttribute("data-act","bnav");btn.setAttribute("data-val","home");btn.innerHTML='今日の分はおしまい ・ ホームへ';}
    else{btn.setAttribute("data-act","p112go");btn.setAttribute("data-val",N.it.act);btn.innerHTML='<small class="p112-tag">今日の分 '+(N.i+1)+'/'+N.P.length+' ・ 次へ</small><span class="p112-t">'+esc(p112Short(N.it.title))+'</span>';}
    c.parentNode.insertBefore(btn,c);
  }catch(_){}
}
setInterval(p112SumNext,700);

/* ---------- 1) 今日の分が全部済んだら、静かな知らせを1回 ---------- */
function p112Busy(){
  var ids=["p48modal","p85sheet","p87sheet","p89sheet","pgrevo","p102onb","p112done","p112cal","p97","ptw","psw","p86","p72g"];
  for(var i=0;i<ids.length;i++){var el=document.getElementById(ids[i]);if(el&&/show/.test(el.className))return true;}
  var l=document.getElementById("p71");if(l&&/show/.test(l.className))return true;
  return !!document.querySelector(".p83-pop.show,.p85-rw.show");
}
function p112CheckDone(){
  try{
    if(!p112Ru()||!p112Ready())return;var S=p112S(),t=todayKey();if(S.cd===t)return;
    var hm=document.querySelector("#main .p87-main");if(!hm||hm.offsetParent===null||p112Busy())return;   /* ホームの大きなカードが見えているときだけ */
    if(!p112StudiedToday())return;
    var P=p85Plan();if(!P||!P.length||P.some(function(x){return !x.done;}))return;
    if(P.every(function(x){return x.sk;}))return;
    S.cd=t;p112Save();p112DoneShow();
  }catch(_){}
}
function p112DoneShow(){
  /* 今日の勉強はホームの輪と同じ数え方（p85DaySecs は読む・聞く時間 rt と会話の時間をすでにふくむ）。
     以前はここで rt をもう一度足していて、ホームより多く出ていた（2026-12-13 修正） */
  var mins=0,q=0;try{var D=p85DaySecs(1);mins=p85Mins(D[0].s);q=D[0].n;}catch(_){}
  var w=p112Week();
  var m=document.getElementById("p112done");if(!m){m=document.createElement("div");m.id="p112done";document.body.appendChild(m);}
  m.innerHTML='<div class="p112-mask" data-act="p112dclose"></div><div class="p112-dlg" role="dialog" aria-modal="true" aria-label="今日の分はおしまいです">'+
    '<div class="p112-chk" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div>'+
    '<h3>今日の分は、おしまいです</h3>'+
    '<p>今日の勉強 <b>'+mins+'分</b>'+(q?' ・ 解いた問題 <b>'+q+'問</b>':'')+(w>1?'<br>この7日で <b>'+w+'日</b> 勉強しました':'')+'</p>'+
    '<p class="p112-sub">明日の分は、明日はじめて開いたときに用意します。</p>'+
    '<button type="button" class="p112-ok" data-act="p112dclose">閉じる</button></div>';
  m.className="show";
}
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest('[data-act="p112dclose"]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
  var m=document.getElementById("p112done");if(m)m.className="";
},true);
setInterval(p112CheckDone,1500);

/* ---------- 3) 毎日の勉強をカレンダーに入れる（.ics） ---------- */
var P112_URL={ru:"https://claude.ai/artifact/GjX2nbtvmZfi8pfw3xViVE",ky:"https://claude.ai/artifact/XzfVofuXDE8oBdci9p1Bc1"};
function p112Lang(){return (typeof P47_LANG!=="undefined"&&P47_LANG==="ky")?"ky":"ru";}
/* いつもの1日の時間（休んだ日に短くした「今日だけ」の時間ではなく） */
function p112Min(){try{if(p112Ru()){try{var c=typeof p85Crs==="function"?p85Crs():null;if(c&&c.min)return c.min;}catch(_){}return p85Set().min||15;}}catch(_){}return 15;}
/* 1行75バイトで折り返す（カレンダーの決まり） */
function p112Fold(line){
  var out=[],cur="",n=0;
  for(var i=0;i<line.length;i++){var ch=line[i],b=unescape(encodeURIComponent(ch)).length;
    if(n+b>(out.length?74:75)){out.push(cur);cur="";n=0;}cur+=ch;n+=b;}
  out.push(cur);return out.join("\r\n ");
}
function p112Esc(s){return String(s).replace(/\\/g,"\\\\").replace(/;/g,"\\;").replace(/,/g,"\\,").replace(/\n/g,"\\n");}
function p112Ics(hm){
  var lang=p112Lang(),name=lang==="ky"?"キルギス語":"ロシア語",min=p112Min(),url=P112_URL[lang];
  var p=hm.split(":"),d=new Date();d.setHours(+p[0],+p[1],0,0);if(d.getTime()<Date.now())d.setDate(d.getDate()+1);
  var z=function(n){return (n<10?"0":"")+n;};
  var loc=d.getFullYear()+z(d.getMonth()+1)+z(d.getDate())+"T"+z(d.getHours())+z(d.getMinutes())+"00";
  var now=new Date(),stamp=now.getUTCFullYear()+z(now.getUTCMonth()+1)+z(now.getUTCDate())+"T"+z(now.getUTCHours())+z(now.getUTCMinutes())+z(now.getUTCSeconds())+"Z";
  var L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//study-app//daily//JA","CALSCALE:GREGORIAN","METHOD:PUBLISH",
    "BEGIN:VEVENT","UID:study-"+lang+"-"+stamp+"@study-app","DTSTAMP:"+stamp,
    "DTSTART:"+loc,"DURATION:PT"+min+"M","RRULE:FREQ=DAILY",
    "SUMMARY:"+p112Esc(name+"の勉強（"+min+"分）"),
    "DESCRIPTION:"+p112Esc("アプリを開いて「始める」を押すだけ。今日の分が出ています。\n"+url),
    "URL:"+url,
    "BEGIN:VALARM","ACTION:DISPLAY","TRIGGER:PT0M","DESCRIPTION:"+p112Esc(name+"の時間です"),"END:VALARM",
    "END:VEVENT","END:VCALENDAR"];
  return L.map(p112Fold).join("\r\n")+"\r\n";
}
function p112CalOpen(){
  var S=p112S(),t=(S.cal&&S.cal.t)||"07:00",min=p112Min();
  var opt=function(v,lab){return '<button type="button" class="p112-topt'+(t===v?" on":"")+'" data-act="p112ct" data-val="'+v+'"><b>'+v+'</b><small>'+lab+'</small></button>';};
  var m=document.getElementById("p112cal");if(!m){m=document.createElement("div");m.id="p112cal";document.body.appendChild(m);}
  m.innerHTML='<div class="p112-mask" data-act="p112cclose"></div><div class="p112-dlg p112-cal" role="dialog" aria-modal="true" aria-label="毎日の勉強をカレンダーに入れる">'+
    '<h3>毎日の勉強をカレンダーに入れる</h3>'+
    '<p class="p112-sub">毎日くり返す予定（'+min+'分）をカレンダーに入れます。決めた時間にカレンダーが知らせ、予定の中のリンクからこのアプリを開けます。</p>'+
    '<div class="p112-tg">'+opt("07:00","朝")+opt("12:30","昼休み")+opt("21:00","夜")+'</div>'+
    '<label class="p112-own">ほかの時間 <input type="time" id="p112time" value="'+t+'"></label>'+
    '<button type="button" class="p112-ok" data-act="p112csave">カレンダーに入れる</button>'+
    '<p class="p112-sub">保存したファイルを開くと、カレンダーに追加する画面が出ます（iPhone は「カレンダーに追加」）。やめるときは、カレンダーの予定を消すだけです。</p>'+
    '<button type="button" class="p112-no" data-act="p112cclose">閉じる</button></div>';
  m.className="show";
}
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest('[data-act^="p112c"]');if(!el)return;var a=el.getAttribute("data-act");
  if(["p112cal","p112ct","p112csave","p112cclose"].indexOf(a)<0)return;e.stopImmediatePropagation();e.preventDefault();
  if(a==="p112cal"){p112CalOpen();return;}
  if(a==="p112cclose"){var m=document.getElementById("p112cal");if(m)m.className="";return;}
  if(a==="p112ct"){var inp=document.getElementById("p112time");if(inp)inp.value=el.getAttribute("data-val");
    document.querySelectorAll("#p112cal .p112-topt").forEach(function(b){b.classList.toggle("on",b===el);});return;}
  if(a==="p112csave"){var v=(document.getElementById("p112time")||{}).value||"07:00";if(!/^\d\d:\d\d$/.test(v))v="07:00";
    p112S().cal={t:v};p112Save();
    var lang=p112Lang(),f=(lang==="ky"?"kyrgyz":"russian")+"-study.ics";
    try{p85Save(f,p112Ics(v),"text/calendar");}catch(_){try{var blob=new Blob([p112Ics(v)],{type:"text/calendar"}),u=URL.createObjectURL(blob),x=document.createElement("a");x.href=u;x.download=f;document.body.appendChild(x);x.click();setTimeout(function(){URL.revokeObjectURL(u);x.remove();},300);}catch(__){toast("この画面では保存できませんでした");}}
    return;}
},true);
/* 設定のいちばん上（学ぶ目的の下）に入口 */
if(typeof renderSettings==="function"){var _p112Set=renderSettings;renderSettings=function(embed){
  var h=String(_p112Set.apply(this,arguments));if(embed)return h;
  try{var S=p112S(),row='<div class="p112-setw"><button type="button" class="p102-pur p102-setrow p112-setrow" data-act="p112cal"><span>毎日の時間</span><b>'+(S.cal&&S.cal.t?S.cal.t+' に知らせる予定を入れた':'カレンダーに毎日の予定を入れる')+'</b><em>'+(S.cal&&S.cal.t?'変える ›':'入れる ›')+'</em></button></div>';
    var i=h.indexOf('class="p102-pur p102-setrow"');
    if(i>=0){var j=h.indexOf('</button>',i)+9;var k=h.indexOf('</div>',j);if(k>=0&&k-j<40)j=k+6;h=h.slice(0,j)+row+h.slice(j);}
    else{var i2=h.indexOf('<div class="p96-head">');if(i2>=0){var j2=h.indexOf('</div>',h.indexOf('</b>',i2))+6;h=h.slice(0,j2)+row+h.slice(j2);}else h=row+h;}
  }catch(_){}
  return h;};}

/* ---------- 見た目 ---------- */
(function(){
  var css=
    '.p112-back{color:var(--accent)!important}'+
    '.p112-skip{margin-left:8px;padding:0;border:0;background:none;color:var(--muted);font-size:12px;font-weight:700;text-decoration:underline;text-underline-offset:2px;cursor:pointer}'+
    /* 「7日で◯日」の1行ぶん、リングを少し小さくしてホームを1画面に収める */'.p91-rb:has(.p112-wk) .p91-ring{width:55px}.p91-rb:has(.p112-wk) .p91-tot{margin-top:3px;padding-top:3px}'+
    '.p112-wk{display:block;font-size:11px;font-weight:700;color:var(--muted);line-height:1.25}.p112-wk b{color:var(--ink);font-weight:800;margin:0 1px}'+
    '.p112-tag{display:block;font-size:11px;font-weight:700;opacity:.85;margin-bottom:1px}.p112-t{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
    '.p71-main[data-act="p112next"],.p71-main[data-p112]{line-height:1.2}'+
    '.p112-nx{margin-bottom:10px;background:var(--accent)!important;border-color:var(--accent)!important;color:#fff!important;font-weight:800;line-height:1.25}'+
    '#p112done,#p112cal{display:none}#p112done.show,#p112cal.show{display:flex;position:fixed;inset:0;z-index:330;align-items:flex-end;justify-content:center}'+
    '.p112-mask{position:absolute;inset:0;background:rgba(0,0,0,.45)}'+
    '.p112-dlg{position:relative;width:100%;max-width:520px;background:var(--card,var(--bg));color:var(--ink);border-radius:20px 20px 0 0;padding:22px 20px calc(18px + env(safe-area-inset-bottom));box-sizing:border-box;text-align:center}'+
    '.p112-dlg h3{margin:6px 0 8px;font-size:19px;font-weight:800}.p112-dlg p{margin:0 0 8px;font-size:15px;line-height:1.6}'+
    '.p112-sub{font-size:13px!important;color:var(--muted)}'+
    '.p112-chk{width:52px;height:52px;margin:0 auto;border-radius:50%;display:flex;align-items:center;justify-content:center;color:#fff;background:#2E9C8F}'+
    '.p112-ok{display:block;width:100%;min-height:50px;margin-top:12px;border:0;border-radius:14px;background:var(--accent);color:#fff;font-size:16px;font-weight:800;cursor:pointer}'+
    '.p112-no{display:block;width:100%;min-height:44px;margin-top:6px;border:0;background:none;color:var(--muted);font-size:14px;font-weight:700;cursor:pointer}'+
    '.p112-cal{text-align:left}.p112-cal h3{text-align:center}'+
    '.p112-tg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0 10px}'+
    '.p112-topt{min-height:56px;border:1.5px solid var(--line,rgba(127,127,127,.3));border-radius:12px;background:none;color:var(--ink);cursor:pointer}'+
    '.p112-topt b{display:block;font-size:17px}.p112-topt small{font-size:12px;color:var(--muted)}.p112-topt.on{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 12%,transparent)}'+
    '.p112-own{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:14px;font-weight:700;margin-bottom:4px}'+
    '.p112-own input{font-size:16px;padding:8px 10px;border-radius:10px;border:1px solid var(--line,rgba(127,127,127,.35));background:transparent;color:var(--ink)}'+
    '.p112-setw{margin:8px 0 14px}';
  var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
})();
