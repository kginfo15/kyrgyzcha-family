/* ===== PHASE104-ART: 分かりにくい単語の絵の描き直し 第2弾（2026-12-03 Yuta「問題を解いていて絵が分かりにくいところがある。一通り見て、分かりにくい絵・足りない絵は直して。より分かりやすい絵に」） =====
   全2,340語の絵をもう一度一覧で点検し、記号・矢印・数字だけで意味が伝わりにくかった絵を、場面の絵に描き直す。
   第1弾（phase92_art_time.js）と同じ見た目（濃い紺の背景＋明るい差し色）と、同じ部品 P92KIT を使う。
   - 対になる言葉は同じ道具で描き、違いだけが目に入るようにする
       小さい⇔大きい（同じボール）、低い（高い塔のとなり）、薄い（厚い本のとなり）、より良い⇔より悪い（同じテスト用紙）
       なぜなら⇔だから（同じ「太陽→水を飲む」の2コマ。光っている方が答え）
       よく・時々・いつも・まれに・ふつう・決して〜ない（同じ1週間のカレンダー。走った日にくつのマーク）
   - 文字はできるだけ使わない（数字・記号は最小限）
   すべてこのアプリのために一から描いたSVG。既存の P67_ART のキーを上書きするので、同じキーを使う単語すべてに効く。 */
(function(A){
  var K=window.P67KIT,Q=window.P92KIT;if(!A||!K||!K.fig||!Q)return;
  var fig=K.fig,T=K.T,g=Q.g,C=Q.C,two=Q.two,clock=Q.clock,star=Q.star,spark=Q.spark,check=Q.check,badge=Q.badge,plate=Q.plate,sapling=Q.sapling,bigtree=Q.bigtree;
  var BG_NIGHT=Q.BG_NIGHT,BG_ROAD=Q.BG_ROAD,BG_ROOM=Q.BG_ROOM,STARS=Q.STARS;
  var SK="#F2C39A",NAVY="#172554",DEEP="#0F172A",GOLD="#FBBF24",CYAN="#22D3EE",LIME="#A3E635",PINK="#F472B6",RED="#F43F5E",WHITE="#F8FAFC",GREEN="#22C55E",BLUE="#3B82F6";
  /* ---- 部品 ---- */
  function cross(x,y,s){return g(x,y,s||1,'<circle r="7" fill="'+RED+'"/><path d="M-3 -3l6 6M3 -3l-6 6" stroke="#fff" stroke-width="2" stroke-linecap="round"/>');}
  function apple(x,y,s,c){return g(x,y,s||1,'<path d="M0 -5q-5-3-8 1t0 10q4 5 8 2 4 3 8-2t0-10q-3-4-8-1z" fill="'+(c||"#EF4444")+'"/><path d="M0 -5q0-4 3-6" stroke="#78350F" stroke-width="1.2" fill="none"/><path d="M1 -8q4-3 6 0-3 2-6 0z" fill="#22C55E"/>');}
  function cup(x,y,s,c,steam){return g(x,y,s||1,'<path d="M-8 -6h16l-2 14h-12z" fill="'+(c||WHITE)+'"/><path d="M8 -3q5 0 5 4t-6 4" stroke="'+(c||WHITE)+'" stroke-width="2" fill="none"/>'+(steam?'<path d="M-3 -9q-2-3 0-6M3 -9q-2-3 0-6" stroke="#CBD5E1" stroke-width="1.2" fill="none"/>':''));}
  function umbrella(x,y,s,c){return g(x,y,s||1,'<path d="M-14 0q0-12 14-12t14 12q-3-3-7 0-3-3-7 0-3-3-7 0-4-3-7 0z" fill="'+(c||PINK)+'"/><path d="M0 0v12q0 3-3 3t-3-3" stroke="#CBD5E1" stroke-width="1.8" fill="none" stroke-linecap="round"/>');}
  function cloud(x,y,s,c){return g(x,y,s||1,'<path d="M-14 4q0-8 8-8 2-6 9-5 7 1 7 8 6 1 5 7z" fill="'+(c||"#64748B")+'"/>');}
  function rain(x,y,s){return g(x,y,s||1,'<path d="M-8 8l-2 5M0 8l-2 5M8 8l-2 5" stroke="#7DD3FC" stroke-width="1.6" stroke-linecap="round"/>');}
  function sun(x,y,r){var s='';for(var i=0;i<8;i++){var a=i*Math.PI/4;s+='<path d="M'+(x+Math.cos(a)*(r+2)).toFixed(1)+' '+(y+Math.sin(a)*(r+2)).toFixed(1)+'L'+(x+Math.cos(a)*(r+6)).toFixed(1)+' '+(y+Math.sin(a)*(r+6)).toFixed(1)+'" stroke="'+GOLD+'" stroke-width="2" stroke-linecap="round"/>';}return s+'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+GOLD+'"/>';}
  function bulb(x,y,s,on){return g(x,y,s||1,(on?'<circle r="12" fill="'+GOLD+'" opacity=".25"/>':'')+'<path d="M-6 2q-3-3-3-7a9 9 0 0 1 18 0q0 4-3 7v4h-12z" fill="'+(on?GOLD:"#64748B")+'"/><rect x="-5" y="7" width="10" height="4" rx="1" fill="#94A3B8"/>'+(on?'<path d="M-15 -5h-4M15 -5h4M0 -18v-4M-11 -15l-3-3M11 -15l3-3" stroke="'+GOLD+'" stroke-width="1.8" stroke-linecap="round"/>':''));}
  function ball(x,y,r,c){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(c||RED)+'"/><path d="M'+(x-r)+' '+y+'q'+r+' '+(r*0.5)+' '+(2*r)+' 0" stroke="#fff" stroke-width="'+(r*0.12).toFixed(1)+'" fill="none" opacity=".8"/><circle cx="'+(x-r*0.35)+'" cy="'+(y-r*0.4)+'" r="'+(r*0.18).toFixed(1)+'" fill="#fff" opacity=".6"/>';}
  function shoe(x,y,s,c){return g(x,y,s||1,'<path d="M-8 2q0-5 3-6l3 1 2-3h4q1 3 4 4t3 4z" fill="'+(c||CYAN)+'"/><rect x="-8" y="2" width="19" height="2" fill="#fff"/>');}
  function paper(x,y,s,inner){return g(x,y,s||1,'<rect x="-11" y="-14" width="22" height="28" rx="2" fill="'+WHITE+'"/><path d="M-7 -8h14M-7 -3h14M-7 2h9" stroke="#CBD5E1" stroke-width="1.4"/>'+(inner||''));}
  function arrowR(x1,y,x2,c,w){return '<path d="M'+x1+' '+y+'H'+(x2-5)+'" stroke="'+(c||GOLD)+'" stroke-width="'+(w||2.4)+'" stroke-linecap="round"/><path d="M'+(x2-6)+' '+(y-4.5)+'L'+x2+' '+y+'L'+(x2-6)+' '+(y+4.5)+'z" fill="'+(c||GOLD)+'"/>';}
  function arrowL(x1,y,x2,c,w){return '<path d="M'+x1+' '+y+'H'+(x2+5)+'" stroke="'+(c||GOLD)+'" stroke-width="'+(w||2.4)+'" stroke-linecap="round"/><path d="M'+(x2+6)+' '+(y-4.5)+'L'+x2+' '+y+'L'+(x2+6)+' '+(y+4.5)+'z" fill="'+(c||GOLD)+'"/>';}
  function q(x,y,sz,c){return T(x,y,"?",sz||12,c||GOLD,900);}
  function ex(x,y,sz,c){return T(x,y,"!",sz||12,c||GOLD,900);}
  function heart(x,y,s,c){return g(x,y,s||1,'<path d="M0 4l-6-6q-3-4 0-6t6 2q3-4 6-2t0 6z" fill="'+(c||RED)+'"/>');}
  function book(x,y,w,h,c){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="1.5" fill="'+(c||BLUE)+'"/><rect x="'+(x+w-3)+'" y="'+(y+1)+'" width="2" height="'+(h-2)+'" fill="#fff" opacity=".7"/>';}
  /* 1週間のカレンダー：走った日にくつのマーク。on は7日ぶんの 0/1 */
  function week(on,extra){var s='<rect x="6" y="20" width="84" height="30" rx="6" fill="'+WHITE+'"/><rect x="6" y="20" width="84" height="9" rx="6" fill="'+CYAN+'"/><rect x="6" y="25" width="84" height="4" fill="'+CYAN+'"/>';
    for(var i=0;i<7;i++){var x=9+i*11.6;s+='<rect x="'+x+'" y="31" width="10" height="16" rx="2" fill="'+(on[i]?"#DCFCE7":"#F1F5F9")+'"/>'+(on[i]?shoe(x+5,41,0.5,GREEN):'');}
    return C(BG_ROOM,s+(extra||''));}
  /* 2コマで「原因 → 結果」 */
  var SUNP='<rect x="9" y="64" width="32" height="6" fill="#B45309" opacity=".5"/>'+sun(25,40,9);
  var DRINK=fig(71,34,0.48,{shirt:CYAN,pose:"hold",sad:1})+'<path d="M71 47h6l-1 8h-4z" fill="#BAE6FD"/><path d="M62 30q-2 3 0 4 2-1 0-4z" fill="#7DD3FC"/><path d="M80 28q-2 3 0 4 2-1 0-4z" fill="#7DD3FC"/>';

  /* ================= あいさつ・返事 ================= */
  /* 分かりました：頼まれて、指で OK の輪をつくってうなずく */
  A.w2_alright=C(BG_ROOM,
    fig(24,40,0.6,{shirt:"#A855F7",pose:"point",hair:"long",hairc:"#5B3A29",skirt:"#1E3A8A"})+'<rect x="6" y="6" width="30" height="20" rx="7" fill="'+WHITE+'"/><path d="M18 26l3 5 3-5z" fill="'+WHITE+'"/>'+paper(21,16,0.45)+
    fig(70,40,0.6,{shirt:CYAN,pose:"wave"})+'<rect x="58" y="4" width="34" height="20" rx="7" fill="'+GREEN+'"/><path d="M66 24l3 5 3-5z" fill="'+GREEN+'"/>'+T(75,19,"OK",12,"#fff",900));
  /* できます・よいですか：手をあげて「いいですか？」→ 相手が緑の丸の札を出す */
  A.w2_may=C(BG_ROOM,
    fig(24,40,0.6,{shirt:"#F43F5E",pose:"wave"})+'<rect x="2" y="4" width="22" height="18" rx="6" fill="'+WHITE+'"/>'+q(13,18,13,"#1E3A8A")+
    fig(70,40,0.6,{shirt:"#64748B",pose:"wave",glasses:1})+g(84,16,1,'<rect x="-11" y="-11" width="22" height="22" rx="4" fill="'+WHITE+'"/><circle r="7" fill="none" stroke="'+GREEN+'" stroke-width="3"/>'));
  /* もちろん：胸をはって両手で親指を立てる、大きなチェック */
  A.w2_ofcourse=C(BG_NIGHT,
    '<ellipse cx="48" cy="82" rx="22" ry="4" fill="'+GOLD+'" opacity=".3"/>'+fig(48,40,0.64,{shirt:GREEN,pose:"both"})+
    g(36,36,0.9,'<rect x="-3" y="-2" width="6" height="6" rx="2" fill="'+SK+'"/><rect x="-1.4" y="-7" width="3" height="6" rx="1.5" fill="'+SK+'"/>')+g(60,36,0.9,'<rect x="-3" y="-2" width="6" height="6" rx="2" fill="'+SK+'"/><rect x="-1.4" y="-7" width="3" height="6" rx="1.5" fill="'+SK+'"/>')+
    check(78,18,1.6)+spark(16,22,0.8)+spark(22,58,0.6,CYAN)+spark(82,50,0.6));
  /* 分かる・理解する：本を読んで、頭の上の電球がパッと点く */
  A.understand=C(BG_ROOM,
    fig(40,44,0.6,{shirt:BLUE,pose:"hold"})+g(40,58,1,'<path d="M-12 -4l12 3 12-3v12l-12 3-12-3z" fill="'+WHITE+'"/><path d="M0 -1v12" stroke="#94A3B8"/>')+
    bulb(40,14,0.9,1)+check(72,24,1.2)+'<path d="M58 44q8-4 8-12" stroke="'+GOLD+'" stroke-width="1.4" stroke-dasharray="2 2" fill="none"/>');

  /* ================= 大きさ・形 ================= */
  A.w2_small=two(ball(25,60,5,RED)+spark(34,48,0.5),ball(71,50,15,RED),0);
  A.w2_big=two(ball(25,60,5,RED),ball(71,50,15,RED)+spark(86,30,0.6),1);
  /* 低い：となりの高い塔とくらべて、低いへい */
  A.w2_low=two('<rect x="11" y="56" width="28" height="12" fill="#B45309"/><path d="M11 56h28M15 56v12M21 56v12M27 56v12M33 56v12" stroke="#78350F" stroke-width="1"/>'+fig(20,46,0.3,{shirt:CYAN})+'<path d="M40 56v12" stroke="'+GOLD+'" stroke-width="1.6"/>',
    '<rect x="64" y="20" width="14" height="48" fill="#94A3B8"/><path d="M62 20h18l-9-6z" fill="#64748B"/><rect x="68" y="26" width="6" height="5" fill="#FDE68A"/><rect x="68" y="36" width="6" height="5" fill="#FDE68A"/><rect x="68" y="46" width="6" height="5" fill="#FDE68A"/>',0);
  /* 薄い・細い：厚い本のとなりの、薄いノート／細いえんぴつ */
  A.w2_thin=two('<rect x="12" y="52" width="26" height="3" rx="1" fill="'+CYAN+'"/><path d="M14 44h22" stroke="'+GOLD+'" stroke-width="1.4"/><rect x="22" y="30" width="2" height="18" rx="1" fill="'+GOLD+'"/><path d="M22 30l1-4 1 4z" fill="'+SK+'"/>',
    book(58,40,26,15,"#1E40AF")+'<path d="M60 42h22M60 45h22M60 48h22M60 51h22" stroke="#fff" stroke-width=".8" opacity=".6"/><rect x="66" y="22" width="9" height="14" rx="2" fill="#F59E0B"/>',0);
  /* 軽い・簡単：大きな羽を、指1本で楽々持ち上げる */
  A.w2_light=C(BG_ROOM,
    fig(40,40,0.62,{shirt:"#F59E0B",pose:"wave"})+g(56,18,1,'<path d="M0 14q-4-20 10-28 6 14-10 28z" fill="'+WHITE+'"/><path d="M0 14q3-12 8-22" stroke="#94A3B8" stroke-width="1" fill="none"/>',10)+
    spark(76,12,0.7)+g(76,60,1,'<rect x="-12" y="-2" width="24" height="10" rx="2" fill="#94A3B8"/><rect x="-8" y="0" width="16" height="5" rx="1" fill="'+DEEP+'"/>'+T(0,4.6,"0",5,LIME,900)));
  /* 別の：同じ青いシャツが並ぶ中から、ちがう色の1枚を選ぶ */
  function tee(x,y,c){return g(x,y,1,'<path d="M-6 -8l-6 3 2 5 3-1v11h14v-11l3 1 2-5-6-3q-1 3-6 3t-6-3z" fill="'+c+'"/>');}
  A.w2_other=C(BG_ROOM,'<path d="M6 22h84" stroke="#94A3B8" stroke-width="1.6"/>'+tee(18,36,BLUE)+tee(38,36,BLUE)+tee(58,36,BLUE)+
    '<rect x="68" y="20" width="22" height="32" rx="5" fill="none" stroke="'+GOLD+'" stroke-width="2"/>'+tee(79,36,"#F97316")+fig(50,58,0.36,{shirt:"#A855F7",pose:"point"})+spark(88,16,0.5));
  /* 全部：6つのリンゴが全部かごに入って、全部にチェック */
  A.w2_all=C(BG_NIGHT,'<path d="M14 46h68l-8 28h-52z" fill="#B45309"/><path d="M14 46h68" stroke="#78350F" stroke-width="2"/>'+
    [0,1,2,3,4,5].map(function(i){var x=24+(i%3)*24,y=i<3?40:30;return apple(x,y,1.1);}).join("")+
    '<rect x="8" y="12" width="80" height="66" rx="10" fill="none" stroke="'+GOLD+'" stroke-width="2" stroke-dasharray="4 3"/>'+check(82,14,1.2));
  /* 新しい：リボンのついた、ぴかぴかの新しい自転車 */
  A.w2_new=C(BG_ROOM,
    g(48,58,1,'<circle cx="-18" cy="6" r="11" fill="none" stroke="#CBD5E1" stroke-width="2.6"/><circle cx="18" cy="6" r="11" fill="none" stroke="#CBD5E1" stroke-width="2.6"/><path d="M-18 6l10-18h18l8 18M-8 -12l8 18 10-18M-11 -16h7M10 -12l-2-6h6" stroke="'+RED+'" stroke-width="2.6" fill="none" stroke-linejoin="round"/>')+
    g(46,40,1,'<path d="M0 0q-8-8-10-2t10 2q8-8 10-2t-10 2z" fill="'+GOLD+'"/><circle r="2" fill="#F59E0B"/>')+spark(18,24,0.9)+spark(80,22,0.8,CYAN)+spark(74,42,0.5)+spark(24,46,0.5,CYAN));

  /* ================= どのくらい ================= */
  /* たくさん：かごからあふれるほどのリンゴ */
  A.m_mnogo=C(BG_NIGHT,'<path d="M14 56h68l-8 22h-52z" fill="#B45309"/>'+
    [[22,50],[34,48],[46,47],[58,48],[70,50],[28,40],[40,38],[52,38],[64,40],[34,30],[46,28],[58,30],[46,19],[82,72],[12,74]].map(function(p){return apple(p[0],p[1],1);}).join(""));
  /* 少ない：大きなかごに、リンゴが2つだけ。人はがっかり */
  A.m_malo=C(BG_NIGHT,'<path d="M10 56h56l-7 22h-42z" fill="#B45309"/>'+apple(28,50,1)+apple(44,51,1)+fig(80,40,0.5,{shirt:"#64748B",sad:1}));
  /* 少し：スプーンでほんの少しだけ砂糖を入れる */
  A.m_nemnogo=C(BG_ROOM,cup(40,62,1.6,WHITE,1)+g(54,34,1,'<path d="M-22 -8l18 8" stroke="#CBD5E1" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="0" cy="2" rx="6" ry="3" fill="#CBD5E1"/><circle cx="-1" cy="0" r="1.4" fill="#fff"/><circle cx="1.5" cy="1" r="1.2" fill="#fff"/>')+
    '<g fill="#fff"><circle cx="50" cy="44" r="1"/><circle cx="47" cy="49" r=".9"/></g>'+'<circle cx="49" cy="46" r="8" fill="none" stroke="'+GOLD+'" stroke-width="1.4" stroke-dasharray="2 2"/>');
  /* ほんの少し：スポイトから1滴だけ */
  A.w3_little=C(BG_ROOM,g(48,26,1,'<rect x="-3" y="-18" width="6" height="22" rx="2" fill="#E2E8F0"/><path d="M-3 4l3 8 3-8z" fill="#E2E8F0"/><rect x="-5" y="-26" width="10" height="9" rx="4" fill="'+RED+'"/>')+
    '<path d="M48 46q-3 5 0 7 3-2 0-7z" fill="#38BDF8"/>'+cup(48,66,1.6,"#94A3B8")+'<circle cx="48" cy="46" r="10" fill="none" stroke="'+GOLD+'" stroke-width="1.4" stroke-dasharray="2 2"/>');
  /* かなり：温度計がかなり上まで来ていて、汗をかく */
  A.m_dovolno=C(BG_ROOM,g(26,40,1,'<rect x="-4" y="-26" width="8" height="40" rx="4" fill="'+WHITE+'"/><rect x="-2" y="-16" width="4" height="30" fill="'+RED+'"/><circle cy="16" r="7" fill="'+RED+'"/><path d="M5 -20h3M5 -10h3M5 0h3" stroke="#94A3B8"/>')+
    fig(64,40,0.6,{shirt:CYAN,sad:1})+'<path d="M52 34q-2 3 0 4 2-1 0-4zM76 32q-2 3 0 4 2-1 0-4z" fill="#7DD3FC"/>'+sun(80,12,5));
  /* まったく・完全に：電池が100%、すみずみまでいっぱい */
  A.m_sovsem=C(BG_NIGHT,g(48,46,1,'<rect x="-30" y="-16" width="56" height="32" rx="6" fill="none" stroke="'+WHITE+'" stroke-width="3"/><rect x="28" y="-6" width="5" height="12" rx="1.5" fill="'+WHITE+'"/>'+[0,1,2,3,4].map(function(i){return '<rect x="'+(-26+i*10.6)+'" y="-12" width="9" height="24" rx="2" fill="'+GREEN+'"/>';}).join(""))+
    T(48,82,"100%",12,LIME,900)+spark(14,18,0.8)+spark(84,20,0.7,CYAN));
  /* ほとんど：ゴールのテープまであと少しのところを走る */
  A.m_pochti=C(BG_ROAD,'<path d="M80 30v36" stroke="'+WHITE+'" stroke-width="1.6"/><path d="M80 30h12v8h-12z" fill="'+GOLD+'"/><path d="M80 52h16" stroke="'+RED+'" stroke-width="2"/>'+
    g(64,0,1,fig(0,36,0.52,{shirt:"#F43F5E",walk:1,pose:"both"}),10)+'<path d="M10 74h48" stroke="'+CYAN+'" stroke-width="3"/><path d="M58 74h20" stroke="'+CYAN+'" stroke-width="3" stroke-dasharray="2 2" opacity=".6"/><circle cx="58" cy="74" r="3" fill="'+GOLD+'"/>');
  /* 〜だけ：からっぽの棚に、リンゴが1つだけ（スポットライト） */
  A.tolko=C(BG_NIGHT,'<path d="M40 0l-12 70h40L56 0z" fill="'+GOLD+'" opacity=".12"/><rect x="8" y="66" width="80" height="4" fill="#94A3B8"/><rect x="8" y="40" width="80" height="3" fill="#475569"/>'+apple(48,58,1.4)+badge(80,18,"1",GOLD));
  /* 〜もまた・同様に：「アイスが好き」「わたしも！」二人とも同じアイス */
  function ice(x,y){return g(x,y,1,'<path d="M-4 0l4 10 4-10z" fill="#F59E0B"/><circle cy="-2" r="4.6" fill="'+PINK+'"/>');}
  A.tozhe=C(BG_ROOM,fig(26,40,0.58,{shirt:"#A855F7",pose:"hold"})+ice(26,50)+heart(26,16,1)+fig(70,40,0.58,{shirt:CYAN,pose:"hold"})+ice(70,50)+heart(70,16,1)+T(48,30,"=",16,GOLD,900));
  /* より良い／より悪い：同じテスト用紙。点数が上がる（右が光る）／下がる */
  A.c_luchshe=two(paper(25,46,1,T(0,10,"60",9,"#64748B",900)),paper(71,46,1,T(0,10,"90",9,GREEN,900))+g(86,30,1,'<path d="M0 8V-6M-5 -1l5-6 5 6" stroke="'+GREEN+'" stroke-width="2.6" fill="none"/>')+spark(60,26,0.5),1);
  A.c_khuzhe=two(paper(25,46,1,T(0,10,"90",9,"#64748B",900)),paper(71,46,1,T(0,10,"60",9,RED,900))+g(86,30,1,'<path d="M0 -8V6M-5 1l5 6 5-6" stroke="'+RED+'" stroke-width="2.6" fill="none"/>'),1);
  /* 最も：3つの塔のうち、いちばん高い塔に王冠 */
  A.c_samyy=C(BG_NIGHT,'<rect x="12" y="52" width="16" height="26" fill="#64748B"/><rect x="40" y="26" width="16" height="52" fill="'+CYAN+'"/><rect x="68" y="42" width="16" height="36" fill="#64748B"/>'+
    g(48,18,1,'<path d="M-9 4l-1-10 5 5 5-8 5 8 5-5-1 10z" fill="'+GOLD+'"/>')+spark(30,20,0.6)+spark(66,16,0.6,CYAN));
  /* 〜よりも：大きな犬 ＞ 小さな犬 */
  function dog(x,y,s,c){return g(x,y,s,'<ellipse cx="0" cy="0" rx="12" ry="7" fill="'+(c||"#D97706")+'"/><circle cx="12" cy="-6" r="6" fill="'+(c||"#D97706")+'"/><path d="M14 -12l3-4 1 5z" fill="#92400E"/><circle cx="14" cy="-7" r="1" fill="'+DEEP+'"/><path d="M-8 5v8M-3 5v8M5 5v8M9 5v8" stroke="'+(c||"#D97706")+'" stroke-width="3"/><path d="M-12 -2q-5-3-6-8" stroke="'+(c||"#D97706")+'" stroke-width="2.4" fill="none"/>');}
  A.c_chem=C(BG_ROOM,dog(26,58,1.4)+T(62,64,">",22,GOLD,900)+dog(78,68,0.6,"#FBBF24"));

  /* ================= 頻度：同じ1週間のカレンダー ================= */
  A.f_vsegda=week([1,1,1,1,1,1,1],fig(80,58,0.34,{shirt:GREEN,walk:1,pose:"both"})+T(40,70,"7/7",10,LIME,900));
  A.f_chasto=week([1,1,0,1,1,0,1],T(48,70,"5/7",10,LIME,900));
  A.f_obychno=week([1,1,1,1,1,0,0],T(48,70,"",10,LIME,900)+'<rect x="7" y="29" width="58" height="20" rx="3" fill="none" stroke="'+GOLD+'" stroke-width="1.4" stroke-dasharray="3 2"/>');
  A.f_inogda=week([0,1,0,0,1,0,0],T(48,70,"2/7",10,GOLD,900));
  A.f_redko=week([0,0,0,0,0,1,0],T(48,70,"1/7",10,GOLD,900));
  A.f_nikogda=week([0,0,0,0,0,0,0],T(40,70,"0/7",10,RED,900)+g(78,64,1,'<rect x="-12" y="-2" width="24" height="10" rx="4" fill="#7C3AED"/><rect x="-14" y="-6" width="5" height="14" rx="2" fill="#6D28D9"/><rect x="9" y="-6" width="5" height="14" rx="2" fill="#6D28D9"/>')+fig(78,52,0.26,{shirt:"#64748B",sit:1})+cross(88,48,0.6));

  /* ================= つなぎ言葉 ================= */
  /* なぜなら／だから：「太陽が暑い」→「水を飲む」。なぜなら＝理由（左）が光る、だから＝結果（右）が光る */
  A.c_potomu=two(SUNP,DRINK,0);
  A.c_poetomu=two(SUNP,DRINK,1);
  /* しかし：出かける準備をしたのに → 雨（くるっと向きが変わる矢印） */
  A.c_no=C(BG_NIGHT,'<rect x="5" y="14" width="40" height="62" rx="8" fill="#1E3A8A"/><rect x="51" y="14" width="40" height="62" rx="8" fill="#1E293B"/>'+
    fig(25,36,0.46,{shirt:"#F59E0B",pose:"hold"})+ball(25,60,4,"#fff")+sun(36,24,3)+
    cloud(71,30,0.9)+rain(71,34,1)+fig(71,44,0.4,{shirt:"#F59E0B",sad:1})+
    '<path d="M44 30q4-8 8 0" stroke="'+RED+'" stroke-width="2.4" fill="none"/><path d="M50 26l2 5 4-3z" fill="'+RED+'"/>');
  /* または：紅茶？コーヒー？二つのうちどちらか */
  A.c_ili=C(BG_ROOM,fig(48,46,0.5,{shirt:"#A855F7",pose:"both"})+q(48,24,14)+
    cup(18,28,1.3,"#FDE68A",1)+cup(78,28,1.3,"#78350F",1)+'<path d="M28 40l10 6M68 40l-10 6" stroke="'+GOLD+'" stroke-width="1.6" stroke-dasharray="2 2"/>');
  /* もし：「もし雨なら」（点線の雲＝まだ起きていない）→ かさ */
  A.c_esli=C(BG_NIGHT,'<rect x="6" y="16" width="40" height="56" rx="10" fill="none" stroke="'+GOLD+'" stroke-width="2" stroke-dasharray="4 3"/>'+cloud(26,36,1,"#94A3B8")+rain(26,40,1)+q(40,26,12)+
    arrowR(48,44,58)+umbrella(76,40,1.2)+fig(76,50,0.34,{shirt:CYAN}));
  /* 〜なしで：砂糖なしの紅茶（角砂糖にバツ） */
  A.p_bez=C(BG_ROOM,cup(36,60,2,"#FDE68A",1)+g(74,36,1,'<rect x="-8" y="-8" width="16" height="16" rx="2" fill="'+WHITE+'"/><path d="M-8 -8l4-4h16l-4 4M8 -8l4-4v16l-4 4" fill="#E2E8F0"/>')+
    '<path d="M60 22l28 28M88 22L60 50" stroke="'+RED+'" stroke-width="3.4" stroke-linecap="round"/>');
  /* その代わり：雨はいやだけど（マイナス）、そのかわりに虹（プラス） */
  A.c_zato=two(cloud(25,38,0.9)+rain(25,42,1)+T(25,68,"−",14,"#94A3B8",900),
    '<path d="M55 58a16 16 0 0 1 32 0" stroke="'+RED+'" stroke-width="3" fill="none"/><path d="M58 58a13 13 0 0 1 26 0" stroke="'+GOLD+'" stroke-width="3" fill="none"/><path d="M61 58a10 10 0 0 1 20 0" stroke="'+GREEN+'" stroke-width="3" fill="none"/><path d="M64 58a7 7 0 0 1 14 0" stroke="'+BLUE+'" stroke-width="3" fill="none"/>'+T(71,72,"+",14,LIME,900),1);
  /* おそらく・たぶん：空を見上げて、首をかしげる（半分晴れ・半分雨） */
  A.k_maybe=C(BG_NIGHT,sun(60,20,7)+cloud(72,24,1)+rain(72,28,0.8)+fig(32,42,0.6,{shirt:"#F59E0B",pose:"both"})+q(32,22,12)+T(86,60,"?",10,"#94A3B8",900));

  /* ================= 例・違い・いくつか ================= */
  /* 例・たとえば：くだものの中から「たとえばこれ」と1つを持ち上げて見せる */
  A.naprimer=C(BG_ROOM,'<rect x="8" y="58" width="50" height="14" rx="3" fill="#B45309"/>'+apple(18,54,0.9)+g(30,54,0.9,'<path d="M-6 0q0-6 6-8 6 2 6 8t-6 6-6-6z" fill="#F97316"/>')+g(44,55,0.9,'<path d="M-8 2q8 6 16-8" stroke="'+GOLD+'" stroke-width="4" fill="none" stroke-linecap="round"/>')+
    fig(74,40,0.58,{shirt:CYAN,pose:"wave"})+'<circle cx="84" cy="14" r="10" fill="'+GOLD+'" opacity=".25"/>'+apple(84,16,1.2)+spark(70,10,0.5));
  /* 違い：まちがいさがし。2枚の絵の、ちがうところに赤い丸 */
  function scene(x,diff){return '<rect x="'+x+'" y="22" width="38" height="44" rx="4" fill="#BAE6FD"/><rect x="'+x+'" y="54" width="38" height="12" fill="#86EFAC"/>'+bigtree(x+12,56,0.45)+
    '<circle cx="'+(x+30)+'" cy="32" r="4" fill="'+GOLD+'"/>'+(diff?'':g(x+28,54,1,'<path d="M-6 0l6-8 6 8z" fill="'+RED+'"/><rect x="-5" y="0" width="10" height="7" fill="#FDE68A"/>'));}
  A.w3_difference=C(BG_NIGHT,scene(6,0)+scene(52,1)+'<circle cx="80" cy="56" r="10" fill="none" stroke="'+RED+'" stroke-width="2.4"/>'+q(80,18,12));
  /* いくつかの・一部の：8人のうち、3人だけが手をあげている */
  A.nekotorye=C(BG_NIGHT,[0,1,2,3,4,5,6,7].map(function(i){var x=14+(i%4)*22,y=i<4?30:58,up=(i===1||i===4||i===6);return fig(x,y,0.3,{shirt:up?GOLD:"#475569",pose:up?"wave":"down"});}).join(""));

  /* ================= 時 ================= */
  /* おととい：カレンダーで「今日」から2日もどる */
  A.d_dby=C(BG_NIGHT,[0,1,2].map(function(i){var x=8+i*28,today=i===2,on=i===0;return '<rect x="'+x+'" y="34" width="24" height="28" rx="3" fill="'+(on?"#fff":"#CBD5E1")+'"'+(on?' stroke="'+GOLD+'" stroke-width="2.4"':'')+'/><rect x="'+x+'" y="34" width="24" height="7" rx="3" fill="'+(today?CYAN:RED)+'"/>'+T(x+12,56,String(26+i),11,DEEP,900);}).join("")+
    '<path d="M76 30q-28-22-56 0" stroke="'+GOLD+'" stroke-width="2.6" fill="none"/><path d="M16 26l4 7 4-6z" fill="'+GOLD+'"/>'+badge(48,16,"2",GOLD)+fig(76,64,0.22,{shirt:CYAN}));
  /* 未来の：空飛ぶ車とロケットの、未来の町 */
  A.t_budushchiy=C('<rect width="96" height="96" fill="#1E1B4B"/>'+STARS,
    '<rect x="6" y="40" width="12" height="40" rx="6" fill="#4338CA"/><rect x="22" y="28" width="14" height="52" rx="7" fill="#6366F1"/><rect x="62" y="34" width="14" height="46" rx="7" fill="#4338CA"/><rect x="80" y="46" width="12" height="34" rx="6" fill="#6366F1"/>'+
    '<g fill="'+CYAN+'" opacity=".8"><rect x="26" y="36" width="6" height="3" rx="1"/><rect x="26" y="46" width="6" height="3" rx="1"/><rect x="66" y="42" width="6" height="3" rx="1"/></g>'+
    g(50,30,1,'<ellipse cx="0" cy="0" rx="13" ry="5" fill="'+PINK+'"/><path d="M-7 -2q7-9 14 0z" fill="#BAE6FD"/><path d="M-10 6h20" stroke="'+CYAN+'" stroke-width="2" opacity=".6"/>')+
    g(84,18,1,'<path d="M0 -10q5 4 4 14h-8q-1-10 4-14z" fill="'+WHITE+'"/><circle cy="-2" r="2" fill="'+CYAN+'"/><path d="M-3 4l3 6 3-6z" fill="#F97316"/>',30)+'<rect y="80" width="96" height="16" fill="#312E81"/>');
  /* 中ごろ：スタートとゴールのまん中に立つ */
  A.t_seredina=C(BG_ROAD,'<path d="M10 40v26M86 40v26" stroke="'+WHITE+'" stroke-width="1.6"/><path d="M10 40h10v6h-10z" fill="'+GREEN+'"/><path d="M86 40h-10v6h10z" fill="'+RED+'"/>'+
    '<path d="M12 74h72" stroke="#64748B" stroke-width="3"/><path d="M12 74h36" stroke="'+CYAN+'" stroke-width="3"/>'+fig(48,40,0.42,{shirt:GOLD,pose:"both"})+'<circle cx="48" cy="74" r="4" fill="'+GOLD+'"/><path d="M48 66v4" stroke="'+GOLD+'" stroke-width="2"/>');

  /* ================= 動き・できごと ================= */
  /* 始まる・始める：スタートの合図で走り出す（旗が振り下ろされる） */
  A.vb_start=A.v_nachinat=C(BG_ROAD,'<path d="M30 66V30" stroke="'+WHITE+'" stroke-width="2"/><path d="M30 30h-0" />'+g(30,30,1,'<path d="M0 0h16v10h-16z" fill="'+GREEN+'"/>',40)+
    '<path d="M10 72h20" stroke="'+WHITE+'" stroke-width="3"/>'+g(56,0,1,fig(0,36,0.56,{shirt:"#F43F5E",walk:1,pose:"both"}),14)+'<path d="M40 52h-6M42 60h-8" stroke="'+CYAN+'" stroke-width="2" stroke-linecap="round"/>'+arrowR(70,26,90,GOLD));
  /* 終わる：劇が終わって、幕が閉まる */
  A.vb_end=C('<rect width="96" height="96" fill="'+DEEP+'"/>',
    '<rect x="0" y="0" width="96" height="10" fill="#7F1D1D"/><path d="M0 10h48v66q-12 2-24-2t-24 2z" fill="#B91C1C"/><path d="M96 10h-48v66q12 2 24-2t24 2z" fill="#B91C1C"/>'+
    '<path d="M12 10v64M24 10v64M36 10v64M60 10v64M72 10v64M84 10v64" stroke="#7F1D1D" stroke-width="1.2"/><rect y="76" width="96" height="20" fill="#78350F"/>'+arrowR(8,86,40,GOLD,2)+arrowL(88,86,56,GOLD,2));
  /* 終える：最後のページまで読んで本を閉じる（チェック） */
  A.v_konchat=C(BG_ROOM,fig(34,40,0.58,{shirt:BLUE,pose:"hold"})+book(26,50,18,14,"#7C3AED")+
    g(70,46,1,[0,1,2,3].map(function(i){return '<rect x="-12" y="'+(-12+i*7)+'" width="24" height="5" rx="1" fill="'+GREEN+'"/>'+'<path d="M-9 '+(-9.5+i*7)+'l2 2 4-4" stroke="#fff" stroke-width="1.2" fill="none"/>';}).join(""))+check(80,16,1.3));
  /* 忘れる：雨の中、かさを家に置いてきてしまった（窓の中にかさ） */
  A.v_zabyt=C(BG_NIGHT,'<rect x="58" y="24" width="34" height="52" fill="#475569"/><path d="M56 24l19-14 19 14z" fill="#334155"/><rect x="64" y="34" width="20" height="18" fill="#FDE68A"/>'+g(74,46,0.55,'<path d="M0 -14l4 24h-8z" fill="'+PINK+'"/><path d="M0 10v6q0 3-3 3" stroke="#78350F" stroke-width="2" fill="none"/>')+
    cloud(22,14,1)+rain(22,18,1)+fig(26,42,0.56,{shirt:"#F59E0B",sad:1})+'<circle cx="38" cy="24" r="7" fill="'+WHITE+'"/>'+q(38,28,10,"#1E3A8A"));
  /* 思い出す：はっと気づいて、頭の上にかさが浮かぶ（電球） */
  A.v_vspomnit=C(BG_ROOM,fig(32,42,0.6,{shirt:"#F59E0B",pose:"wave"})+'<circle cx="68" cy="24" r="16" fill="'+WHITE+'"/><circle cx="50" cy="38" r="3" fill="'+WHITE+'"/><circle cx="44" cy="30" r="2" fill="'+WHITE+'"/>'+
    umbrella(68,22,0.8)+bulb(16,14,0.6,1)+ex(32,22,12));
  /* 解決する：最後のパズルのピースがはまる */
  function piece(x,y,c){return g(x,y,1,'<path d="M-10 -10h7q0-4 3-4t3 4h7v7q4 0 4 3t-4 3v7h-20z" fill="'+c+'"/>');}
  A.v_reshit=C(BG_NIGHT,piece(30,34,BLUE)+piece(54,34,"#A855F7")+piece(30,58,"#F97316")+'<rect x="44" y="48" width="20" height="20" rx="2" fill="none" stroke="'+GOLD+'" stroke-width="1.6" stroke-dasharray="3 2"/>'+
    g(0,0,1,piece(54,58,GOLD))+arrowL(86,74,68,GOLD,2)+check(80,20,1.3));
  /* 見せる：写真を友だちに見せる（友だちの目がまんまる） */
  A.v_pokazat=C(BG_ROOM,fig(24,40,0.58,{shirt:CYAN,pose:"side"})+g(44,40,1,'<rect x="-9" y="-11" width="18" height="22" rx="2" fill="'+WHITE+'"/><rect x="-7" y="-9" width="14" height="12" fill="#7DD3FC"/><circle cx="2" cy="-5" r="2" fill="'+GOLD+'"/><path d="M-7 3l5-5 4 3 5-4v6z" fill="#22C55E"/>')+
    fig(74,40,0.58,{shirt:"#A855F7",hair:"long",hairc:"#1F1A17",skirt:"#1E3A8A"})+'<path d="M58 38q4-2 8 0" stroke="'+GOLD+'" stroke-width="1.2" fill="none"/>'+spark(62,22,0.6)+ex(86,22,10));
  /* 消える：人が点線の輪郭になって、すうっと消える */
  A.vb_vanish=C(BG_NIGHT,'<g opacity=".25">'+fig(48,36,0.66,{shirt:"#A855F7"})+'</g>'+'<g fill="none" stroke="'+CYAN+'" stroke-width="1.4" stroke-dasharray="2 2"><circle cx="48" cy="36" r="6"/><path d="M41 43h14v14h-14zM43 57v18M53 57v18"/></g>'+
    spark(22,24,0.8)+spark(74,30,0.7,CYAN)+spark(30,62,0.6)+spark(70,62,0.6,CYAN)+'<g fill="#fff" opacity=".7"><circle cx="34" cy="40" r="1.2"/><circle cx="62" cy="46" r="1.4"/><circle cx="58" cy="22" r="1"/></g>');
  /* 変わる：イモムシ → サナギ → チョウ */
  A.vb_changeoneself=C(BG_NIGHT,'<path d="M4 70h88" stroke="#16A34A" stroke-width="3"/>'+
    g(16,62,1,'<circle cx="-6" cy="0" r="3.6" fill="'+LIME+'"/><circle cx="0" cy="-1" r="3.8" fill="'+LIME+'"/><circle cx="6" cy="0" r="4" fill="#84CC16"/><circle cx="7" cy="-1" r="1" fill="'+DEEP+'"/>')+arrowR(28,58,38,GOLD,2)+
    g(48,52,1,'<path d="M0 -12q6 6 0 22-6-16 0-22z" fill="#A16207"/><path d="M0 -14v-6" stroke="#16A34A" stroke-width="1.4"/>')+arrowR(58,58,66,GOLD,2)+
    g(80,48,1,'<path d="M0 0q-14-14-14 0t14 4q14 4 14-4t-14 0z" fill="'+PINK+'"/><path d="M0 0q-10 6-8 12 6 0 8-8 2 8 8 8 2-6-8-12z" fill="#A855F7"/><path d="M0 -6v14" stroke="'+DEEP+'" stroke-width="2"/>')+spark(88,30,0.5));
  /* 隠す：プレゼントを背中に隠す。もう一人は気づいていない */
  A.vb_hide=C(BG_ROOM,fig(34,40,0.6,{shirt:"#F43F5E",pose:"hip"})+g(20,58,1,'<rect x="-7" y="-6" width="14" height="12" fill="'+GOLD+'"/><path d="M0 -6v12M-7 0h14" stroke="'+RED+'" stroke-width="2"/>')+
    '<path d="M10 46l-6-4M10 52h-6" stroke="'+CYAN+'" stroke-width="1.4"/>'+fig(74,40,0.6,{shirt:CYAN,hair:"long",hairc:"#5B3A29",skirt:"#1E3A8A"})+q(74,20,12,"#94A3B8")+T(40,22,"…",10,"#CBD5E1",900));
  /* 試みる：つま先立ちで、高い枝のリンゴに手をのばす */
  A.vb_try=C(BG_NIGHT,bigtree(66,78,1.4)+apple(56,26,1.1)+g(40,0,1,fig(0,40,0.6,{shirt:CYAN,pose:"wave"}),8)+'<path d="M28 34q-2 3 0 4 2-1 0-4z" fill="#7DD3FC"/>'+'<path d="M52 22l-4-4M50 30h-5" stroke="'+GOLD+'" stroke-width="1.4"/>');
  /* 気づく：道に落ちているさいふに「あっ！」と気づく */
  A.j_notice=C(BG_ROAD,fig(36,36,0.6,{shirt:"#A855F7",pose:"point"})+ex(36,16,16)+g(70,74,1,'<rect x="-9" y="-6" width="18" height="12" rx="2" fill="#92400E"/><rect x="2" y="-3" width="7" height="6" rx="1" fill="#78350F"/><circle cx="5" cy="0" r="1.2" fill="'+GOLD+'"/>')+
    '<path d="M52 44l10 18" stroke="'+GOLD+'" stroke-width="1.4" stroke-dasharray="2 2"/><circle cx="70" cy="74" r="13" fill="none" stroke="'+GOLD+'" stroke-width="1.6"/>');
  /* 創る・作り出す：工具を手に、ロボットを組み立てて完成させる */
  A.vb_create=C(BG_ROOM,g(66,46,1,'<rect x="-9" y="-22" width="18" height="14" rx="3" fill="#94A3B8"/><circle cx="-4" cy="-15" r="2" fill="'+CYAN+'"/><circle cx="4" cy="-15" r="2" fill="'+CYAN+'"/><path d="M0 -22v-5" stroke="#94A3B8" stroke-width="1.6"/><circle cy="-28" r="2" fill="'+RED+'"/>'+
      '<rect x="-12" y="-6" width="24" height="20" rx="3" fill="#64748B"/><rect x="-5" y="0" width="10" height="6" rx="1" fill="'+GOLD+'"/><path d="M-12 0h-6v10M12 0h6v10M-6 14v12M6 14v12" stroke="#64748B" stroke-width="4" stroke-linecap="round"/>')+
    fig(24,40,0.56,{shirt:"#F59E0B",pose:"side"})+g(40,46,1,'<path d="M-4 0h10" stroke="#CBD5E1" stroke-width="2.4"/><circle cx="7" cy="0" r="3" fill="none" stroke="#CBD5E1" stroke-width="2"/>')+spark(86,18,0.8)+spark(46,22,0.6,CYAN));
})(typeof P67_ART!=="undefined"?P67_ART:null);
