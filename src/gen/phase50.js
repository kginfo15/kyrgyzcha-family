/* ===== PHASE50: クラウド保存（Claudeアカウントごとに非公開で自動同期）とバックアップ ===== */
var P50={db:null,coll:null,state:"connecting",lastAt:0,busy:false,timer:null,sent:{},err:"",
  metaKey:K.prog.replace("vocabProgress","syncMeta")};
P50.meta=lget(P50.metaKey,{});
var P50_PB=12,P50_CB=4;
function p50Hash(s){var h=0;for(var i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
function p50Payloads(){
  var o={settings:settings,hist:appHist,known:p47Known},i;
  for(i=0;i<P50_PB;i++)o["prog"+i]={};
  for(i=0;i<P50_CB;i++)o["cprog"+i]={};
  Object.keys(progress).forEach(function(id){o["prog"+(p50Hash(id)%P50_PB)][id]=progress[id];});
  Object.keys(cprogress).forEach(function(id){o["cprog"+(p50Hash(id)%P50_CB)][id]=cprogress[id];});
  return o;
}
function p50Adopt(docId,obj){
  var m;
  if(docId==="settings"){Object.keys(obj).forEach(function(k){settings[k]=obj[k];});}
  else if(docId==="hist"){appHist=obj;if(!appHist.days)appHist.days={};if(!appHist.streak)appHist.streak={count:0,last:null};if(!appHist.totals)appHist.totals={};}
  else if(docId==="known"){p47Known=obj||{};lset(P47_KNOWN_KEY,p47Known);}
  else if((m=/^prog(\d+)$/.exec(docId))){var b=+m[1];Object.keys(progress).forEach(function(id){if(p50Hash(id)%P50_PB===b)delete progress[id];});Object.keys(obj).forEach(function(id){progress[id]=obj[id];});}
  else if((m=/^cprog(\d+)$/.exec(docId))){var c=+m[1];Object.keys(cprogress).forEach(function(id){if(p50Hash(id)%P50_CB===c)delete cprogress[id];});Object.keys(obj).forEach(function(id){cprogress[id]=obj[id];});}
}
/* ---- 2026-12-04 データを守る仕組み ----
   p50Count：文書の「中身の量」（単語の数・学習した日の数・ログの件数）。
   P50.max[id]：クラウドから読んだ／クラウドへ送った量の最大。これより大きく減る上書きはしない。 */
P50.max={};P50.allowShrink=0;
function p50Count(id,obj){
  try{
    if(!obj||typeof obj!=="object")return 0;
    if(id==="hist")return Object.keys(obj.days||{}).length;
    if(Array.isArray(obj))return obj.length;
    return Object.keys(obj).length;
  }catch(_){return 0;}
}
function p50ShrinkOk(id,obj){
  if(p50Shrinking())return true;   /* 初期化・控えから戻す直後の10分だけは減ってよい */
  if(id==="lis"||id==="settings")return true;    /* lis は足し合わせ、settings は設定の数が変わるだけなので対象外 */
  /* 単語の記録は12個（作文は4個）の文書に分かれているので、まとめた合計でも見る（1つ1つは少なくても、全体が減るなら止める） */
  var fam=/^c?prog\d+$/.test(id)?id.replace(/\d+$/,""):"";
  if(fam&&P50.famMax[fam]>=6&&P50.famNow&&P50.famNow[fam]<P50.famMax[fam]*0.5)return false;
  var had=P50.max[id]||0;if(had<6)return true;
  return p50Count(id,obj)>=had*0.5;
}
function p50Shrinking(){return !!(P50.allowShrink&&Date.now()-P50.allowShrink<10*60*1000);}
function p50Seen(id,obj){var n=p50Count(id,obj);if(n>(P50.max[id]||0))P50.max[id]=n;}
/* prog・cprog の合計（今の量と、これまでに見た最大） */
P50.famMax={};
function p50Fam(pl){var o={prog:0,cprog:0};Object.keys(pl).forEach(function(id){var m=/^(c?prog)\d+$/.exec(id);if(m)o[m[1]]+=p50Count(id,pl[id]);});return o;}
function p50FamSeen(o){Object.keys(o).forEach(function(f){if(o[f]>(P50.famMax[f]||0))P50.famMax[f]=o[f];});}
var _p50SaveAll=saveAll;
saveAll=function(){var r=_p50SaveAll.apply(this,arguments);p50Schedule();return r;};
var _p50SaveKnown=p47SaveKnown;
p47SaveKnown=function(){var r=_p50SaveKnown.apply(this,arguments);p50Schedule();return r;};
function p50Schedule(){if(!P50.coll)return;clearTimeout(P50.timer);P50.timer=setTimeout(p50Flush,4000);}
async function p50Flush(){
  if(!P50.coll||P50.busy)return;
  /* 2026-12-03：最初のクラウド読み込みが終わる前に保存しない。
     前は読み込みが遅いと（4秒以上）、端末の空に近い設定でクラウドの設定を上書きしてしまい、
     選んだ「学ぶ目的」などが消えて、開くたびに選ぶ画面が出ることがあった */
  if(!P50.ready){clearTimeout(P50.timer);P50.timer=setTimeout(p50Flush,2000);return;}
  P50.busy=true;clearTimeout(P50.timer);
  try{
    var pl=p50Payloads(),ids=Object.keys(pl),changed=false,tooBig="",held=[];P50.famNow=p50Fam(pl);
    for(var i=0;i<ids.length;i++){
      var id=ids[i],s=JSON.stringify(pl[id]);
      if(s===P50.sent[id])continue;
      /* 2026-12-04：記録を減らす上書きを止める。
         クラウドで見た量（単語の数・学習した日の数など）より大きく少ないデータは、
         何かの不具合で中身が空になった可能性が高いので送らない（初期化・控えから戻すときだけ許す） */
      if(!p50ShrinkOk(id,pl[id])){held.push(id);continue;}
      if(s.length>250000){tooBig="データが大きすぎて一部を保存できませんでした";continue;}
      var t=Date.now();
      try{await P50.coll.doc(id).set({t:t,v:s});}
      catch(e){
        if(e&&e.code==="unavailable"){await new Promise(function(r){setTimeout(r,800+Math.random()*800);});await P50.coll.doc(id).set({t:t,v:s});}
        else throw e;
      }
      P50.sent[id]=s;P50.meta[id]=t;changed=true;if(p50Shrinking())P50.max[id]=p50Count(id,pl[id]);else p50Seen(id,pl[id]);
    }
    if(changed){lset(P50.metaKey,P50.meta);P50.lastAt=Date.now();}
    if(p50Shrinking())P50.famMax=JSON.parse(JSON.stringify(P50.famNow));else if(!held.length)p50FamSeen(P50.famNow);
    P50.state="cloud";P50.err=tooBig||(held.length?"クラウドの記録より少ないデータでの上書きを止めました（クラウドの記録は守られています）":"");P50.held=held;
  }catch(e){
    var c=e&&e.code;
    P50.state=(c==="revoked"||c==="not_granted"||c==="invalid_argument")?"local":"error";
    P50.err=c==="invalid_argument"?"このページの共有設定では保存できません（編集できる権限が必要です）":(c==="quota_exceeded"?"保存容量の上限に達しました":"保存できませんでした。通信状態を確認してください");
  }
  P50.busy=false;
  if(ui.bnav==="settings")render();
}
async function p50Init(){
  if(P50.initing)return;P50.initing=1;
  var to=setTimeout(function(){if(P50.state==="connecting"){P50.state="local";P50.err="クラウドに接続できませんでした";if(ui.bnav==="settings")render();}},12000);
  try{
    if(!window.claude||!window.claude.use){P50.state="local";P50.err="";clearTimeout(to);P50.ready=1;P50.initing=0;return;}
    var db=await window.claude.use("db"),user=await window.claude.use("user");
    var uid=user?await user.id():null;
    if(!db||!uid){P50.state="local";P50.err=db?"Claudeにログインすると保存できます":"";clearTimeout(to);P50.ready=1;P50.initing=0;if(ui.bnav==="settings")render();return;}
    P50.db=db;
    /* 2026-12-04：クラウドの読み込みが成功するまで P50.coll（保存先）を決めない。
       前は読み込みに失敗しても保存先だけ残り、次の保存で「端末の空に近いデータ」が
       クラウドの記録を上書きするおそれがあった */
    var coll=db.collection("data/users/"+uid);
    var snap=await coll.get(),adopted=false,docs={};
    snap.docs.forEach(function(d){
      if(!d.exists)return;var body=d.data(),id=d.id;docs[id]=body;if(!body||typeof body.v!=="string")return;
      /* 設定の中の p85（AIコーチの到達テストの履歴など）は、どちらが新しくても足し合わせる */
      if(id==="settings"&&typeof p85MergeSettings==="function"){try{p85MergeSettings(JSON.parse(body.v));}catch(_){}}
      var pay=p50Payloads(),local=JSON.stringify(pay[id]),cloudObj=null;
      try{cloudObj=JSON.parse(body.v);}catch(_){return;}            /* 壊れた文書は読まない（上書きもしない：P50.max に入れて守る） */
      p50Seen(id,cloudObj);
      if(body.v===local){P50.sent[id]=body.v;P50.meta[id]=body.t;return;}
      if((body.t||0)>(P50.meta[id]||0)||/^lg\d/.test(id)||id==="lis"){
        /* 端末の方が量が多いのにクラウドで置きかえるときは、端末の分を控えに残す（設定の「控えから戻す」で戻せる） */
        if(typeof p113KeepLocal==="function"&&p50Count(id,pay[id])>p50Count(id,cloudObj))p113KeepLocal(pay);
        try{p50Adopt(id,cloudObj);P50.sent[id]=body.v;P50.meta[id]=body.t;adopted=true;}catch(_){}
      }
    });
    clearTimeout(to);
    (function(){var cl={};Object.keys(docs).forEach(function(id){var b=docs[id];if(b&&typeof b.v==="string"&&/^c?prog\d+$/.test(id)){try{cl[id]=JSON.parse(b.v);}catch(_){}}});p50FamSeen(p50Fam(cl));})();
    P50.coll=coll;
    lset(P50.metaKey,P50.meta);
    P50.state="cloud";P50.err="";P50.lastAt=Date.now();P50.ready=1;
    if(adopted){_p50SaveAll();toast("クラウドの記録を読み込みました");render();}
    try{if(typeof p113AfterLoad==="function")p113AfterLoad(docs);}catch(_){}
    p50Flush();
    if(!P50.visHook){P50.visHook=1;document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")p50Flush();});}
  }catch(e){
    clearTimeout(to);P50.state="error";P50.err="クラウドの記録を読み込めませんでした。読み込めるまでクラウドへは保存しません（この端末には保存しています）";
    /* 読み込めなかったときは、少しあとにもう一度読みにいく（保存はしない） */
    clearTimeout(P50.retry);P50.retry=setTimeout(p50Init,30000);
  }
  P50.ready=1;P50.initing=0;                       /* 読み込みが終わった（成功・失敗どちらでも）。保存は P50.coll があるときだけ */
  if(ui.bnav==="settings")render();
}
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="visible"&&!P50.coll&&P50.db&&!P50.initing)p50Init();});
setTimeout(p50Init,0);
/* ---- バックアップ（書き出し・読み込み） ---- */
exportData=async function(){
  var data={appVersion:APP_VERSION,dataVersion:DATA_VERSION,exportedAt:new Date().toISOString(),settings:settings,vocabProgress:progress,composeProgress:cprogress,knownWords:p47Known,streak:appHist.streak,learningHistory:appHist.days,totals:appHist.totals,coachLog:(typeof P85!=="undefined"?P85.log:undefined)};
  var json=JSON.stringify(data,null,2),name=(P47_LANG==="ky"?"kyrgyz":"russian")+"_backup_"+todayKey()+".json";
  try{
    var dl=window.claude&&window.claude.use?await window.claude.use("downloads"):null;
    if(dl){await dl.save({filename:name,data:json});toast("バックアップを保存しました");return;}
  }catch(e){if(e&&e.code!=="unavailable"){toast("保存を取りやめました");return;}}
  var blob=new Blob([json],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(url);a.remove();},200);toast("バックアップを書き出しました");
};
importData=function(){
  var inp=document.createElement("input");inp.type="file";inp.accept="application/json,.json";
  inp.onchange=function(){var f=inp.files[0];if(!f)return;var r=new FileReader();
    r.onload=function(){try{var d=JSON.parse(r.result);
      if(!confirm("バックアップの内容で今の記録を置き換えます。よろしいですか？"))return;
      if(d.vocabProgress)progress=d.vocabProgress;if(d.composeProgress)cprogress=d.composeProgress;
      if(d.settings)Object.keys(d.settings).forEach(function(k){settings[k]=d.settings[k];});
      if(d.knownWords){p47Known=d.knownWords;lset(P47_KNOWN_KEY,p47Known);}
      if(d.coachLog&&typeof p85Merge==="function"){Object.keys(d.coachLog).forEach(function(m){p85Merge(m,d.coachLog[m]);});p85SaveLocal();}if(d.streak)appHist.streak=d.streak;if(d.learningHistory)appHist.days=d.learningHistory;if(d.totals)appHist.totals=d.totals;
      saveAll();render();toast("バックアップを読み込みました");}catch(e){toast("ファイルを読み込めませんでした");}};
    r.readAsText(f);};
  inp.click();
};
/* ---- 設定画面：データの保存 ---- */
var _p50Settings=renderSettings;
renderSettings=function(embed){
  var h=String(_p50Settings(embed)),st=P50.state,tm="";
  if(P50.lastAt){var d=new Date(P50.lastAt);tm=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0");}
  var head=st==="cloud"?'<b>クラウドに自動保存中</b><small>Claudeアカウントに保存され、どの端末で開いても同じ記録から続けられます。記録はあなただけが見られます。'+(tm?' 最終確認 '+tm:'')+'</small>'
    :st==="connecting"?'<b>クラウドに接続中…</b><small>少しお待ちください</small>'
    :st==="error"?'<b>保存できていません</b><small>'+esc(P50.err)+'。次の操作のときにもう一度試します。</small>'
    :'<b>この端末だけに保存</b><small>'+(P50.err?esc(P50.err)+'。':'')+'ブラウザのデータを消すと記録も消えます。下のボタンでバックアップを取ってください。</small>';
  var s='<div class="p47-set p50-save'+(st==="cloud"?" ok":"")+'"><div class="p50-row"><span class="p50-ic p48-ill">'+p48Art(st==="cloud"?"home":"case",30)+'</span><div class="p47-setrow">'+head+'</div></div>'+
    '<div class="p50-btns">'+(st==="cloud"?'<button type="button" class="p47-btn" data-act="p50sync">今すぐ保存</button>':'')+
    '<button type="button" class="p47-btn" data-act="p50export">バックアップを書き出す</button><button type="button" class="p47-btn" data-act="p50import">バックアップから戻す</button></div></div>';
  return h.replace('<div class="p47-set"><div class="p47-setrow"><div><b>1日のチャレンジ数</b>',s+'<div class="p47-set"><div class="p47-setrow"><div><b>1日のチャレンジ数</b>');
};
document.addEventListener("click",function(e){
  var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;
  var a=el.getAttribute("data-act");
  if(a!=="p50sync"&&a!=="p50export"&&a!=="p50import")return;
  e.stopImmediatePropagation();e.preventDefault();
  if(a==="p50sync"){P50.sent={};p50Flush().then(function(){toast(P50.state==="cloud"?"クラウドに保存しました":"保存できませんでした");});return;}
  if(a==="p50export"){exportData();return;}
  if(a==="p50import"){importData();return;}
},true);
(function(){
  var css='.p50-row{display:flex;gap:12px;align-items:flex-start}.p50-ic{width:48px;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;flex:0 0 auto}'+
    '.p50-save .p47-setrow b{font-size:15px}.p50-save .p47-setrow small{line-height:1.6;margin-top:4px}.p50-save.ok{border-color:color-mix(in srgb,var(--accent) 45%,var(--line))}'+
    '.p50-btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.p50-btns .p47-btn{font-size:12.5px;padding:11px 6px}.p50-btns .p47-btn:first-child:nth-last-child(3){grid-column:1/-1;background:var(--accent);border-color:var(--accent);color:#fff}';
  try{var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);}catch(_){}
})();
