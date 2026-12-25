/* ===== PHASE61: 録音済みの音声（キルギス語）。端末の読み上げより優先して再生 =====
   2026-12-25 作り直し（Yuta「問題で単語を選ぶ前に、まず読み上げてほしい。それができていない」）：
   前は1語を鳴らすのに 8MB の音声ファイルを丸ごと読み込むことがあり、読み終わるまで無音だった。
   ・音声を約210KBずつの小さなファイル audio/k/*.mp3 に分けた（一覧は audio/k/index.json：{文:[ファイル番号,位置,長さ,[単語の切れ目(10ミリ秒)]]}）。
   ・穴埋め問題は、文の録音のうち答えの単語だけを無音にして、選ぶ前に読む（p61Gap）。前は端末の別の言語の声で読んでいた。
   ・いまの問題と、このあとの数問の音声を先に読み込んでおく（p61Ahead）。同じファイルは1回だけ読む。
   ・一覧を読み終える前に「読み上げて」と言われたら、少し待ってから録音で鳴らす。
   ・iPhone は、最初に画面を押すまで音を出せない。押したときに実際に鳴らせるまで、何度でも準備し直す。 */
var P61={idx:null,ready:null,bun:{},el:null,token:0,unlocked:false,base:"audio/k/"};
function p61Norm(t){
  var s=String(t||"").toLowerCase().replace(/́/g,"");
  try{s=s.replace(/[^\p{L}\p{N}_\s\-]/gu," ");}catch(_){s=s.replace(/[.,!?;:()«»"'…—–\/]/g," ");}
  return s.replace(/\s+/g," ").trim();
}
function p61Has(text){return !!(P61.idx&&P61.idx[p61Norm(text)]);}
/* 途中で別の音に替わったら、前の再生の「終わり」をすぐ知らせる（聞き流しが次の文へ進めるように） */
function p61End(){var f=P61.fin;P61.fin=null;if(f)f(true);}
function p61El(){if(!P61.el){P61.el=new Audio();P61.el.preload="auto";}return P61.el;}
function p61Stop(){P61.token++;p61End();try{if(P61.el){P61.el.pause();}}catch(_){}}
/* 小さな音声ファイルを1つ読む（読み込み中・読み込みずみなら同じものを返す。失敗したら次にもう一度） */
function p61Bun(n){
  if(!P61.bun[n]){var ac=window.AbortController?new AbortController():null,tm=ac&&setTimeout(function(){ac.abort();},20000);
    P61.bun[n]=fetch(P61.base+n+".mp3",ac?{signal:ac.signal}:{}).then(function(r){if(!r.ok)throw new Error("http "+r.status);return r.arrayBuffer();}).then(function(b){clearTimeout(tm);return b;});
    P61.bun[n].catch(function(){delete P61.bun[n];});}
  return P61.bun[n];
}
function p61Bytes(rec){return p61Bun(rec[0]).then(function(buf){return buf.slice(rec[1],rec[1]+rec[2]);});}
/* 先に読み込む。順番に2つずつ */
function p61Warm(texts){
  if(!P61.idx)return;var L=[];texts.forEach(function(t){var r=P61.idx[p61Norm(t)];if(r&&!P61.bun[r[0]]&&L.indexOf(r[0])<0)L.push(r[0]);});
  L=L.slice(0,12);var go=function(){var n=L.shift();if(n!=null)p61Bun(n).then(go,function(){});};go();go();
}
/* いま開いている練習の、この問題と次の数問で使う言葉・文 */
function p61Ahead(){
  if(!P61.idx)return;var T=[];
  var word=function(id){var w=typeof WMAP!=="undefined"&&WMAP[id];if(!w)return;T.push(w.word);if(w.exRu)T.push(w.exRu);};
  try{if(typeof P71!=="undefined"&&P71&&P71.steps){P71.steps.slice(P71.pos,P71.pos+6).forEach(function(x){if(x.q){T.push(p61Fill(x.q));return;}word(x.id);if(x.c&&x.c.f)T.push(x.c.f.toks.join(""));});}}catch(_){}
  try{var s=ui.session;if(s&&s.list){if(s.p52&&s.p52.id)word(s.p52.id);s.list.slice(s.pos,s.pos+7).forEach(word);}}catch(_){}
  try{var c=ui.composeSession,L=c&&(c.list||c.ids);if(L)L.slice(c.pos,c.pos+5).forEach(function(id){var m=CMAP[id];if(m)T.push(m.ru);});}catch(_){}
  p61Warm(T);
}
function p61Fill(q){return String(q[0]).replace("＿",q[2]);}
/* 録音の一部（t0〜t1 秒）を無音にした音声（WAV）を作る。端末の中だけで処理する */
function p61Mute(buf,t0,t1){
  var C=window.OfflineAudioContext||window.webkitOfflineAudioContext;if(!C)return Promise.reject(new Error("no audio context"));
  var c;try{c=new C(1,1,22050);}catch(_){c=new C(1,1,44100);}
  return new Promise(function(ok,ng){var r=c.decodeAudioData(buf,ok,ng);if(r&&r.then)r.then(ok,ng);}).then(function(a){
    var d=a.getChannelData(0),sr=a.sampleRate,x0=Math.max(0,Math.round(t0*sr)),x1=Math.min(d.length,Math.round(t1*sr)),f=Math.round(sr*0.01),n=d.length;
    var out=new DataView(new ArrayBuffer(44+n*2)),str=function(p,s){for(var i=0;i<s.length;i++)out.setUint8(p+i,s.charCodeAt(i));};
    str(0,"RIFF");out.setUint32(4,36+n*2,true);str(8,"WAVEfmt ");out.setUint32(16,16,true);out.setUint16(20,1,true);out.setUint16(22,1,true);out.setUint32(24,sr,true);out.setUint32(28,sr*2,true);out.setUint16(32,2,true);out.setUint16(34,16,true);str(36,"data");out.setUint32(40,n*2,true);
    for(var i=0;i<n;i++){var g=i<x0?Math.min(1,(x0-i)/f):i>=x1?Math.min(1,(i-x1)/f):0;out.setInt16(44+i*2,Math.max(-1,Math.min(1,d[i]*g))*32767,true);}
    return out.buffer;});
}
/* いま出ている穴埋め問題：{文全体, 答えが何語目から, 何語} */
function p61GapNow(){
  var cnt=function(s){return p61Norm(s).split(" ").filter(Boolean).length;},mk=function(a,b,c){return {full:a+b+c,pre:a,post:c,from:cnt(a),n:cnt(b)};};
  try{var m=document.getElementById("p71");if(P71&&m&&m.classList.contains("show")){var x=P71.steps[P71.pos];
    if(x&&x.q){var q=String(x.q[0]).split("＿");return q.length===2?mk(q[0],x.q[2],q[1]):null;}
    if(x&&x.c&&x.c.f){var f=x.c.f,T=f.toks;return mk(T.slice(0,f.a).join(""),T.slice(f.a,f.z+1).join(""),T.slice(f.z+1).join(""));}return null;}}catch(_){}
  try{var t=ui.view==="p58test"&&ui.p58&&ui.p58.items[ui.p58.pos];if(t&&t.sent){var u=t.sent.split("＿＿＿");return u.length===2?mk(u[0],t.correct,u[1]):null;}}catch(_){}
  try{var c=ui.session&&ui.session.p52&&ui.session.p52.cloze;if(c){var v=c.sentence.split("＿＿＿");return v.length===2?mk(v[0],c.answer,v[1]):null;}}catch(_){}
  return null;
}
/* 答えの所を無音にして文を読む。録音がないときは false（端末の読み上げにまかせる） */
function p61Gap(){
  var g=p61GapNow(),r=g&&P61.idx&&P61.idx[p61Norm(g.full)],cut=r&&r[3];if(!cut||!g.n)return false;
  var t0=g.from?Math.max(0,cut[g.from-1]/100-0.03):0,t1=g.from+g.n-1<cut.length?cut[g.from+g.n-1]/100:999;
  try{window.speechSynthesis&&window.speechSynthesis.cancel();}catch(_){}
  var alt=(g.pre+" … "+g.post).trim();p61Play(g.full,null,[t0,t1]).then(function(ok){if(!ok)speak(alt);});return true;
}
/* 再生できたら true、録音が無い・失敗なら false で解決 */
function p61Play(text,rate,gap){
  var rec=P61.idx&&P61.idx[p61Norm(text)];
  if(!rec)return Promise.resolve(false);
  p61End();var my=++P61.token,late=new Promise(function(r){setTimeout(function(){r(null);},3500);});
  return Promise.race([p61Bytes(rec).then(function(b){return gap?p61Mute(b,gap[0],gap[1]):b;}),late]).then(function(buf){
    if(my!==P61.token)return true;/* 待っているあいだに次の問題へ進んだら鳴らさない */
    if(!buf)return false;
    var el=p61El(),url=URL.createObjectURL(new Blob([buf],{type:gap?"audio/wav":"audio/mpeg"}));
    return new Promise(function(resolve){
      var done=false,fin=function(ok){if(done)return;done=true;try{URL.revokeObjectURL(url);}catch(_){}resolve(ok);};
      P61.fin=fin;el.onended=function(){fin(true);};el.onerror=function(){fin(false);};el.onpause=function(){if(my!==P61.token)fin(true);};
      el.src=url;P61.busy=my;
      try{el.playbackRate=Math.max(0.5,Math.min(1.5,(rate||settings.ruRate||0.9)/0.9));}catch(_){}
      var p=el.play();if(p&&p.then)p.then(function(){P61.unlocked=true;},function(){fin(my!==P61.token);});
      setTimeout(function(){fin(true);},20000);
    });
  }).catch(function(){return my!==P61.token;}).then(function(v){if(P61.busy===my)P61.busy=0;return v;});
}
(function(){
  if(typeof P47_LANG==="undefined"||P47_LANG!=="ky"||!window.fetch)return;
  /* 一覧の読み込み。失敗したら 3秒・10秒・30秒あとにもう一度（電波が悪いとき） */
  var load=function(k){return fetch(P61.base+"index.json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){P61.idx=j;p61Ahead();if(ui.bnav==="settings")render();return true;})
    .catch(function(){if([3000,10000,30000][k])setTimeout(function(){load(k+1);},[3000,10000,30000][k]);return false;});};
  P61.ready=load(0);
  document.addEventListener("click",function(){setTimeout(p61Ahead,80);},true);
  /* iPhone では、画面を押したときに一度鳴らしておくと、そのあと自動で鳴らせる。スクロールの指では許可されないので、成功するまでくり返す */
  var unlock=function(){if(P61.unlocked||P61.busy)return;try{var el=p61El();el.src="data:audio/mpeg;base64,//MoxAAAAANIAAAAAExBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV//MoxDsAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV//MoxHYAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV//MoxLEAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVMQU1FMy4xMDBVVVVVVVVVVVVV//MoxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MoxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MoxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//MoxMQAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV";var p=el.play();if(p&&p.then)p.then(function(){P61.unlocked=true;},function(){});else P61.unlocked=true;}catch(_){}};
  document.addEventListener("touchend",unlock,true);document.addEventListener("click",unlock,true);
  /* 一覧がまだのときは、最大2.5秒だけ待つ */
  var wait=function(){return P61.idx?Promise.resolve():Promise.race([P61.ready,new Promise(function(r){setTimeout(r,2500);})]);};
  var _spk=speak;
  var say=function(text,rate){
    var a=arguments;
    if(!p61Has(text)){p61Stop();return _spk.apply(window,a);}
    try{window.speechSynthesis&&window.speechSynthesis.cancel();}catch(_){}
    p61Play(text,rate).then(function(ok){if(!ok)_spk.apply(window,a);});
  };
  speak=function(text,rate){
    if(P61.idx||P61.gave)return say(text,rate);
    p61Stop();var my=P61.token;wait().then(function(){if(!P61.idx)P61.gave=1;if(my===P61.token)say(text,rate);});
  };
  var _su=speakUtterance;
  speakUtterance=function(text,lang,rate,voice){
    var a=arguments,self=this;
    if(String(lang||"").indexOf("ja")===0)return _su.apply(this,a);
    var my=P61.token;return wait().then(function(){if(my!==P61.token)return;if(!p61Has(text))return _su.apply(self,a);
      return p61Play(text,rate).then(function(ok){if(!ok)return _su.apply(self,a);});});
  };
  try{var ss=window.speechSynthesis;if(ss&&ss.cancel){var _c=ss.cancel.bind(ss);ss.cancel=function(){p61Stop();return _c();};}}catch(_){}
  var _set=renderSettings;
  renderSettings=function(embed){
    var h=String(_set.apply(this,arguments));
    return h+'<div class="p61-note">'+(P61.idx?'キルギス語は録音音声（'+Object.keys(P61.idx).length.toLocaleString()+'件）で再生します。録音が無い文は端末の読み上げになります。<br>音声：Ulutsoft LLC がキルギス共和国国語委員会（Mamtil）のために作った音声モデル（研究・教育向けの利用条件）で合成':'録音音声を読み込めないため、端末の読み上げを使っています。')+'</div>';
  };
  var st=document.createElement("style");st.textContent='.p61-note{font-size:11.5px;color:var(--muted);line-height:1.7;margin:18px 4px 8px}';document.head.appendChild(st);
})();
