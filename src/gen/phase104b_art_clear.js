/* ===== PHASE104B-ART: 新しい絵をもっと分かりやすく（2026-12-04 Yuta「新しい絵が分かりにくい。もう少し良い感じに」） =====
   第1弾（phase92）・第2弾（phase104）の絵は、紺の暗い背景・2コマ・小さな部品が多く、
   実際の表示サイズ（84px）では何の絵か読み取れなかった。そこで同じキーを、次の方針で描き直す。
   - 明るい無地の背景（ほかの単語の絵と同じ明るさ）。暗い背景はやめる
   - 主役は1つだけ、カードいっぱいに大きく描く。部品は最大3つ
   - 太い輪郭線（#1F2937）で、小さく表示してもかたちが分かる
   - 「光っているコマが答え」のような約束ごとは使わない。1枚だけで意味が分かる場面にする
   - 文字は数字・「?」「!」「OK」程度に限る
   すべてこのアプリのために一から描いたSVG。既存の P67_ART のキーを上書きするので、
   同じキーを使うキルギス語版の単語（src/kg/pics/k9・k10）にも同じ絵が出る。 */
(function(A){
  var K=window.P67KIT;if(!A||!K||!K.fig)return;
  var fig=K.fig,T=K.T;
  var INK="#1F2937",SK="#F2C39A",GREEN="#22C55E",RED="#EF4444",BLUE="#3B82F6",GOLD="#FBBF24",ORANGE="#F97316",PURPLE="#8B5CF6",GREY="#CBD5E1";
  var SKY="#DBEAFE",CREAM="#FEF3C7",MINT="#DCFCE7",PINK="#FCE7F3",LILAC="#EDE9FE",PALE="#F1F5F9",PEACH="#FFEDD5";
  var O=' stroke="'+INK+'" stroke-width="1.8" stroke-linejoin="round"';   /* 太い輪郭線 */
  function g(x,y,s,inner,rot){return '<g transform="translate('+x+' '+y+')'+(s&&s!==1?' scale('+s+')':'')+(rot?' rotate('+rot+')':'')+'">'+inner+'</g>';}
  /* カード：明るい無地の背景（floor を渡すと下に床の帯） */
  function C(bg,body,floor){return '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><clipPath id="a3c"><rect width="96" height="96" rx="16"/></clipPath></defs><g clip-path="url(#a3c)"><rect width="96" height="96" fill="'+bg+'"/>'+(floor?'<rect y="80" width="96" height="16" fill="'+floor+'"/>':'')+body+'</g></svg>';}
  /* 人物：足が y=foot に来るように置く */
  function P(x,foot,s,o){return fig(x,foot-58*s,s,o||{});}
  /* よく使う部品 */
  function ck(x,y,r){r=r||9;return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+GREEN+'"'+O+'/><path d="M'+(x-r*.45)+' '+y+'l'+(r*.3)+' '+(r*.32)+' '+(r*.55)+' '+(-r*.62)+'" stroke="#fff" stroke-width="'+(r*.28)+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';}
  function xx(x,y,r){r=r||9;return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+RED+'"'+O+'/><path d="M'+(x-r*.4)+' '+(y-r*.4)+'l'+(r*.8)+' '+(r*.8)+'M'+(x+r*.4)+' '+(y-r*.4)+'l'+(-r*.8)+' '+(r*.8)+'" stroke="#fff" stroke-width="'+(r*.28)+'" stroke-linecap="round"/>';}
  function mark(x,y,t,sz,c){return T(x,y,t,sz||22,c||INK,900);}
  function arrow(x1,y1,x2,y2,c,w){w=w||4;var a=Math.atan2(y2-y1,x2-x1),h=w*2.2,bx=x2-Math.cos(a)*h,by=y2-Math.sin(a)*h;
    return '<path d="M'+x1+' '+y1+'L'+bx.toFixed(1)+' '+by.toFixed(1)+'" stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"/><path d="M'+x2+' '+y2+'L'+(bx+Math.sin(a)*h*.8).toFixed(1)+' '+(by-Math.cos(a)*h*.8).toFixed(1)+'L'+(bx-Math.sin(a)*h*.8).toFixed(1)+' '+(by+Math.cos(a)*h*.8).toFixed(1)+'z" fill="'+c+'"/>';}
  /* 吹き出し（話す）と、考えている雲（tx,ty＝しっぽの先） */
  function say(x,y,w,h,inner,tx,ty){return '<path d="M'+(x-4)+' '+(y+h/2-1)+'L'+tx+' '+ty+'L'+(x+5)+' '+(y+h/2-1)+'z" fill="#fff"'+O+'/><rect x="'+(x-w/2)+'" y="'+(y-h/2)+'" width="'+w+'" height="'+h+'" rx="9" fill="#fff"'+O+'/><rect x="'+(x-5)+'" y="'+(y+h/2-3)+'" width="11" height="3" fill="#fff"/>'+(inner||'');}
  function think(x,y,w,h,inner,tx,ty){var mx=(x+tx)/2,my=(y+h/2+ty)/2;return '<ellipse cx="'+x+'" cy="'+y+'" rx="'+w/2+'" ry="'+h/2+'" fill="#fff"'+O+'/><circle cx="'+mx+'" cy="'+my+'" r="3" fill="#fff"'+O+'/><circle cx="'+tx+'" cy="'+ty+'" r="1.8" fill="#fff"'+O+'/>'+(inner||'');}
  function sun(x,y,r){var s='';for(var i=0;i<8;i++){var a=i*Math.PI/4;s+='<path d="M'+(x+Math.cos(a)*r*1.3).toFixed(1)+' '+(y+Math.sin(a)*r*1.3).toFixed(1)+'L'+(x+Math.cos(a)*r*1.7).toFixed(1)+' '+(y+Math.sin(a)*r*1.7).toFixed(1)+'" stroke="'+ORANGE+'" stroke-width="'+(r*.28).toFixed(1)+'" stroke-linecap="round"/>';}return s+'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+GOLD+'"'+O+'/>';}
  function cloud(x,y,s,c){return g(x,y,s,'<path d="M-16 6q-8 0-8-7t8-7q1-9 11-9 8 0 10 6 3-2 7-1 7 2 7 9 6 1 6 6t-6 5h-35z" fill="'+(c||"#fff")+'"'+O+'/>');}
  function rain(x,y,s){return g(x,y,s,'<path d="M-12 0l-3 7M-3 0l-3 7M6 0l-3 7M15 0l-3 7" stroke="'+BLUE+'" stroke-width="2.6" stroke-linecap="round"/>');}
  function apple(x,y,s,c){return g(x,y,s,'<path d="M0 -6q-4-4-9-2-6 3-4 11 2 8 8 9 3 0 5-1 2 1 5 1 6-1 8-9 2-8-4-11-5-2-9 2z" fill="'+(c||RED)+'"'+O+'/><path d="M0 -6q0-5 3-7" stroke="#7C4A2D" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M2 -9q5-4 8-1-4 3-8 1z" fill="'+GREEN+'"/>');}
  function glass(x,y,s,lv){/* lv：0〜1 の水の量 */var top=-14+28*(1-lv);return g(x,y,s,'<path d="M-10 -16l2 32h16l2-32z" fill="#F8FAFC"/>'+(lv>0?'<path d="M'+(-10+ (top+16)/32*2).toFixed(1)+' '+top.toFixed(1)+'L-8 16h16l'+(2-(top+16)/32*2).toFixed(1)+' '+(top-16).toFixed(1)+'z" fill="#60A5FA"/>':'')+'<path d="M-10 -16l2 32h16l2-32z" fill="none"'+O+'/>');}
  function clock(x,y,r,h,m,rim){var R=Math.PI/180,ha=((h%12)+m/60)*30-90,ma=m*6-90,t='';
    for(var i=0;i<12;i+=3){var a=i*30*R;t+='<circle cx="'+(x+Math.cos(a)*r*.78).toFixed(1)+'" cy="'+(y+Math.sin(a)*r*.78).toFixed(1)+'" r="'+(r*.07).toFixed(1)+'" fill="'+INK+'"/>';}
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fff" stroke="'+(rim||INK)+'" stroke-width="'+(r*.14).toFixed(1)+'"/>'+t+
      '<path d="M'+x+' '+y+'L'+(x+Math.cos(ha*R)*r*.48).toFixed(1)+' '+(y+Math.sin(ha*R)*r*.48).toFixed(1)+'" stroke="'+INK+'" stroke-width="'+(r*.13).toFixed(1)+'" stroke-linecap="round"/>'+
      '<path d="M'+x+' '+y+'L'+(x+Math.cos(ma*R)*r*.7).toFixed(1)+' '+(y+Math.sin(ma*R)*r*.7).toFixed(1)+'" stroke="'+INK+'" stroke-width="'+(r*.08).toFixed(1)+'" stroke-linecap="round"/><circle cx="'+x+'" cy="'+y+'" r="'+(r*.1).toFixed(1)+'" fill="'+RED+'"/>';}
  /* 時計の外側をまわる矢印（dir=1 未来へ・時計回り、-1 過去へ） */
  function turn(x,y,r,a0,a1,c){var R=Math.PI/180,x0=x+Math.cos(a0*R)*r,y0=y+Math.sin(a0*R)*r,x1=x+Math.cos(a1*R)*r,y1=y+Math.sin(a1*R)*r,sw=a1>a0?1:0,big=Math.abs(a1-a0)>180?1:0;
    var ta=a1*R+(sw?Math.PI/2:-Math.PI/2),hx=x1+Math.cos(ta)*7,hy=y1+Math.sin(ta)*7,nx=Math.cos(a1*R)*5,ny=Math.sin(a1*R)*5;
    return '<path d="M'+x0.toFixed(1)+' '+y0.toFixed(1)+'A'+r+' '+r+' 0 '+big+' '+sw+' '+x1.toFixed(1)+' '+y1.toFixed(1)+'" stroke="'+c+'" stroke-width="5" fill="none" stroke-linecap="round"/>'+
      '<path d="M'+hx.toFixed(1)+' '+hy.toFixed(1)+'L'+(x1+nx).toFixed(1)+' '+(y1+ny).toFixed(1)+'L'+(x1-nx).toFixed(1)+' '+(y1-ny).toFixed(1)+'z" fill="'+c+'"/>';}
  function cake(x,y,s){return g(x,y,s,'<rect x="-14" y="-8" width="28" height="16" rx="3" fill="#FBCFE8"'+O+'/><path d="M-14 -2q3.5 4 7 0t7 0 7 0 7 0" stroke="#fff" stroke-width="2.4" fill="none"/><path d="M-6 -8v-7M0 -8v-7M6 -8v-7" stroke="'+BLUE+'" stroke-width="2.4"/><path d="M-6 -16q-2-3 0-5 2 2 0 5zM0 -16q-2-3 0-5 2 2 0 5zM6 -16q-2-3 0-5 2 2 0 5z" fill="'+ORANGE+'"/>');}
  function umbrella(x,y,s,c){return g(x,y,s,'<path d="M-18 0q0-16 18-16t18 16q-4-3-6 0-3-3-6 0-3-3-6 0-3-3-6 0-3-3-6 0-2-3-6 0z" fill="'+(c||PURPLE)+'"'+O+'/><path d="M0 0v18q0 4-4 4t-4-4" stroke="'+INK+'" stroke-width="2.2" fill="none" stroke-linecap="round"/>');}
  function bulb(x,y,s){return g(x,y,s,'<path d="M-9 -2q-4-14 9-16 13 2 9 16-3 4-3 8h-12q0-4-3-8z" fill="#FDE047"'+O+'/><rect x="-6" y="6" width="12" height="6" rx="2" fill="#94A3B8"'+O+'/><path d="M-16 -16l-4-3M16 -16l4-3M0 -24v-5M-20 -4h-5M20 -4h5" stroke="'+ORANGE+'" stroke-width="2.4" stroke-linecap="round"/>');}
  function book(x,y,s,c){return g(x,y,s,'<path d="M-18 -12q9-4 18 0 9-4 18 0v24q-9-4-18 0-9-4-18 0z" fill="#fff"'+O+'/><path d="M0 -12v24" stroke="'+INK+'" stroke-width="1.8"/><path d="M-13 -5h9M-13 0h9M4 -5h9M4 0h9" stroke="'+(c||"#94A3B8")+'" stroke-width="1.6"/>');}
  function heart(x,y,s,c){return g(x,y,s,'<path d="M0 8q-12-7-12-14 0-6 6-6 4 0 6 4 2-4 6-4 6 0 6 6 0 7-12 14z" fill="'+(c||"#F43F5E")+'"'+O+'/>');}
  /* 7つの丸（1週間）。n 個に✓。2段（上4・下3） */
  function week(n,icon){var s='';for(var i=0;i<7;i++){var r=i<4?0:1,x=r?24+(i-4)*24:12+i*24,y=r?72:48,on=i<n;
      s+=on?ck(x,y,10):'<circle cx="'+x+'" cy="'+y+'" r="10" fill="#fff" stroke="#94A3B8" stroke-width="1.8" stroke-dasharray="3 2.4"/>';}
    return C(PALE,(icon||'')+s);}
  function shoe(x,y,s){return g(x,y,s,'<path d="M-12 -6q0-4 4-4h6q2 5 8 6l7 2q3 1 3 5v1h-28z" fill="'+ORANGE+'"'+O+'/><path d="M-12 4h28" stroke="#fff" stroke-width="2"/>');}
  function calRow(n,today,mark1,col){/* n日のマス。today 番目に★、mark1 番目に色 */var s='',w=84/n;for(var i=0;i<n;i++){var x=6+i*w;
      s+='<rect x="'+(x+1)+'" y="40" width="'+(w-2)+'" height="30" rx="4" fill="'+(i===today?"#FEF9C3":i===mark1?col:"#fff")+'"'+O+'/><rect x="'+(x+1)+'" y="40" width="'+(w-2)+'" height="7" rx="3" fill="'+RED+'"'+O+'/>';
      if(i===today)s+='<path d="M'+(x+w/2)+' 50l2.6 5.4 6 .8-4.3 4.1 1 5.9-5.3-2.8-5.3 2.8 1-5.9-4.3-4.1 6-.8z" fill="'+GOLD+'"'+O+'/>';}
    return s;}
  function hourglass(x,y,s,top){/* top：上に残る砂 0〜1 */var ht=14*top,hb=14*(1-top);return g(x,y,s,'<rect x="-15" y="-24" width="30" height="5" rx="2" fill="#B7794A"'+O+'/><rect x="-15" y="19" width="30" height="5" rx="2" fill="#B7794A"'+O+'/><path d="M-11 -19q0 12 9 18 1 1 0 2-9 6-9 18h22q0-12-9-18-1-1 0-2 9-6 9-18z" fill="#E0F2FE"'+O+'/>'+
      (top>0?'<path d="M'+(-11+ (14-ht)/14*7).toFixed(1)+' '+(-1-ht).toFixed(1)+'h'+(22-(14-ht)/14*14).toFixed(1)+'q-2 '+(ht*.6).toFixed(1)+'-9 '+ht.toFixed(1)+'q-7-'+(ht*.4).toFixed(1)+'-'+(11-(14-ht)/14*7-2).toFixed(1)+'-'+ht.toFixed(1)+'z" fill="'+GOLD+'"/>':'')+
      '<path d="M0 1v16" stroke="'+GOLD+'" stroke-width="1.4"/><path d="M-10 18q10-'+(hb*1.1).toFixed(1)+' 20 0z" fill="'+GOLD+'"/>');}
  function curtain(x0,x1,c){return '<path d="M0 0h'+x0+'q-6 40 4 80H0z" fill="'+c+'"'+O+'/><path d="M96 0h-'+(96-x1)+'q6 40-4 80H96z" fill="'+c+'"'+O+'/><rect width="96" height="9" fill="#7F1D1D"/>';}
  function paper(x,y,s,score,col){return g(x,y,s,'<rect x="-16" y="-20" width="32" height="40" rx="3" fill="#fff"'+O+'/><path d="M-10 6h20M-10 12h14" stroke="#CBD5E1" stroke-width="2.4"/>'+T(0,0,score,17,col,900));}
  function dino(x,y,s){return g(x,y,s,'<path d="M-24 10q-6-10 6-14 8-2 14 2 4-14 14-18 10-2 12 6 1 6-6 7-4 0-6 3v10q6 6 2 12h-6l-1-7h-10l-1 7h-6q-3-5 0-9-8 4-18 1z" fill="#86EFAC"'+O+'/><circle cx="21" cy="-15" r="1.8" fill="'+INK+'"/><path d="M-6 -6l3-5 3 5M2 -9l3-5 3 4" fill="'+GREEN+'"'+O+'/>');}
  function bag(x,y,s){return g(x,y,s,'<path d="M-14 -6h28l3 26h-34z" fill="#FDBA74"'+O+'/><path d="M-6 -6q0-10 6-10t6 10" stroke="'+INK+'" stroke-width="2" fill="none"/>');}
  function trophy1(x,y,s){return g(x,y,s,'<circle r="11" fill="'+GOLD+'"'+O+'/>'+T(0,5.5,"1",15,INK,900)+'<path d="M-6 9l-4 12 6-3 4 5 0-12M6 9l4 12-6-3" fill="'+RED+'"'+O+'/>');}

  /* ================= 速さ ================= */
  /* ゆっくり・遅い：大きなカメ。左上のメーターは針が左（遅い） */
  A.w2_slow=C(MINT,
    '<circle cx="22" cy="22" r="15" fill="#fff"'+O+'/><path d="M10 22a12 12 0 0 1 24 0" stroke="#BBF7D0" stroke-width="5" fill="none"/><path d="M22 22L11 19" stroke="'+GREEN+'" stroke-width="3.4" stroke-linecap="round"/><circle cx="22" cy="22" r="2.6" fill="'+INK+'"/>'+
    g(52,64,1.6,'<ellipse cx="0" cy="9" rx="20" ry="3" fill="#000" opacity=".12"/><path d="M-14 4q-2 5 2 6h4q2-4-1-6zM8 4q-2 5 2 6h4q2-4-1-6z" fill="#65A30D"'+O.replace("1.8","1.1")+'/><path d="M16 -2q8-3 11 2t-3 7q-5 0-8-4z" fill="#84CC16"'+O.replace("1.8","1.1")+'/><circle cx="23" cy="0" r="1.4" fill="'+INK+'"/><path d="M-20 4q0-18 18-18t18 18z" fill="#16A34A"'+O.replace("1.8","1.1")+'/><path d="M-9 -8l7-4 7 4v5l-7 3-7-3z" fill="#4ADE80"/>')+
    '<g fill="#16A34A" opacity=".45"><circle cx="8" cy="84" r="1.8"/><circle cx="14" cy="84" r="1.8"/><circle cx="20" cy="84" r="1.8"/></g>',"#A7F3D0");
  /* 速く・速い：全力で走る人＋太いスピード線。右上のメーターは針が右（速い） */
  A.x_fast=C(PEACH,
    '<circle cx="76" cy="20" r="14" fill="#fff"'+O+'/><path d="M65 20a11 11 0 0 1 22 0" stroke="#FECACA" stroke-width="5" fill="none"/><path d="M76 20L86 16" stroke="'+RED+'" stroke-width="3.4" stroke-linecap="round"/><circle cx="76" cy="20" r="2.6" fill="'+INK+'"/>'+
    '<g stroke="'+ORANGE+'" stroke-linecap="round" stroke-width="4"><path d="M4 40h20"/><path d="M8 52h18"/><path d="M2 64h20"/></g>'+
    g(52,0,1,P(0,82,1.05,{shirt:RED,pants:"#1E3A5F",walk:1,pose:"both",hairc:"#1F1A17"}),14),"#FED7AA");
  /* ゆっくりお願いします：手のひらを見せて「カメの速さで」と頼む */
  A.w2_slowplease=C(SKY,
    P(28,84,0.95,{shirt:BLUE,pose:"point",hairc:"#4A2F1F"})+'<circle cx="51" cy="29" r="5" fill="'+SK+'"'+O.replace("1.8","1")+'/>'+
    say(66,24,40,28,g(66,28,0.75,'<path d="M-14 4q0-16 14-16t14 16z" fill="#16A34A"'+O+'/><path d="M14 0q8-3 10 2t-4 5q-4 0-6-3z" fill="#84CC16"'+O+'/><circle cx="20" cy="1" r="1.4" fill="'+INK+'"/>'),46,40),"#BFDBFE");

  /* ================= 時 ================= */
  /* 今：大きな目覚まし時計が鳴っている */
  A.t_seychas=C(CREAM,
    '<circle cx="30" cy="20" r="9" fill="'+RED+'"'+O+'/><circle cx="66" cy="20" r="9" fill="'+RED+'"'+O+'/><path d="M34 76l-6 8M62 76l6 8" stroke="'+INK+'" stroke-width="4" stroke-linecap="round"/>'+
    clock(48,50,30,10,10,RED)+'<g stroke="'+ORANGE+'" stroke-width="3.4" stroke-linecap="round"><path d="M8 34l-5-3M6 50H0M8 66l-5 3M88 34l5-3M90 50h6M88 66l5 3"/></g>');
  /* 後で・それから：時計の針を「未来へ」（時計回り）に進める緑の矢印 */
  A.t_potom=C(MINT,clock(48,50,26,12,0)+turn(48,50,36,-80,40,GREEN)+g(80,74,1,'<circle r="10" fill="#fff"'+O+'/>'+arrow(-5,0,6,0,GREEN,3)));
  /* 以前（раньше）：セピア色の古い写真に写った子どもの自分を、大人が持って見ている */
  A.t_ranshe=C(PALE,
    g(58,40,1,'<rect x="-24" y="-28" width="48" height="52" rx="3" fill="#F5E6C8" stroke="#8B5E3C" stroke-width="3.4" transform="rotate(6)"/>'+g(0,-6,1,fig(0,-6,0.55,{shirt:"#B08968",pants:"#7F5539",hairc:"#7F5539",skin:"#E6CCB2"}),6))+
    P(16,90,0.9,{shirt:BLUE,pose:"side"}),"#E2E8F0");
  /* より遅く（позже）：時計の針を大きく先へ。走って遅れてくる人 */
  A.t_pozzhe=C(PEACH,clock(64,34,22,9,30,ORANGE)+turn(64,34,30,-90,90,ORANGE)+
    g(30,0,1,P(0,86,0.72,{shirt:PURPLE,walk:1,pose:"both",sad:1}),8)+'<path d="M40 30q2 4 0 6" stroke="#60A5FA" stroke-width="2.4" fill="none" stroke-linecap="round"/>',"#FED7AA");
  /* 今では：大人になった今の自分が大きく。すみに小さく昔の写真 */
  A.t_teper=C(SKY,
    g(18,22,1,'<rect x="-12" y="-14" width="24" height="28" rx="2" fill="#F5E6C8" stroke="#8B5E3C" stroke-width="2.4" transform="rotate(-8)"/>'+fig(0,-4,0.3,{shirt:"#B08968",pants:"#7F5539",hairc:"#7F5539",skin:"#E6CCB2"}))+
    P(60,86,1.1,{shirt:GREEN,pose:"both"})+arrow(30,30,42,40,"#94A3B8",3),"#BFDBFE");
  /* その時：思い出の場面（誕生日のケーキ）を思い浮かべている */
  A.t_togda=C(LILAC,think(58,28,48,36,cake(58,34,0.95),24,52)+P(20,90,0.8,{shirt:PURPLE,pose:"down",hair:"long",hairc:"#5B3A29",skirt:"#334155"}),"#DDD6FE");
  /* 〜前に（3日前）：今日（★）から3日さかのぼる矢印 */
  A.t_nazad=C(PALE,calRow(4,3,0,"#BFDBFE")+'<path d="M80 34q-30-22-60 0" stroke="'+BLUE+'" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 32l10-6 1 10z" fill="'+BLUE+'"/>'+T(48,20,"3",18,BLUE,900)+'<circle cx="16.5" cy="60" r="6" fill="'+BLUE+'"/>');
  /* ずっと前に：恐竜がいたころのような大昔 */
  A.t_davno=C(CREAM,'<path d="M0 80q20-14 40-6t56-4v26H0z" fill="#E7C08A"/>'+'<path d="M70 80q2-30 10-34 8 4 10 34z" fill="#A16207"'+O+'/><circle cx="80" cy="40" r="12" fill="#65A30D"'+O+'/>'+dino(40,58,1.2)+sun(14,16,6));
  /* 最近：今日（★）のすぐ前の日。短い矢印で1日だけさかのぼる */
  A.t_nedavno=C(PALE,calRow(4,3,2,"#BBF7D0")+'<path d="M80 34q-10-12-20 0" stroke="'+GREEN+'" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M55 32l9-6 2 9z" fill="'+GREEN+'"/>'+'<circle cx="58.5" cy="60" r="6" fill="'+GREEN+'"/>');
  /* 〜を通って・〜後に：トンネルを通り抜ける車 */
  A.p_cherez=C(SKY,'<path d="M0 80L30 24q18-14 36 0l30 56z" fill="#A3A3A3"'+O+'/><path d="M30 80V60q18-24 36 0v20z" fill="#334155"'+O+'/>'+
    g(56,72,1,'<rect x="-14" y="-8" width="30" height="10" rx="4" fill="'+RED+'"'+O+'/><path d="M-8 -8l4-6h12l4 6" fill="#FCA5A5"'+O+'/><circle cx="-6" cy="3" r="3.6" fill="'+INK+'"/><circle cx="9" cy="3" r="3.6" fill="'+INK+'"/>')+arrow(4,72,30,72,BLUE,4)+arrow(74,72,92,72,BLUE,4),"#86EFAC");
  /* すぐに：電話が鳴った瞬間にもう走り出している（いなずま） */
  A.t_srazu=C(CREAM,'<path d="M30 6l-12 26h12l-8 24 24-32h-13l9-18z" fill="'+GOLD+'"'+O+'/>'+
    g(66,0,1,P(0,84,0.9,{shirt:BLUE,walk:1,pose:"both"}),14)+'<g stroke="'+ORANGE+'" stroke-width="3.4" stroke-linecap="round"><path d="M40 48h-10M42 60h-14M40 72h-10"/></g>',"#FDE68A");
  /* 最初に：行列の先頭の人に大きな金の「1」 */
  A.s_1=C(SKY,P(22,86,0.85,{shirt:RED,pose:"both"})+P(52,86,0.7,{shirt:"#94A3B8"})+P(78,86,0.7,{shirt:"#94A3B8",hair:"long"})+trophy1(22,14,1.1),"#BFDBFE");
  /* ついに・最後に：ゴールテープを切る人 */
  A.s_fin=C(MINT,'<rect x="6" y="20" width="4" height="62" fill="#64748B"/><rect x="86" y="20" width="4" height="62" fill="#64748B"/><g>'+[0,1,2,3].map(function(i){return '<rect x="'+(10+i*8)+'" y="20" width="4" height="4" fill="'+INK+'"/><rect x="'+(14+i*8)+'" y="24" width="4" height="4" fill="'+INK+'"/>';}).join("")+'</g>'+
    '<path d="M10 50q20 6 30-2M58 48q14 6 28 2" stroke="'+RED+'" stroke-width="3" fill="none"/>'+P(48,86,1,{shirt:ORANGE,pose:"both"})+'<path d="M28 18l3-4M68 18l-3-4M48 6v-5" stroke="'+GOLD+'" stroke-width="3" stroke-linecap="round"/>',"#A7F3D0");
  /* 再び・また：ぐるっと回る大きな矢印＋もう一度ボールを投げる */
  A.w2_again=C(LILAC,turn(48,46,34,-60,230,PURPLE)+P(48,80,0.75,{shirt:PURPLE,pose:"wave"})+'<circle cx="64" cy="20" r="6" fill="'+ORANGE+'"'+O+'/>'+T(80,88,"2",16,PURPLE,900));
  /* 少しずつ・だんだん：階段を一段ずつ上る */
  A.t_postepenno=C(SKY,'<path d="M0 84h24v-14h24v-14h24v-14h24v54H0z" fill="#FCD34D"'+O+'/>'+P(36,56,0.62,{shirt:BLUE,walk:1})+arrow(16,64,82,26,GREEN,3),"#BFDBFE");
  /* 前もって：雨が降り出す前に、もう傘をさして待っている */
  A.t_zaranee=C(SKY,cloud(70,18,1.1,"#94A3B8")+rain(70,30,0.9)+umbrella(30,30,1.3)+P(30,86,0.72,{shirt:GREEN,pose:"hold"})+ck(82,70,9),"#BFDBFE");
  /* 〜する前に：食べる前に、まず洗面台で手を洗う。食事は右で待っている */
  A.t_prezhde=C(SKY,fig(40,24,0.9,{shirt:BLUE,pose:"hold"})+'<path d="M0 34h36q4 0 4 4v2h-5v-1H0z" fill="#94A3B8"'+O+'/><path d="M37.5 42v6" stroke="#60A5FA" stroke-width="3.4" stroke-linecap="round"/>'+
    '<g fill="#fff" stroke="#60A5FA" stroke-width="1"><circle cx="30" cy="48" r="3.6"/><circle cx="50" cy="45" r="3.2"/><circle cx="46" cy="53" r="2.6"/></g>'+
    '<path d="M4 54h60v30H4z" fill="#fff"'+O+'/><path d="M10 54q24 10 48 0" fill="#BFDBFE" stroke="'+INK+'" stroke-width="1.4"/>'+
    arrow(68,66,76,66,"#94A3B8",3)+g(85,72,1,'<ellipse rx="10" ry="4" fill="#fff"'+O+'/><path d="M-6 -1q0-6 6-6t6 6z" fill="'+ORANGE+'"'+O+'/>'),"#BFDBFE");

  /* 〜の後で：食べ終わった空のお皿のあとで、歯みがき */
  A.t_posle=C(MINT,g(24,74,1.1,'<ellipse rx="16" ry="6" fill="#fff"'+O+'/><ellipse rx="10" ry="3.4" fill="#E2E8F0"/><circle cx="-3" cy="0" r="1" fill="#D97706"/><circle cx="4" cy="1" r="1" fill="#D97706"/>')+ck(24,52,8)+
    P(66,86,0.95,{shirt:BLUE,pose:"point"})+'<rect x="86" y="10" width="5" height="26" rx="2" fill="#22D3EE"'+O+'/><rect x="84" y="4" width="9" height="8" rx="2" fill="#fff"'+O+'/>',"#A7F3D0");
  /* もうすぐ：砂時計の砂がほとんど落ちきっている */
  A.t_skoro=C(CREAM,hourglass(48,48,1.5,0.12)+'<path d="M78 20l4-4M80 30h6M18 20l-4-4M16 30h-6" stroke="'+ORANGE+'" stroke-width="3" stroke-linecap="round"/>');
  /* あるとき：開いた物語の本からお城がとび出す（「むかしむかし」） */
  A.t_odnazhdy=C(LILAC,g(48,70,1.9,'<path d="M-20 -6q10-4 20 0 10-4 20 0v14q-10-4-20 0-10-4-20 0z" fill="#fff"'+O+'/><path d="M0 -6v14" stroke="'+INK+'" stroke-width="1.6"/>')+
    '<path d="M30 56V30h8v-6h4v6h12v-6h4v6h8v26z" fill="#C4B5FD"'+O+'/><path d="M44 56V44q4-5 8 0v12z" fill="'+PURPLE+'"/><path d="M34 30l4-10 4 10M54 30l4-10 4 10" fill="'+RED+'"'+O+'/>'+sun(82,16,5)+'<path d="M14 18l2 4 4 1-4 1-2 4-2-4-4-1 4-1z" fill="'+GOLD+'"/>');
  /* すでに：やることリストが全部✓で、のんびりしている */
  A.t_uzhe=C(MINT,'<rect x="10" y="10" width="40" height="64" rx="4" fill="#fff"'+O+'/><rect x="22" y="6" width="16" height="8" rx="2" fill="#94A3B8"'+O+'/>'+
    [24,42,60].map(function(y){return ck(20,y,5.5)+'<path d="M30 '+y+'h14" stroke="#94A3B8" stroke-width="3" stroke-linecap="round"/>';}).join("")+
    P(72,86,0.85,{shirt:GREEN,pose:"hip"})+T(84,22,"♪",14,GREEN,900),"#A7F3D0");
  /* まだ／さらに：おかわり。おたまでもう1杯よそう＋「+」 */
  A.t_eshchyo=C(PEACH,g(44,66,1.6,'<path d="M-18 -4h36q0 18-18 18t-18-18z" fill="#fff"'+O+'/><path d="M-16 -4q16 -8 32 0" fill="'+ORANGE+'"/>')+
    '<path d="M80 6L56 36" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/><path d="M46 34q2 10 12 6t4-10z" fill="#94A3B8"'+O+'/><path d="M52 44q0 4 2 6" stroke="'+ORANGE+'" stroke-width="3" stroke-linecap="round"/>'+
    '<circle cx="18" cy="22" r="11" fill="'+GREEN+'"'+O+'/><path d="M18 15v14M11 22h14" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>');

  /* ================= 返事 ================= */
  /* 分かりました：うなずいて「OK」 */
  A.w2_alright=C(MINT,P(34,88,1,{shirt:BLUE,pose:"wave"})+say(70,26,40,26,T(70,33,"OK",17,GREEN,900),52,42),"#A7F3D0");
  /* できます／よいですか：手をあげて「?」と聞く。ドアの前 */
  A.w2_may=C(CREAM,'<rect x="60" y="14" width="30" height="68" rx="2" fill="#B7794A"'+O+'/><circle cx="66" cy="50" r="2.4" fill="'+GOLD+'"/>'+P(30,86,0.95,{shirt:PURPLE,pose:"wave",hair:"long",hairc:"#4A2F1F",skirt:"#334155"})+say(44,14,24,20,T(44,21,"?",17,BLUE,900),38,26),"#FDE68A");
  /* もちろん：胸をはって大きな✓ */
  A.w2_ofcourse=C(SKY,P(32,88,1,{shirt:GREEN,pose:"hip"})+ck(72,30,18)+T(90,20,"!",18,GREEN,900),"#BFDBFE");
  /* 分かる・理解する：頭の上で電球がピカッ */
  A.understand=C(CREAM,bulb(48,30,1.2)+fig(48,66,0.75,{shirt:BLUE,pose:"both"}));

  /* ================= 大きさ・かたち ================= */
  /* 小さい：くつの横にちょこんといる小さなネズミ（大きさの比べ用にくつ） */
  A.w2_small=C(PALE,g(66,64,1.6,'<path d="M-14 -8q0-6 6-6h6q2 7 10 8l9 3q4 1 4 7v2h-35z" fill="#B7794A"'+O+'/>')+
    g(22,72,1.25,'<ellipse rx="9" ry="6" fill="#9CA3AF"'+O+'/><circle cx="-7" cy="-5" r="3.4" fill="#D1D5DB"'+O+'/><circle cx="-10" cy="-1" r="1" fill="'+INK+'"/><path d="M9 2q8 2 8-6" stroke="#9CA3AF" stroke-width="1.6" fill="none"/>')+arrow(22,30,22,54,RED,3.4),"#E2E8F0");
  /* 大きい：カードいっぱいのゾウ。足もとに小さな人 */
  A.w2_big=C(SKY,g(52,48,1,'<path d="M-36 24v-22q0-26 30-26 26 0 34 18 6 14 0 30h-8v-12q-6 4-14 4v8h-8v-8h-14v8h-8v-8q-6-2-6-4v12z" fill="#94A3B8"'+O+'/><path d="M26 0q12 6 8 26-1 4-4 2" stroke="'+INK+'" stroke-width="1.8" fill="#94A3B8"/><ellipse cx="6" cy="-6" rx="10" ry="13" fill="#CBD5E1"'+O+'/><circle cx="20" cy="-8" r="2.4" fill="'+INK+'"/>')+P(10,86,0.38,{shirt:RED}),"#BFDBFE");
  /* 低い：ひざより低い柵を、かんたんにまたぐ */
  A.w2_low=C(MINT,'<g fill="#fff"'+O+'><rect x="40" y="66" width="5" height="16"/><rect x="58" y="66" width="5" height="16"/><rect x="76" y="66" width="5" height="16"/><rect x="34" y="68" width="54" height="5"/></g>'+
    g(48,0,1,P(0,84,0.95,{shirt:ORANGE,walk:1,pose:"hip"}))+'<path d="M92 66v16M89 66h6M89 82h6" stroke="'+RED+'" stroke-width="2.4"/>',"#A7F3D0");
  /* 薄い・細い：パンを1枚、うすーく切る */
  A.w2_thin=C(CREAM,'<path d="M8 76V44q0-16 18-16h10q18 0 18 16v32z" fill="#E0A458"'+O+'/><path d="M14 72V46q0-12 14-12h6q14 0 14 12v26z" fill="#FDE7B0"/>'+
    '<path d="M68 76V44q0-16 4-16q4 0 4 16v32z" fill="#FDE7B0"'+O+'/>'+arrow(84,52,78,52,RED,3)+arrow(60,52,66,52,RED,3)+'<path d="M58 14l28 0" stroke="#94A3B8" stroke-width="4" stroke-linecap="round"/><path d="M60 10h-12v8h12z" fill="#7C4A2D"/>');
  /* 軽い・簡単な：大きな箱を指1本で軽々と持ち上げる（羽のマーク） */
  A.w2_light=C(SKY,P(44,92,0.66,{shirt:BLUE,pose:"both"})+'<rect x="22" y="14" width="44" height="34" rx="3" fill="#FCD34D"'+O+'/><path d="M36 40q4-18 18-20-2 14-18 20zM40 34l8-8" stroke="'+INK+'" stroke-width="1.6" fill="#fff"/>'+
    '<path d="M74 40q3-4 6 0M80 54q3-4 6 0" stroke="#60A5FA" stroke-width="2.4" fill="none" stroke-linecap="round"/>',"#BFDBFE");
  /* 別の：同じ赤いりんごの中に、1つだけ違う緑のりんご */
  A.w2_other=C(PALE,apple(20,34,1.2)+apple(48,34,1.2)+apple(20,68,1.2)+apple(48,68,1.2)+'<circle cx="76" cy="52" r="18" fill="#FEF9C3" stroke="'+GOLD+'" stroke-width="3"/>'+apple(76,52,1.3,"#84CC16"));
  /* 全部：箱のマスが全部うまっている＋大きな✓ */
  A.w2_all=C(CREAM,'<rect x="8" y="22" width="62" height="56" rx="5" fill="#B7794A"'+O+'/>'+[0,1,2].map(function(c){return [0,1].map(function(r){return '<circle cx="'+(21+c*18)+'" cy="'+(40+r*20)+'" r="7.5" fill="'+[RED,GOLD,GREEN,BLUE,PURPLE,ORANGE][c+r*3]+'"'+O+'/>';}).join("");}).join("")+ck(78,22,14));
  /* 新しい：ピカピカの新しいくつ（キラキラ） */
  A.w2_new=C(SKY,g(48,58,2,'<path d="M-16 -6q0-6 6-6h7q2 6 9 7l9 2q4 1 4 6v3h-35z" fill="'+RED+'"'+O+'/><path d="M-16 6h35" stroke="#fff" stroke-width="2.4"/><path d="M-6 -8l3 4M-1 -7l3 4" stroke="#fff" stroke-width="1.4"/>')+
    '<path d="M18 18l3 7 7 3-7 3-3 7-3-7-7-3 7-3z M76 14l2.4 5 5 2.4-5 2.4-2.4 5-2.4-5-5-2.4 5-2.4z M84 70l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="'+GOLD+'"'+O.replace("1.8","1")+'/>',"#BFDBFE");

  /* ================= 量 ================= */
  function basket(n){var s='<path d="M8 52h80l-8 34H16z" fill="#C2884B"'+O+'/><path d="M14 62h68M18 72h60" stroke="#8B5E3C" stroke-width="2"/>';var pos=[[30,48],[48,46],[66,48],[38,36],[58,36],[48,26],[22,40],[74,40],[30,24],[66,24],[48,12]];
    for(var i=0;i<n;i++)s=apple(pos[i][0],pos[i][1],1.15)+s;return s;}
  /* たくさん：かごからあふれるりんご */
  A.m_mnogo=C(CREAM,(function(){var s='<path d="M8 56h80l-8 30H16z" fill="#C2884B"'+O+'/>',p=[[18,50],[34,52],[50,52],[66,52],[80,50],[26,38],[42,38],[58,38],[74,38],[34,24],[50,24],[66,24],[50,10]];p.forEach(function(q){s+=apple(q[0],q[1],1.1);});return s;})());
  /* 少ない・わずか：大きなかごに、りんごが1つだけ。がっかり顔 */
  A.m_malo=C(PALE,'<path d="M6 46h60l-6 36H12z" fill="#C2884B"'+O+'/><path d="M10 58h52M14 70h44" stroke="#8B5E3C" stroke-width="2"/>'+apple(36,40,1.1)+P(80,88,0.72,{shirt:"#64748B",sad:1}),"#E2E8F0");
  /* 少し：コップの底に少しだけの水 */
  A.m_nemnogo=C(SKY,glass(48,50,2.1,0.22));
  /* ほんの少し：親指と人さし指の間がほんのちょっと */
  A.w3_little=C(PEACH,'<path d="M10 22Q36 22 56 38M10 80Q36 76 56 58" stroke="'+INK+'" stroke-width="17" stroke-linecap="round" fill="none"/><path d="M10 22Q36 22 56 38M10 80Q36 76 56 58" stroke="'+SK+'" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="-4" cy="50" r="30" fill="'+SK+'"'+O+'/>'+
    '<path d="M60 39q4 0 3 4M60 57q4 0 3-4" stroke="#fff" stroke-width="2" fill="none"/>'+arrow(86,30,70,44,RED,3)+arrow(86,68,70,54,RED,3));
  /* かなり：5つのメモリのうち4つまで */
  A.m_dovolno=C(PALE,[0,1,2,3,4].map(function(i){return '<rect x="'+(10+i*16)+'" y="'+(66-i*12)+'" width="12" height="'+(18+i*12)+'" rx="3" fill="'+(i<4?ORANGE:"#fff")+'"'+O+'/>';}).join("")+arrow(16,30,58,10,ORANGE,3));
  /* まったく・完全に：電池が100％満タン */
  A.m_sovsem=C(MINT,'<rect x="10" y="26" width="68" height="44" rx="7" fill="#fff"'+O+'/><rect x="78" y="38" width="8" height="20" rx="2" fill="'+INK+'"/>'+[0,1,2,3].map(function(i){return '<rect x="'+(15+i*15.5)+'" y="31" width="12.5" height="34" rx="2" fill="'+GREEN+'"/>';}).join("")+T(44,88,"100%",12,"#15803D",900));
  /* ほとんど：最後のピースが1つだけ足りないパズル */
  A.m_pochti=C(LILAC,'<rect x="12" y="12" width="72" height="72" rx="4" fill="#A78BFA"'+O+'/><path d="M36 12v72M60 12v72M12 36h72M12 60h72" stroke="#7C3AED" stroke-width="1.6"/><rect x="60" y="60" width="24" height="24" fill="'+LILAC+'" stroke="'+INK+'" stroke-width="1.8" stroke-dasharray="3 2"/>'+
    g(84,76,1,'<rect x="-6" y="-6" width="14" height="14" rx="2" fill="#A78BFA"'+O+'/>',20));
  /* 〜だけ：人さし指1本と、りんご1つだけ */
  A.tolko=C(CREAM,g(28,58,1.5,'<path d="M-8 24v-18q0-4 4-4h2v-18q0-4 4-4t4 4v18h4q6 0 6 6v16z" fill="'+SK+'"'+O+'/>')+apple(68,52,1.7)+'<path d="M52 82h32" stroke="#C2884B" stroke-width="5" stroke-linecap="round"/>');
  /* 〜もまた：「ぼくも！」二人が同じアイスを持って手をあげる */
  function cone(x,y){return g(x,y,1,'<path d="M-6 0l6 14 6-14z" fill="#E0A458"'+O+'/><circle cx="0" cy="-4" r="6.5" fill="#F9A8D4"'+O+'/>');}
  A.tozhe=C(PINK,P(26,88,0.8,{shirt:BLUE,pose:"side"})+cone(46,52)+P(70,88,0.8,{shirt:"#DB2777",pose:"side",hair:"long",hairc:"#4A2F1F"})+cone(90,52)+say(70,14,26,18,T(70,20,"!",14,"#DB2777",900),66,26),"#FBCFE8");
  /* より良い：テストの点が上がった（60→90） */
  A.c_luchshe=C(MINT,paper(24,54,0.85,"60","#94A3B8")+arrow(40,60,54,44,GREEN,5)+paper(70,44,1.2,"90",GREEN)+'<path d="M86 14l2 4 4 1-4 2-2 4-2-4-4-2 4-1z" fill="'+GOLD+'"/>');
  /* より悪い：テストの点が下がった（90→40） */
  A.c_khuzhe=C(PALE,paper(24,40,0.85,"90","#94A3B8")+arrow(40,36,54,54,RED,5)+paper(70,52,1.2,"40",RED)+cloud(76,12,0.5,"#94A3B8"));
  /* 最も〜：表彰台のいちばん高い所に王冠 */
  A.c_samyy=C(SKY,'<rect x="34" y="50" width="28" height="34" fill="'+GOLD+'"'+O+'/><rect x="6" y="64" width="28" height="20" fill="#E2E8F0"'+O+'/><rect x="62" y="70" width="28" height="14" fill="#FDBA74"'+O+'/>'+T(48,74,"1",16,INK,900)+
    fig(48,16,0.5,{shirt:RED,pose:"both"})+'<path d="M40 4l3 5 5-6 5 6 3-5v8h-16z" fill="'+GOLD+'"'+O.replace("1.8","1")+'/>'+fig(20,42,0.36,{shirt:"#94A3B8"})+fig(76,50,0.33,{shirt:"#94A3B8"}));
  /* 〜よりも：背の高い人と低い人のあいだに大きな「>」 */
  A.c_chem=C(LILAC,P(22,88,1.05,{shirt:PURPLE})+mark(50,58,">",34,RED)+P(76,88,0.6,{shirt:BLUE}),"#DDD6FE");

  /* ================= 回数（1週間の7つの丸。✓の数で回数を見せる） ================= */
  var RUN=shoe(48,18,1.1);
  A.f_vsegda=week(7,RUN);
  A.f_obychno=week(6,RUN);
  A.f_chasto=week(5,RUN);
  A.f_inogda=week(3,RUN);
  A.f_redko=week(1,RUN);
  A.f_nikogda=week(0,RUN+xx(84,18,10));

  /* ================= つなぐ言葉 ================= */
  var HOT=sun(22,40,12),DRINK=glass(76,46,1.3,0.7);
  /* なぜなら：「水を飲むのは？」→「暑いから」。結果（水）に「?」、理由（太陽）に「!」 */
  A.c_potomu=C(CREAM,glass(22,48,1.3,0.7)+mark(22,20,"?",20,BLUE)+arrow(38,48,56,48,INK,3.4)+sun(76,48,12)+mark(76,20,"!",20,ORANGE));
  /* だから：暑い → だから水を飲む */
  A.c_poetomu=C(SKY,HOT+arrow(40,44,58,44,INK,4)+DRINK+ck(88,20,7));
  /* しかし：ピクニックに来た。しかし雨 */
  A.c_no=C(SKY,cloud(52,16,1.2,"#94A3B8")+rain(52,28,1)+P(40,88,0.85,{shirt:ORANGE,pose:"hold",sad:1})+'<path d="M56 64h18l-2 14H58z" fill="#C2884B"'+O+'/><path d="M58 64q7-8 14 0" stroke="'+INK+'" stroke-width="1.8" fill="none"/>',"#BFDBFE");
  /* または：りんご？ それともみかん？ 両手に1つずつ */
  A.c_ili=C(CREAM,P(48,88,0.8,{shirt:GREEN,pose:"side"}).replace('','')+apple(16,52,1.2)+g(82,46,1.2,'<circle r="9" fill="'+ORANGE+'"'+O+'/><path d="M0 -9l2-3" stroke="#15803D" stroke-width="2"/>')+mark(48,20,"?",22,BLUE),"#FDE68A");
  /* もし：「もし雨なら…」と考えて、傘を持っている */
  A.c_esli=C(LILAC,think(60,26,46,34,cloud(60,24,0.7,"#94A3B8")+rain(60,32,0.6)+T(80,22,"?",12,BLUE,900),28,52)+P(24,88,0.8,{shirt:PURPLE,pose:"hold"})+g(38,50,1,'<path d="M0 -26l5 22h-10z" fill="'+PURPLE+'"'+O+'/><path d="M0 -4v14q0 3 3 3" stroke="'+INK+'" stroke-width="2" fill="none"/>',12),"#DDD6FE");
  /* 〜なしで：紅茶に砂糖を入れない（砂糖に✕） */
  A.p_bez=C(PEACH,g(36,58,1.5,'<path d="M-14 -10h28l-3 22h-22z" fill="#fff"'+O+'/><path d="M-12 -6h24" stroke="#B45309" stroke-width="4"/><path d="M14 -6q8 0 8 6t-9 6" stroke="'+INK+'" stroke-width="2" fill="none"/>')+
    '<rect x="64" y="16" width="20" height="20" rx="2" fill="#fff"'+O+'/><circle cx="74" cy="26" r="17" fill="none" stroke="'+RED+'" stroke-width="4"/><path d="M62 38l24-24" stroke="'+RED+'" stroke-width="4"/>');
  /* その代わり：雨だけど、その代わり虹が出た */
  A.c_zato=C(SKY,'<path d="M8 80a40 40 0 0 1 80 0" stroke="'+RED+'" stroke-width="6" fill="none"/><path d="M14 80a34 34 0 0 1 68 0" stroke="'+GOLD+'" stroke-width="6" fill="none"/><path d="M20 80a28 28 0 0 1 56 0" stroke="'+GREEN+'" stroke-width="6" fill="none"/><path d="M26 80a22 22 0 0 1 44 0" stroke="'+BLUE+'" stroke-width="6" fill="none"/>'+cloud(26,18,0.8,"#94A3B8")+rain(26,28,0.7)+P(48,90,0.55,{shirt:ORANGE,pose:"both"}),"#BFDBFE");
  /* おそらく・たぶん：首をかしげて考える。晴れ？くもり？ */
  A.k_maybe=C(PALE,P(30,88,0.95,{shirt:"#64748B",pose:"hip"})+think(70,28,38,30,sun(64,26,6)+cloud(76,32,0.35,"#fff"),46,46)+T(88,64,"?",20,"#94A3B8",900),"#E2E8F0");
  /* 例・たとえば：くだものの中から「たとえばこれ」と1つ取り出して見せる */
  A.naprimer=C(CREAM,'<path d="M6 60h46l-5 24H11z" fill="#C2884B"'+O+'/>'+apple(18,56,0.9)+g(36,54,1,'<circle r="8" fill="'+ORANGE+'"'+O+'/>')+'<path d="M24 46q4-8 10-6-2 8-10 6z" fill="#FDE047"'+O+'/>'+
    P(74,88,0.8,{shirt:BLUE,pose:"wave"})+apple(78,24,1)+'<circle cx="78" cy="24" r="13" fill="none" stroke="'+GOLD+'" stroke-width="3" stroke-dasharray="4 3"/>',"#FDE68A");
  /* 違い：同じ2匹のネコ。1か所だけ違う耳の色を赤丸で囲む */
  function cat(x,y,ear){return g(x,y,1,'<path d="M-14 -8l2-14 8 8zM14 -8l-2-14-8 8z" fill="'+(ear||"#FDBA74")+'"'+O+'/><circle cx="0" cy="2" r="16" fill="#FDBA74"'+O+'/><circle cx="-6" cy="0" r="2" fill="'+INK+'"/><circle cx="6" cy="0" r="2" fill="'+INK+'"/><path d="M-3 7q3 3 6 0" stroke="'+INK+'" stroke-width="1.6" fill="none"/>');}
  A.w3_difference=C(PALE,cat(24,52)+cat(72,52,"#3B82F6")+'<circle cx="82" cy="34" r="10" fill="none" stroke="'+RED+'" stroke-width="3.4"/>'+'<path d="M48 30v44" stroke="#94A3B8" stroke-width="2" stroke-dasharray="4 3"/>');
  /* いくつかの・一部の：6人のうち3人だけ手をあげている */
  A.nekotorye=C(SKY,[0,1,2].map(function(i){return P(16+i*32,52,0.5,{shirt:i!==1?ORANGE:"#94A3B8",pose:i!==1?"both":"down"});}).join("")+[0,1,2].map(function(i){return P(16+i*32,92,0.5,{shirt:i===1?ORANGE:"#94A3B8",pose:i===1?"both":"down",hair:"long"});}).join(""));
  /* おととい：今日（★）から2日さかのぼった日に印 */
  A.d_dby=C(PALE,calRow(3,2,0,"#FDE68A")+'<path d="M80 34q-30-22-60 0" stroke="'+ORANGE+'" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 32l10-6 1 10z" fill="'+ORANGE+'"/>'+T(48,20,"2",18,ORANGE,900)+'<circle cx="20" cy="60" r="6" fill="'+ORANGE+'"/>');
  /* 未来の：飛び立つロケット */
  A.t_budushchiy=C(LILAC,g(52,46,1.4,'<path d="M0 -30q12 12 12 34v10h-24v-10q0-22 12-34z" fill="#fff"'+O+'/><circle cx="0" cy="-6" r="5" fill="#60A5FA"'+O+'/><path d="M-12 4l-8 14h8zM12 4l8 14h-8z" fill="'+RED+'"'+O+'/><path d="M-6 16q6 18 12 0z" fill="'+ORANGE+'"/>',30)+
    '<path d="M10 14l2 4 4 1-4 2-2 4-2-4-4-2 4-1zM84 70l2 4 4 1-4 2-2 4-2-4-4-2 4-1zM16 72l1.5 3 3 1-3 1-1.5 3-1.5-3-3-1 3-1z" fill="'+GOLD+'"/>');
  /* 中ごろ：スタートとゴールのちょうど真ん中に人 */
  A.t_seredina=C(MINT,'<path d="M8 70h80" stroke="#94A3B8" stroke-width="6" stroke-linecap="round"/><path d="M8 40v32M88 40v32" stroke="'+INK+'" stroke-width="2.4"/><path d="M8 40h12l-3 5 3 5H8z" fill="'+GREEN+'"/><path d="M88 40h-12l3 5-3 5h12z" fill="'+RED+'"/>'+
    P(48,70,0.6,{shirt:ORANGE,pose:"both"}),"#A7F3D0");

  /* ================= 動き ================= */
  /* 始まる：幕が開いて、ステージが始まる */
  A.vb_start=C("#FEF9C3",'<path d="M30 0L18 80h60L66 0z" fill="#FFF" opacity=".7"/>'+P(48,84,0.75,{shirt:PURPLE,pose:"both"})+curtain(18,78,"#DC2626")+arrow(20,40,4,40,"#fff",3)+arrow(76,40,92,40,"#fff",3),"#A16207");
  /* 始める：大きな再生ボタン▶を押す */
  A.v_nachinat=C(MINT,'<circle cx="58" cy="44" r="28" fill="'+GREEN+'"'+O+'/><path d="M50 30v28l22-14z" fill="#fff"/>'+P(18,88,0.8,{shirt:BLUE,pose:"point"}),"#A7F3D0");
  /* 終わる：幕が閉まって、ステージが終わる */
  A.vb_end=C("#FEE2E2",curtain(50,46,"#DC2626")+'<path d="M48 9v71" stroke="#7F1D1D" stroke-width="2"/>'+arrow(18,40,38,40,"#fff",3)+arrow(78,40,58,40,"#fff",3),"#A16207");
  /* 終える：最後のページまで読んで本を閉じる＋✓ */
  A.v_konchat=C(SKY,g(40,58,1,'<rect x="-24" y="-18" width="48" height="36" rx="3" fill="'+BLUE+'"'+O+'/><rect x="-20" y="14" width="40" height="5" fill="#fff"'+O+'/>')+ck(74,30,15),"#BFDBFE");
  /* 忘れる：頭の中が空っぽ（点線の雲に「?」）。カギを置き忘れた */
  A.v_zabyt=C(PALE,'<ellipse cx="62" cy="24" rx="24" ry="17" fill="#fff" stroke="#94A3B8" stroke-width="2.4" stroke-dasharray="4 3"/>'+T(62,32,"?",22,"#94A3B8",900)+P(28,88,0.9,{shirt:"#64748B",pose:"hip",sad:1})+
    g(78,78,1,'<circle r="5" fill="none" stroke="'+GOLD+'" stroke-width="3"/><path d="M5 0h12M13 0v4M17 0v4" stroke="'+GOLD+'" stroke-width="3"/>'),"#E2E8F0");
  /* 思い出す：「あっ！」雲の中にカギがはっきり浮かぶ */
  A.v_vspomnit=C(CREAM,think(62,26,44,32,g(56,26,1.4,'<circle r="5" fill="none" stroke="'+GOLD+'" stroke-width="3"/><path d="M5 0h12M13 0v4M17 0v4" stroke="'+GOLD+'" stroke-width="3"/>'),34,48)+P(26,88,0.9,{shirt:ORANGE,pose:"point"})+T(88,62,"!",22,ORANGE,900),"#FDE68A");
  /* 解決する：問題に大きな✓（2+3=5） */
  A.v_reshit=C(MINT,'<rect x="8" y="18" width="56" height="62" rx="4" fill="#fff"'+O+'/>'+T(36,44,"2+3",14,INK,900)+T(36,66,"=5",16,GREEN,900)+ck(74,26,15)+'<path d="M62 84l22-28 5 4-22 28-6 1z" fill="'+GOLD+'"'+O+'/>');
  /* 見せる：絵をかかげて見せる人と、じっと見る人 */
  A.v_pokazat=C(LILAC,'<rect x="20" y="8" width="38" height="30" rx="2" fill="#fff"'+O+'/><circle cx="32" cy="20" r="5" fill="'+GOLD+'"/><path d="M22 36l12-10 8 6 6-4 8 8z" fill="'+GREEN+'"/>'+P(30,88,0.72,{shirt:PURPLE,pose:"both"})+
    P(78,88,0.72,{shirt:BLUE})+'<path d="M66 32l-6-2M66 38l-6 2" stroke="'+INK+'" stroke-width="2.4" stroke-linecap="round"/>',"#DDD6FE");
  /* 消える：人が点線になって、すうっと消えていく（キラキラ） */
  A.vb_vanish=C(LILAC,'<g opacity=".28">'+P(48,86,1,{shirt:PURPLE})+'</g>'+'<path d="M38 18q10-8 20 0M30 40q18-10 36 0M30 62q18-10 36 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>'+
    '<path d="M14 24l3 6 6 3-6 3-3 6-3-6-6-3 6-3zM82 40l2.4 5 5 2.4-5 2.4-2.4 5-2.4-5-5-2.4 5-2.4zM78 76l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="'+GOLD+'"/>',"#DDD6FE");
  /* 変わる：イモムシ → チョウ */
  A.vb_changeoneself=C(MINT,g(18,66,1.1,[0,1,2,3].map(function(i){return '<circle cx="'+(i*6-9)+'" cy="0" r="4.6" fill="#84CC16"'+O.replace("1.8","1.2")+'/>';}).join("")+'<circle cx="11" cy="-2" r="5.4" fill="#65A30D"'+O.replace("1.8","1.2")+'/>')+
    arrow(34,60,50,52,GREEN,4)+g(72,40,1.5,'<path d="M0 -2q-14-16-18-4-2 10 18 6zM0 -2q14-16 18-4 2 10-18 6zM0 2q-12 4-12 12 4 4 12-8zM0 2q12 4 12 12-4 4-12-8z" fill="'+ORANGE+'"'+O.replace("1.8","1.2")+'/><path d="M0 -8v18" stroke="'+INK+'" stroke-width="2.4"/>'),"#A7F3D0");
  /* 隠す：プレゼントを背中に隠して、もう一人が「?」 */
  A.vb_hide=C(PINK,'<rect x="6" y="48" width="18" height="16" rx="2" fill="'+RED+'"'+O+'/><path d="M15 48v16M6 56h18" stroke="'+GOLD+'" stroke-width="3"/>'+P(30,88,0.9,{shirt:"#DB2777",pose:"down",hair:"long",hairc:"#4A2F1F"})+
    P(76,88,0.72,{shirt:BLUE})+say(76,16,22,18,T(76,22,"?",14,BLUE,900),72,28),"#FBCFE8");
  /* 試みる：高い所のりんごに、つま先立ちで手をのばす */
  A.vb_try=C(SKY,'<path d="M58 0q30 0 38 10v28q-20 4-38-6z" fill="#22C55E"'+O+'/>'+apple(64,22,1.1)+g(46,0,1,P(0,88,0.95,{shirt:ORANGE,pose:"both"}),12)+'<path d="M36 84l-4-6M56 84l4-6" stroke="#94A3B8" stroke-width="2" stroke-linecap="round"/>',"#BFDBFE");
  /* 気づく：「あっ！」地面のコインに気づく */
  A.j_notice=C(CREAM,P(32,88,0.95,{shirt:GREEN,pose:"point"})+mark(32,14,"!",24,RED)+'<ellipse cx="74" cy="80" rx="9" ry="4" fill="'+GOLD+'"'+O+'/><path d="M64 66l-4-4M74 62v-6M84 66l4-4" stroke="'+GOLD+'" stroke-width="2.6" stroke-linecap="round"/>',"#FDE68A");
  /* 創る・作り出す：キャンバスに絵をかいている */
  A.vb_create=C(PEACH,'<path d="M50 84l12-74M86 84L74 10" stroke="#8B5E3C" stroke-width="3"/><rect x="46" y="14" width="44" height="40" fill="#fff"'+O+'/><circle cx="58" cy="26" r="5" fill="'+GOLD+'"/><path d="M48 52l14-14 10 8 8-6 10 12z" fill="'+GREEN+'"/>'+
    P(24,88,0.9,{shirt:BLUE,pose:"point"})+'<circle cx="46" cy="30" r="2.6" fill="'+RED+'"/>',"#FED7AA");
})(typeof P67_ART!=="undefined"?P67_ART:null);
