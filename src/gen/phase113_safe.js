/* ===== PHASE113（2026-12-04）：記録が消えないようにする仕組み =====
   きっかけ：家族の端末で開いたら記録が最初からになっていた（原因は端末内保存の消失が最有力。HANDOVER 参照）。
   ここでやること
   1) 自動の控え（スナップショット）
      ・クラウド：1日1回、クラウドの記録を読み込んだ直後（何かを書き込む前）に、記録全体を圧縮して
        文書 "bk0"〜"bk2" に入れる（日ごとに順番に使う＝3日分）。今の記録が控えより大きく少ないときは
        控えを取らない（壊れた状態で良い控えを上書きしないため）。
      ・端末：1日1回、localStorage の K.set+"_p113bk" に最大2日分。
      ・クラウドの記録で端末の記録を置きかえる前に、端末の方が多ければ K.set+"_p113pre" に残す。
      ・「控えから戻す」「初期化」の前の状態も "bkp"（クラウド）と K.set+"_p113undo"（端末）に残す。
   2) 設定の「データの保存」に「自動の控えから戻す」。控えの日付と中身（学習した日・単語の数）を見て選ぶ。
   3) 端末だけに保存している人へ、7日に1回「この端末だけに保存されています」とバックアップを勧める。
   4) ブラウザに「このページのデータを消さないで」と頼む（navigator.storage.persist。断られることもある）。
   5) バックアップから戻す・初期化の確認を、ブラウザの確認ダイアログではなくアプリ内の画面にする。
   ※ クラウド文書の形は phase50 と同じ（{t, v}）にはしない（v が無いので phase50 の読み込みは控えを無視する）。 */

var P113={busy:0,list:null};
var P113_LKEY=K.set+"_p113bk",P113_PREKEY=K.set+"_p113pre",P113_UNDOKEY=K.set+"_p113undo",P113_NAGKEY=K.set+"_p113nag";

/* ---- 圧縮（使えないブラウザでは圧縮せずにそのまま） ---- */
async function p113Pack(obj){
  var s=JSON.stringify(obj);
  try{
    if(typeof CompressionStream==="function"){
      var cs=new Blob([s]).stream().pipeThrough(new CompressionStream("gzip"));
      var buf=new Uint8Array(await new Response(cs).arrayBuffer()),bin="",i;
      for(i=0;i<buf.length;i+=8192)bin+=String.fromCharCode.apply(null,buf.subarray(i,i+8192));
      return "g:"+btoa(bin);
    }
  }catch(_){}
  return "j:"+s;
}
async function p113Unpack(z){
  if(typeof z!=="string")throw new Error("no data");
  if(z.indexOf("j:")===0)return JSON.parse(z.slice(2));
  if(z.indexOf("g:")===0){
    var bin=atob(z.slice(2)),buf=new Uint8Array(bin.length);for(var i=0;i<bin.length;i++)buf[i]=bin.charCodeAt(i);
    var ds=new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
    return JSON.parse(await new Response(ds).text());
  }
  throw new Error("unknown");
}
/* ---- 今の記録全体と、その中身の量 ---- */
function p113Now(){return p50Payloads();}
function p113Sum(pay){
  var n={days:0,words:0};
  try{n.days=Object.keys((pay.hist&&pay.hist.days)||{}).length;}catch(_){}
  try{Object.keys(pay).forEach(function(id){if(/^prog\d+$/.test(id))n.words+=Object.keys(pay[id]||{}).length;});}catch(_){}
  return n;
}
function p113Empty(n){return !n||n.words===0;}
function p113DayNo(){var d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/86400000);}

/* ---- 端末の控え ---- */
function p113LGet(k,def){try{var v=localStorage.getItem(k);return v?JSON.parse(v):def;}catch(_){return def;}}
function p113LSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(_){return false;}}
async function p113LocalSnap(){
  try{
    var pay=p113Now(),n=p113Sum(pay);if(p113Empty(n))return;
    var arr=p113LGet(P113_LKEY,[]);if(!Array.isArray(arr))arr=[];
    if(arr[0]&&arr[0].d===todayKey())return;
    var best=arr.reduce(function(m,x){return Math.max(m,(x.n&&x.n.days)||0);},0);
    if(best>=3&&n.days<best*0.5)return;                       /* 今が控えより大きく少ない＝何かおかしいので、良い控えを残す */
    arr.unshift({d:todayKey(),at:Date.now(),n:n,z:await p113Pack(pay)});
    arr=arr.slice(0,2);
    if(!p113LSet(P113_LKEY,arr)){arr=arr.slice(0,1);p113LSet(P113_LKEY,arr);}   /* 容量が足りなければ1日分だけ */
  }catch(_){}
}
/* クラウドの記録で置きかえる直前の端末の記録（phase50 から呼ぶ。1回の起動で1度だけ） */
function p113KeepLocal(pay){
  if(P113.kept)return;P113.kept=1;
  var n=p113Sum(pay);if(p113Empty(n))return;
  var copy=JSON.parse(JSON.stringify(pay));P113.preN=n;
  p113Pack(copy).then(function(z){p113LSet(P113_PREKEY,{d:todayKey(),at:Date.now(),n:n,z:z});});
}
/* クラウドで置きかえた結果、端末にあった記録より少なくなったときは、その場で知らせて選べるようにする */
function p113OfferPre(){
  try{
    if(!P113.preN)return;var now=p113Sum(p113Now()),pre=P113.preN;
    if(pre.words<=now.words&&pre.days<=now.days)return;
    setTimeout(function(){
      P113.list=p113Items();var i=-1;P113.list.forEach(function(x,j){if(x.k==="pre"&&i<0)i=j;});if(i<0)return;
      p113Sheet('<h3>この端末の記録の方が多いようです</h3><p>クラウドの記録を読み込みましたが、この端末には、より多くの記録がありました。</p>'+
        '<p>クラウド：学習した日 <b>'+now.days+'日</b> ・ 単語 <b>'+now.words+'語</b><br>この端末：学習した日 <b>'+pre.days+'日</b> ・ 単語 <b>'+pre.words+'語</b></p>'+
        '<button type="button" class="p112-ok" data-act="p113do" data-val="'+i+'">この端末の記録に戻す</button><button type="button" class="p112-no" data-act="p113close">クラウドのままにする</button>'+
        '<p class="p112-sub p113-note">あとからでも、設定の「自動の控えから戻す」で選べます。</p>');
    },1500);
  }catch(_){}
}

/* ---- クラウドの控え（phase50 がクラウドを読み込んだ直後に呼ぶ。docs＝読み込んだ文書の中身） ---- */
async function p113AfterLoad(docs){
  P113.cloud={};
  ["bk0","bk1","bk2","bkp"].forEach(function(id){var b=docs[id];if(b&&typeof b.z==="string")P113.cloud[id]=b;});
  p113OfferPre();
  await p113LocalSnap();
  try{
    if(!P50.coll)return;
    var slot="bk"+(p113DayNo()%3),cur=P113.cloud[slot];
    if(cur&&cur.d===todayKey())return;                         /* 今日はもう取った */
    var pay=p113Now(),n=p113Sum(pay);if(p113Empty(n))return;
    var best=0;Object.keys(P113.cloud).forEach(function(id){var x=P113.cloud[id];if(id!=="bkp"&&x.n)best=Math.max(best,x.n.days||0);});
    if(best>=3&&n.days<best*0.5)return;
    var z=await p113Pack(pay);if(z.length>700000)return;       /* 大きすぎるときは取らない（端末の控えは残る） */
    var body={t:Date.now(),d:todayKey(),n:n,z:z};
    await P50.coll.doc(slot).set(body);P113.cloud[slot]=body;
  }catch(_){}
}
/* 戻す・初期化の前の状態を残す（クラウド "bkp"、端末 _p113undo） */
async function p113KeepUndo(){
  try{
    var pay=p113Now(),n=p113Sum(pay);if(p113Empty(n))return;
    var z=await p113Pack(pay),body={t:Date.now(),d:todayKey(),n:n,z:z};
    p113LSet(P113_UNDOKEY,{d:body.d,at:body.t,n:n,z:z});
    if(P50.coll&&z.length<=700000){await P50.coll.doc("bkp").set(body);if(P113.cloud)P113.cloud.bkp=body;}
  }catch(_){}
}

/* ---- 控えを記録に戻す ---- */
async function p113Apply(pay,label){
  await p113KeepUndo();
  P50.allowShrink=Date.now();
  Object.keys(pay).forEach(function(id){try{p50Adopt(id,pay[id]);}catch(_){}});
  try{if(typeof p85SaveLocal==="function")p85SaveLocal();}catch(_){}
  P50.sent={};saveAll();
  try{await p50Flush();}catch(_){}
  render();toast(label+"の控えに戻しました");
}

/* ---- 控えの一覧（新しい順） ---- */
function p113Items(){
  var a=[];
  (p113LGet(P113_LKEY,[])||[]).forEach(function(x,i){if(x&&x.z)a.push({k:"l"+i,src:"この端末",d:x.d,at:x.at,n:x.n,z:x.z});});
  var pre=p113LGet(P113_PREKEY,null);if(pre&&pre.z)a.push({k:"pre",src:"この端末（クラウドで置きかえる前）",d:pre.d,at:pre.at,n:pre.n,z:pre.z});
  var un=p113LGet(P113_UNDOKEY,null);if(un&&un.z)a.push({k:"undo",src:"この端末（戻す・初期化の前）",d:un.d,at:un.at,n:un.n,z:un.z});
  Object.keys(P113.cloud||{}).forEach(function(id){var x=P113.cloud[id];a.push({k:"c"+id,src:id==="bkp"?"クラウド（戻す・初期化の前）":"クラウド",d:x.d,at:x.t,n:x.n,z:x.z});});
  /* 初期化したときに元のアプリが残していた控え（progress / cprogress / hist の形） */
  try{for(var i=0;i<localStorage.length;i++){var key=localStorage.key(i);if(key&&key.indexOf(K.legacy+"_beforeReset_")===0){var v=p113LGet(key,null),at=+key.split("_").pop();
    if(v&&v.progress){var pay={hist:v.hist||{days:{}},prog0:v.progress,cprog0:v.cprogress||{}};a.push({k:"r"+key,src:"この端末（初期化の前）",d:"",at:at,n:p113Sum(pay),raw:v});}}}}catch(_){}
  a.sort(function(x,y){return (y.at||0)-(x.at||0);});
  return a;
}
function p113Date(at){if(!at)return "";var d=new Date(at);return (d.getMonth()+1)+"月"+d.getDate()+"日 "+String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");}
function p113Sheet(html){
  var m=document.getElementById("p113");if(!m){m=document.createElement("div");m.id="p113";document.body.appendChild(m);}
  m.innerHTML='<div class="p112-mask" data-act="p113close"></div><div class="p112-dlg p113-dlg" role="dialog" aria-modal="true">'+html+'</div>';
  m.className="show";
}
function p113Close(){var m=document.getElementById("p113");if(m)m.className="";}
function p113ShowList(){
  P113.list=p113Items();var cur=p113Sum(p113Now());
  var h='<h3>自動の控えから戻す</h3><p class="p112-sub">今の記録：学習した日 <b>'+cur.days+'日</b> ・ 学んだ単語 <b>'+cur.words+'語</b></p>';
  if(!P113.list.length)h+='<p class="p113-none">まだ控えがありません。控えは1日1回、自動で作られます。</p>';
  else{h+='<div class="p113-list">';P113.list.forEach(function(x,i){
    h+='<button type="button" class="p113-it" data-act="p113pick" data-val="'+i+'"><span class="p113-src">'+esc(x.src)+' ・ '+esc(p113Date(x.at))+'</span>'+
      '<span class="p113-n">学習した日 <b>'+((x.n&&x.n.days)||0)+'日</b> ・ 単語 <b>'+((x.n&&x.n.words)||0)+'語</b></span></button>';});h+='</div>';}
  h+='<p class="p112-sub p113-note">戻す前の今の記録も控えに残すので、まちがえても戻せます。</p><button type="button" class="p112-no" data-act="p113close">閉じる</button>';
  p113Sheet(h);
}
function p113AskPick(i){
  var x=P113.list&&P113.list[i];if(!x)return;
  p113Sheet('<h3>この控えに戻しますか？</h3><p>'+esc(x.src)+' ・ '+esc(p113Date(x.at))+'<br>学習した日 <b>'+((x.n&&x.n.days)||0)+'日</b> ・ 単語 <b>'+((x.n&&x.n.words)||0)+'語</b></p>'+
    '<p class="p112-sub">今の記録は「戻す・初期化の前」の控えに残します。</p>'+
    '<button type="button" class="p112-ok" data-act="p113do" data-val="'+i+'">この控えに戻す</button><button type="button" class="p112-no" data-act="p113list">やめる</button>');
}
async function p113Do(i){
  var x=P113.list&&P113.list[i];if(!x||P113.busy)return;P113.busy=1;
  try{
    var pay;
    if(x.raw){pay={hist:x.raw.hist||{days:{},streak:{count:0,last:null}}};
      /* 元の形（全部の単語が1つ）を、クラウドの文書の分け方（prog0〜11）に分け直す */
      for(var b=0;b<P50_PB;b++)pay["prog"+b]={};for(var c=0;c<P50_CB;c++)pay["cprog"+c]={};
      Object.keys(x.raw.progress||{}).forEach(function(id){pay["prog"+(p50Hash(id)%P50_PB)][id]=x.raw.progress[id];});
      Object.keys(x.raw.cprogress||{}).forEach(function(id){pay["cprog"+(p50Hash(id)%P50_CB)][id]=x.raw.cprogress[id];});}
    else pay=await p113Unpack(x.z);
    p113Close();await p113Apply(pay,x.src);
  }catch(e){toast("この控えは読み込めませんでした");}
  P113.busy=0;
}

/* ---- バックアップから戻す（ファイル）：確認をアプリ内の画面に ---- */
importData=function(){
  var inp=document.createElement("input");inp.type="file";inp.accept="application/json,.json";
  inp.onchange=function(){var f=inp.files[0];if(!f)return;var r=new FileReader();
    r.onload=function(){var d;try{d=JSON.parse(r.result);}catch(e){toast("ファイルを読み込めませんでした");return;}
      if(!d||typeof d!=="object"||!(d.vocabProgress||d.settings||d.learningHistory)){toast("このアプリのバックアップではないようです");return;}
      P113.file=d;
      var days=Object.keys(d.learningHistory||{}).length,words=Object.keys(d.vocabProgress||{}).length;
      p113Sheet('<h3>バックアップから戻しますか？</h3><p>'+esc(String(d.exportedAt||"").slice(0,10))+' のバックアップ<br>学習した日 <b>'+days+'日</b> ・ 単語 <b>'+words+'語</b></p>'+
        '<p class="p112-sub">今の記録は「戻す・初期化の前」の控えに残します。</p>'+
        '<button type="button" class="p112-ok" data-act="p113file">このバックアップに戻す</button><button type="button" class="p112-no" data-act="p113close">やめる</button>');};
    r.readAsText(f);};
  inp.click();
};
async function p113FileApply(){
  var d=P113.file;if(!d)return;p113Close();
  await p113KeepUndo();P50.allowShrink=Date.now();
  if(d.vocabProgress)progress=d.vocabProgress;if(d.composeProgress)cprogress=d.composeProgress;
  if(d.settings)Object.keys(d.settings).forEach(function(k){settings[k]=d.settings[k];});
  if(d.knownWords){p47Known=d.knownWords;lset(P47_KNOWN_KEY,p47Known);}
  try{if(d.coachLog&&typeof p85Merge==="function"){Object.keys(d.coachLog).forEach(function(m){p85Merge(m,d.coachLog[m]);});p85SaveLocal();}}catch(_){}
  if(d.streak)appHist.streak=d.streak;if(d.learningHistory)appHist.days=d.learningHistory;if(d.totals)appHist.totals=d.totals;
  P50.sent={};saveAll();render();toast("バックアップを読み込みました");
}

/* ---- 初期化：確認をアプリ内の画面に。初期化の前の状態を控えに残す ---- */
resetData=function(){
  p113Sheet('<h3>学習の記録を初期化しますか？</h3><p>単語と作文の進み具合、学習した日の記録が最初からになります。</p>'+
    '<p class="p112-sub">初期化の前の記録は控えに残すので、「自動の控えから戻す」で戻せます。</p>'+
    '<button type="button" class="p112-ok p113-red" data-act="p113reset">初期化する</button><button type="button" class="p112-no" data-act="p113close">やめる</button>');
};
async function p113ResetDo(){
  p113Close();
  await p113KeepUndo();
  lset(K.legacy+"_beforeReset_"+Date.now(),{progress:progress,cprogress:cprogress,hist:appHist});
  P50.allowShrink=Date.now();
  progress={};cprogress={};appHist={streak:{count:0,last:null},days:{},totals:{}};ui.session=null;ui.composeSession=null;
  saveAll();render();toast("初期化しました");
}

/* ---- 設定の「データの保存」に「自動の控えから戻す」 ---- */
var _p113Settings=renderSettings;
renderSettings=function(embed){
  var h=String(_p113Settings(embed));
  return h.replace('<button type="button" class="p47-btn" data-act="p50import">バックアップから戻す</button></div>',
    '<button type="button" class="p47-btn" data-act="p50import">バックアップから戻す</button><button type="button" class="p47-btn p113-wide" data-act="p113list">自動の控えから戻す</button></div>');
};

/* ---- 端末だけに保存している人へ（7日に1回） ---- */
function p113Nag(){
  try{
    if(!P50.ready||P50.state!=="local")return;
    var days=Object.keys(appHist.days||{}).length;if(days<2)return;
    var last=+p113LGet(P113_NAGKEY,0)||0;if(Date.now()-last<7*86400000)return;
    if(document.querySelector("#p113.show,#p112done.show,#p112cal.show"))return;
    p113LSet(P113_NAGKEY,Date.now());
    p113Sheet('<h3>記録はこの端末の中だけにあります</h3><p>今はクラウドに保存できていません'+(P50.err?'（'+esc(P50.err)+'）':'')+'。ブラウザのデータが消えたり、別のアプリやブラウザから開いたりすると、記録が見えなくなります。</p>'+
      '<p class="p112-sub">Claudeにログインして開くと、クラウドに自動で保存されます。ときどき「バックアップを書き出す」でファイルにも残してください。</p>'+
      '<button type="button" class="p112-ok" data-act="p113exp">バックアップを書き出す</button><button type="button" class="p112-no" data-act="p113close">あとで</button>');
  }catch(_){}
}

document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;
  var a=el.getAttribute("data-act");if(a.indexOf("p113")!==0)return;
  e.stopImmediatePropagation();e.preventDefault();
  var v=el.getAttribute("data-val");
  if(a==="p113close")p113Close();
  else if(a==="p113list")p113ShowList();
  else if(a==="p113pick")p113AskPick(+v);
  else if(a==="p113do")p113Do(+v);
  else if(a==="p113file")p113FileApply();
  else if(a==="p113reset")p113ResetDo();
  else if(a==="p113exp"){p113Close();exportData();}
},true);

/* 起動後：ブラウザに保存の維持を頼む、端末の控え、端末だけの人への案内 */
(function(){
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persisted().then(function(p){if(!p)navigator.storage.persist().catch(function(){});}).catch(function(){});}catch(_){}
  var tries=0,iv=setInterval(function(){
    tries++;
    if(P50.ready&&P50.state!=="connecting"){clearInterval(iv);if(!P50.coll)p113LocalSnap();setTimeout(p113Nag,4000);}
    else if(tries>40)clearInterval(iv);
  },500);
  var css='#p113{display:none}#p113.show{display:flex;position:fixed;inset:0;z-index:340;align-items:flex-end;justify-content:center}'+
    '.p113-dlg{text-align:left;max-height:86vh;overflow:auto}.p113-dlg h3{text-align:center;margin:0 0 8px;font-size:18px}.p113-dlg p{line-height:1.65;font-size:14.5px;margin:8px 0}'+
    '.p113-list{display:flex;flex-direction:column;gap:8px;margin:12px 0}.p113-it{display:flex;flex-direction:column;gap:3px;text-align:left;width:100%;min-height:56px;padding:11px 14px;border:1px solid var(--line);border-radius:14px;background:var(--bg);color:var(--ink);cursor:pointer}'+
    '.p113-src{font-size:12.5px;color:var(--muted);font-weight:700}.p113-n{font-size:15px}.p113-none{text-align:center;color:var(--muted)}.p113-note{text-align:center}'+
    '.p113-red{background:#C2410C!important}.p50-btns .p113-wide{grid-column:1/-1}';
  try{var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);}catch(_){}
})();
