/* ===== Phase130：キルギス語版でも「B1まで管理できるホーム」にする（2026-12-20 Yuta） =====
   Yuta：「キルギス語のほうもロシア語みたいに B1 までの管理ができるトップ画面に。3Dモデルなどはいらない。ロシア語と同じような感じに」。
   ・AI学習コーチ（今日やること・今日は何分できる？・いまの現在地と残りの時間・100日コース・勉強時間）は
     phase85/87/89/90/91/102/112 の入口を p85On()（ロシア語・キルギス語）に変えて、キルギス語版でも出すようにした。
   ・このファイルは、キルギス語版だけの調整：
     1) 検定（ТРКИ）の問題はキルギス語にないので、今日やること・100日コースに出さない（P86_LG を空に）。
     2) レベルまでの時間の目安：A1 約110・A2 約270・B1 約550時間（自習を入れた見積もり。国の検定 Kyrgyztest の授業時間の目安は B1 まで合計300〜420時間 → phase131_ky_100d）。
     3) 文法書の章のレベル：章ごとの lv（A1/A2/B1）で決める（ロシア語版は章の番号で決めている）。
     4) 学ぶ目的は「会話」だけ（検定の選択肢を出さない）。最初の案内は「今のレベル」から始める。
     5) ロシア語の章の練習問題（P82_Q）がキルギス語の章（basics・jpdiff）に混ざらないよう、キルギス語の問題だけにする。
   保存：新しい保存場所は作らない（settings.p85・settings.p102 をロシア語版と同じ形で使う。キルギス語版は保存キーが別なので混ざらない）。 */
(function(){
if(typeof P47_LANG==="undefined"||P47_LANG!=="ky")return;
var RU="ロシア"+"語";/* ビルドで「ロシア語」が「キルギス語」に置きかわるので、分けて書く */

/* 1) 検定の問題を出さない */
try{P86_LG=null;}catch(_){}

/* 2) レベルまでの時間（色はロシア語版と同じ：A1 緑・A2 青・B1 紫） */
try{P90_LV=[["A1",110,"#22A06B"],["A2",270,"#2F80ED"],["B1",550,"#8E5BE8"]];}catch(_){}

/* 3) 文法書の章のレベル（キルギス語の章。B1 の章は phase130_ky_guide で lv:"B1" をつけて足す） */
var KY_CHLV={basics:"A1",harmony:"A1",pred:"A1",plural:"A1",poss:"A1",cases:"A1",loc:"A1",dat:"A1",acc:"A1",abl:"A1",present:"A1",question:"A1",
  past:"A2",want:"A2",polite:"A2",connect:"A2",compare:"A2",jpdiff:"A2"};
try{(window.P72_GUIDE||[]).forEach(function(g){if(!g.lv&&KY_CHLV[g.id])g.lv=KY_CHLV[g.id];});}catch(_){}
P90_CHLV=function(i){var g=(window.P72_GUIDE||[])[i];return (g&&g.lv)||"A2";};

/* 5) 章の練習問題：キルギス語の章の問題だけ残す */
try{if(window.P82_Q){var ids={};(window.P72_GUIDE||[]).forEach(function(g){ids[g.id]=1;});
  Object.keys(P82_Q).forEach(function(k){if(!ids[k]||!window.P130_Q||!P130_Q[k])delete P82_Q[k];});
  if(window.P130_Q)Object.keys(P130_Q).forEach(function(k){P82_Q[k]=P130_Q[k];});}}catch(_){}

/* 100日コース：キルギス語の単語の数で（A1 は 1,067語。時間は上の目安で） */
try{P85_CRS[30].words=450;P85_CRS[60].words=950;P85_CRS[90].lv="A2";P85_CRS[90].words=1250;P85_CRS[120].words=1450;
  P85_PUR.talk.g={30:"あいさつ・自己紹介・数・値段のやりとりが短い文でできる",60:"A1のほとんど（買い物・道・食事・家族の話を短い文で）",
    90:"A1到達の目安と、A2（過去のこと・予定・お願い）の入り口",120:"A1到達と、A2の半分くらいまで"};
  P85_PUR.talk.lead="瞬間作文で毎日「言う」練習。AI会話とリスニングを1日おきに入れます。";}catch(_){}
/* 4) 目的はいつも「会話」 */
if(typeof p85Pur==="function"){p85Pur=function(){return "talk";};}
try{P102_PUR.talk="会話";}catch(_){}

/* 100日コースの画面：目的の選択肢は「会話」だけ、時間の目安をキルギス語の数字に */
if(typeof p85CourseHtml==="function"){var _ch=p85CourseHtml;
  p85CourseHtml=function(edit){
    try{if(!P85.cSel||!P85.cSel.pur)P85.cSel=Object.assign({},P85.cSel||{},{pur:"talk"});}catch(_){}
    var h=String(_ch.apply(this,arguments));
    h=h.replace(/<button type="button" role="radio"[^>]*data-act="p85cpur" data-val="(trki|both)"[\s\S]*?<\/button>/g,"");
    h=h.replace(/<div class="p85c-step"><b>1<\/b>何のために勉強しますか？<\/div>/,'<div class="p85c-step"><b>1</b>目的</div>');
    h=h.replace(/A1（入門）までは約150時間[^。]*。100日でB1に届くには1日7時間が必要なので/,
      "A1までは約110時間、A2までは約270時間、B1までは約550時間が目安です（キルギス語には公式の時間の表がないので、"+RU+"の検定の目安と、文法が規則的なことから見積もった数字です）。100日でB1に届くには1日5時間半が必要なので");
    return h;};}

/* 現在地のシート：時間の数字と参考の文をキルギス語用に */
if(typeof p90Html==="function"){var _ph=p90Html;
  p90Html=function(){var h=String(_ph.apply(this,arguments));
    h=h.replace("A1 約150・A2 約350・B1 約700時間の目安","A1 約110・A2 約270・B1 約550時間の目安");
    /* 検定の問題・ミニ模試はキルギス語版にない */
    h=h.split("到達テストかミニ模試").join("到達テスト").split("到達テスト・ミニ模試").join("到達テスト");
    h=h.replace("最後に、分野がまざった検定の10問を置きます。","最後に、話す練習（瞬間作文）を置きます。");
    h=h.replace(/<p class="p85c-fnote">参考：[\s\S]*?<\/p>/,'<p class="p85c-fnote">参考：キルギス語には、公式の学習時間の表がありません。語順が日本語と同じで、語尾のつけ方も規則的なので文法は覚えやすい一方、単語はほとんどが初めて見る言葉です。そこで B1 までの時間を、'+RU+'（約700時間）の約8割と見積もっています。</p>');
    return h;};}

/* 6) 最初の案内：目的（検定／会話）は聞かずに「今のレベル」から */
if(typeof p102ObHtml==="function"){var _ob=p102ObHtml;
  p102ObHtml=function(){var O=P102.ob;if(O&&O.step===0){O.pur="talk";O.step=1;}
    var h=String(_ob.apply(this,arguments));
    if(O&&O.step===1){
      h=h.replace('<button type="button" class="p102-obback" data-act="p102ob" data-val="back">‹ もどる</button>',O.re?'<button type="button" class="p102-obback" data-act="p102ob" data-val="close">‹ とじる</button>':'<span></span>');}
    /* 点は3つ（レベル・時間・始め方） */
    h=h.replace(/<div class="p102-obdots"><i[^>]*><\/i>/,'<div class="p102-obdots">');
    if(O&&O.step===1&&!O.re)h=h.replace('<p class="p102-obk">今のレベル</p>','<p class="p102-obk">ようこそ ・ 今のレベル</p>');
    return h;};}
})();
