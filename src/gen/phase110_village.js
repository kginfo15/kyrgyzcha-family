/* ===== Phase110：村づくりを B1 クリアまで続く形に（2026-12-03 Yuta の要望） =====
   Yuta「村の方の1〜3はお願い。B1クリアまで続くように」
   1) 長さ：これまでは成長ポイント 9,000 点（勉強 40〜50 時間ほど）で村が完成していた。
      いまは「いまの現在地」（AIコーチの p90Level。キルギス語版は覚えた単語の p90KyData）の
      A1 → A2 → B1 の進み具合で物が手に入る。A1 の村＝野宿〜ユルタ〜牧場、A2 の村＝村になる〜村のお祭り、
      B1 の村＝道と橋〜学びの広場〜草原の大祭り。B1 に届くと村が完成する（全59個）。
      ・はじめの3つ（薪・石・たき火）だけは、すぐ手に入るように今までどおり成長ポイント（10・30・60点）でも手に入る。
      ・一度手に入れた物は消えない（settings.pGr.vid に id を残す。進み具合の最大値も settings.pGr.vmx に残す）。
      ・前の方式（成長ポイント）で手に入っていた物は、開くたびに vid へ足し合わせる（村が減って見えないように）。
   2) ことば：村の物を押すと（3Dの村の中でも、一覧でも）、ロシア語の名前・音声・例文が出る。
      キルギス語版では、単語帳の意味が同じ語（なければ ky に書いた語）を出す。例文はロシア語版だけ。
      単語帳にない語には「単語帳の外」と小さく出す。
   3) 物語：新しい物が届くと、いま育てている仲間が、村の物語のひとこまを話す（吹き出し）。
   保存：settings.pGr.vid {id:1}（手に入れた物）、settings.pGr.vmx {A1,A2,B1}（進み具合の最大）、settings.pGr.vsn {id:1}（物語を見た物）。
         settings なのでクラウドにも入る。 */
(function(){
if(typeof pGrSt!=="function"||typeof PGR_VIL==="undefined")return;

/* ---------- 村の物（章ごと）----------
   id：3D の置き物と同じ名前（phase93 の vilBuild）／n：名前／x：説明／u：作るのに使う材料（使うと消える）
   ru：ロシア語（アクセント付き）／jp：その語の意味（キルギス語版はこの意味で単語帳を引く）／ky：キルギス語（分かっているものだけ）
   ex：[ロシア語の例文, 日本語訳]／st：届いたときに仲間が話す、村の物語のひとこま
   op：前の方式の成長ポイント（移すときだけ使う）／p：この点でも手に入る（はじめの3つだけ） */
var V=[
 {g:"草原で野宿",lv:"A1",L:[
  {id:"wood",p:10,op:10,n:"薪",x:"草原で拾った枯れ枝。火をおこすのに使います。",ru:"де́рево",jp:"木",ex:["Это сухое дерево.","これは乾いた木です。"],st:"何もない草原に着いたよ。まずは枯れ枝を拾って、今夜の火の準備をしよう。"},
  {id:"stone",p:30,op:30,n:"石",x:"火のまわりをかこむ石。",ru:"ка́мень",jp:"石",ex:["Это большой камень.","これは大きな石です。"],st:"火が風で消えないように、まわりを石でかこむんだって。重いけど、がんばって運んだよ。"},
  {id:"fire",p:60,op:60,n:"たき火",x:"石でかこんだ火。夜も明るく、あたたかくなりました。",u:["wood","stone"],ru:"ого́нь",jp:"火",ex:["Огонь горячий.","火は熱い。"],st:"たき火ができた！夜の草原は寒いけど、これでみんなあったかいね。"},
  {id:"sheep",op:100,n:"羊が1頭",x:"はじめての家畜。羊は毛も乳もくれる、遊牧の暮らしの宝です。",ru:"овца́",jp:"羊",ex:["Это наша первая овца.","これは私たちの最初の羊です。"],st:"羊が1頭やってきた。毛も乳もくれる、遊牧の暮らしの宝ものだよ。"},
  {id:"poles",op:150,n:"柳の枝",x:"川べりで切った、しなやかな枝。",ru:"ве́тка",jp:"枝",ex:["Эта ветка длинная.","この枝は長いです。"],st:"川べりで、しなやかな柳の枝を切ってきた。これで何を作るか、わかるかな？"},
  {id:"pen",op:220,n:"羊の囲い",x:"枝を組んだ囲い。夜も羊が迷子になりません。",u:["poles"],ru:"забо́р",jp:"柵",ex:["Это новый забор.","これは新しい柵です。"],st:"枝を組んで囲いにしたよ。これで夜も羊が迷子にならないね。"}]},
 {g:"ユルタを建てる",lv:"A1",L:[
  {id:"wool",op:300,n:"羊の毛",x:"春に刈った羊の毛。",ru:"шерсть",jp:"毛",ex:["Это шерсть овцы.","これは羊の毛です。"],st:"春になって、羊の毛を刈ったよ。ふわふわで、まだあったかい。"},
  {id:"felt",op:400,n:"フェルト",x:"羊の毛に湯をかけ、巻いて転がし、力でかためて作る布。ユルタの壁と屋根をおおいます。",u:["wool"],ru:"во́йлок",jp:"フェルト",ky:"кийиз",ex:["Из шерсти делают войлок.","羊の毛からフェルトを作ります。"],st:"毛にお湯をかけて、巻いて、何度も転がす。みんなで力を合わせて、フェルトができた！"},
  {id:"kerege",op:520,n:"格子の壁（ケレゲ）",x:"木を格子に組んだ、のび縮みする壁。たためば馬で運べます。",ru:"стена́",jp:"壁",ky:"кереге",ex:["Это стена юрты.","これはユルタの壁です。"],st:"木を格子に組んだ壁、ケレゲ。たためば馬で運べるから、引っこしも楽なんだ。"},
  {id:"uuk",op:650,n:"屋根の棒（ウーク）",x:"壁から天窓へ、放射状にかける赤い棒。",ru:"кры́ша",jp:"屋根",ky:"үүк",ex:["У юрты будет красивая крыша.","ユルタにはきれいな屋根ができます。"],st:"壁から天窓へかける赤い棒、ウーク。これがユルタの屋根の骨組みになるよ。"},
  {id:"tunduk",op:800,n:"天窓（トゥンドゥク）",x:"屋根のてっぺんの丸い木の枠。キルギスの国旗の真ん中にもえがかれています。",ru:"окно́",jp:"窓",ky:"түндүк",ex:["В крыше юрты есть круглое окно.","ユルタの屋根には丸い窓があります。"],st:"てっぺんの丸い天窓、トゥンドゥク。ここから光が入って、たき火の煙が出ていくんだ。"},
  {id:"door",op:950,n:"扉",x:"模様を彫った木の扉。",ru:"дверь",jp:"ドア",ky:"эшик",ex:["Дверь красная.","ドアは赤いです。"],st:"模様を彫った赤い木の扉。お客さんを迎える、大事な入口だね。"},
  {id:"yurt1",op:1100,n:"はじめてのユルタ",x:"材料がそろって、ユルタが建ちました！",u:["felt","kerege","uuk","tunduk","door"],ru:"ю́рта",jp:"ユルタ",ky:"боз үй",ex:["Это наш дом — юрта.","これが私たちの家、ユルタです。"],st:"材料がそろって、はじめてのユルタが建った！今日からここが、みんなの家だよ。"}]},
 {g:"牧場と畑",lv:"A1",L:[
  {id:"horse",op:1300,n:"馬が1頭",x:"草原の暮らしに馬は欠かせません。",ru:"ло́шадь",jp:"馬",ex:["У нас есть лошадь.","私たちには馬がいます。"],st:"馬が仲間になった。草原では、馬がいればどこへでも行けるよ。"},
  {id:"sheep2",op:1500,n:"羊がふえた",x:"羊が4頭になりました。",ru:"живо́тное",jp:"動物",ex:["Здесь много животных.","ここにはたくさんの動物がいます。"],st:"羊が4頭にふえたよ。朝になると、メエメエにぎやかなんだ。"},
  {id:"field",op:1750,n:"畑",x:"土を耕して、小麦の種をまきました。",ru:"по́ле",jp:"畑",ex:["Это наше поле.","これは私たちの畑です。"],st:"土を耕して、小麦の種をまいた。秋が楽しみだね。"},
  {id:"stream",op:2000,n:"小川",x:"山の雪どけ水を引いた小川。畑と家畜に水をやれます。",ru:"река́",jp:"川",ex:["Вода в реке чистая.","川の水はきれいです。"],st:"山の雪どけ水を引いて、小川を作ったよ。冷たくて、おいしい水だ。"},
  {id:"wheat",op:2300,n:"小麦が実った",x:"畑が金色になりました。",ru:"хлеб",jp:"パン",ex:["Скоро у нас будет хлеб.","もうすぐパンが食べられます。"],st:"畑が金色になった！この小麦で、おいしいパンが焼けるよ。"},
  {id:"flag",op:2650,n:"キルギスの国旗",x:"赤地に太陽とトゥンドゥク。村の真ん中に立てました。",ru:"флаг",jp:"旗",ex:["Флаг красный и жёлтый.","旗は赤と黄色です。"],st:"村の真ん中に旗を立てたよ。これで A1 の村が完成！次は A2 で、村がもっと大きくなるんだって。"}]},
 {g:"村になる",lv:"A2",L:[
  {id:"horse2",op:3000,n:"馬がふえた",x:"馬が3頭になりました。",ru:"ло́шадь",jp:"馬",ex:["Лошади быстро бегают.","馬は速く走ります。"],st:"馬が3頭になった。みんなで草原を走ると、風になったみたいだよ。"},
  {id:"cow",n:"牛",x:"毎朝、乳をしぼります。",ru:"коро́ва",jp:"牛",ex:["Корова даёт молоко.","牛は乳を出します。"],st:"牛がやってきた。のんびりしていて、なんだか気が合いそう。"},
  {id:"yurt2",op:3400,n:"2つ目のユルタ",x:"家族がふえて、ユルタがもう1つ建ちました。",ru:"семья́",jp:"家族",ex:["Наша семья стала больше.","私たちの家族は大きくなりました。"],st:"家族がふえて、2つ目のユルタが建ったよ。となりに誰かが住んでいるって、うれしいね。"},
  {id:"milk",n:"乳しぼりの桶",x:"毎朝、牛の乳をしぼる木の桶。",ru:"молоко́",jp:"牛乳",ex:["Утром мы пьём молоко.","朝、私たちは牛乳を飲みます。"],st:"朝いちばんの乳しぼり。ぼくも手伝ったよ。しぼりたては、ほんのりあまいんだ。"},
  {id:"perch",op:3850,n:"ワシの止まり木",x:"鷹匠のイヌワシが休む木。",ru:"пти́ца",jp:"鳥",ex:["Это большая птица.","これは大きな鳥です。"],st:"鷹匠のイヌワシが休む止まり木を立てた。イヌワシは、狩りの大事な相棒なんだ。"},
  {id:"hay",n:"干し草の山",x:"夏の草を刈って干したもの。冬のあいだの家畜のえさです。",ru:"трава́",jp:"草",ex:["Летом трава высокая.","夏、草は高く伸びます。"],st:"夏の草を刈って、干し草の山を作った。冬のあいだの、家畜のごはんだよ。"},
  {id:"trees",op:4300,n:"トウヒの林",x:"天山に多い、まっすぐなトウヒの木を植えました。",ru:"лес",jp:"森",ex:["Рядом с деревней есть лес.","村のそばに森があります。"],st:"天山に多いトウヒを植えたよ。いつか大きな森になるかな。"},
  {id:"yak",op:4800,n:"ヤク",x:"高い山でも元気なヤクが仲間入り。",ru:"як",jp:"ヤク",ex:["Як живёт в горах.","ヤクは山に住んでいます。"],st:"高い山でも元気なヤクが仲間入り。毛が長くて、とってもあったかそう。"},
  {id:"swing",op:5300,n:"ブランコ",x:"お祭りのときに若者が乗る、大きなブランコ（селкинчек）。",ru:"игра́",jp:"遊び",ky:"селкинчек",ex:["Дети любят эту игру.","子どもたちはこの遊びが好きです。"],st:"お祭りのときに若者が乗る、大きなブランコ。ぼくも乗ってみたい！"}]},
 {g:"豊かな村",lv:"A2",L:[
  {id:"well",n:"井戸",x:"冬に川が凍っても水がくめるように掘りました。",ru:"вода́",jp:"水",ex:["Здесь чистая вода.","ここにはきれいな水があります。"],st:"井戸を掘ったよ。冬に川が凍っても、これで水がくめるね。"},
  {id:"garden",n:"野菜の菜園",x:"ユルタのそばの小さな畑。にんじんやじゃがいもを育てます。",ru:"огоро́д",jp:"家庭菜園",ex:["В огороде растут овощи.","菜園で野菜が育っています。"],st:"ユルタのそばに小さな菜園を作った。にんじんとじゃがいも、どっちが先にとれるかな。"},
  {id:"hens",n:"鶏",x:"朝いちばんに鳴いて、みんなを起こします。",ru:"ку́рица",jp:"鶏",ex:["У нас есть курица.","私たちには鶏がいます。"],st:"鶏がやってきた。明日からは、コケコッコーで目がさめるよ。"},
  {id:"bees",op:5900,n:"はちの巣箱",x:"花の多い草原のはちみつは、キルギスの名物です。",ru:"мёд",jp:"はちみつ",ex:["Этот мёд очень сладкий.","このはちみつはとても甘いです。"],st:"花の多い草原のはちみつは、キルギスの名物。巣箱を置いてみたよ。"},
  {id:"tandyr",n:"パン焼きがま（タンドゥル）",x:"粘土で作ったかまど。内側の熱い壁にパン生地を貼りつけて焼きます。",ru:"хлеб",jp:"パン",ky:"тандыр",ex:["Бабушка печёт хлеб.","おばあさんがパンを焼きます。"],st:"粘土のかまど、タンドゥルができた。内側の熱い壁にパンを貼りつけて焼くんだよ。いいにおい！"},
  {id:"apples",op:6600,n:"りんごの木",x:"実のなる木がそだちました。",ru:"я́блоко",jp:"りんご",ex:["Эти яблоки вкусные.","このりんごはおいしいです。"],st:"りんごの木に実がなった。キルギスの山には、野生のりんごの森もあるんだって。"},
  {id:"yurt3",op:7400,n:"お客さまのユルタ",x:"遠くから来たお客さまをもてなす、3つ目のユルタ。",ru:"гость",jp:"客",ex:["Мы ждём гостей.","私たちはお客さんを待っています。"],st:"お客さまをもてなす、3つ目のユルタ。キルギスでは、お客さまをとても大切にするんだ。"},
  {id:"rug",op:8200,n:"広場のシルダク",x:"色フェルトを縫い合わせた模様のじゅうたん（шырдак）を、広場に広げました。",ru:"ковёр",jp:"じゅうたん",ky:"шырдак",ex:["Этот ковёр очень красивый.","このじゅうたんはとても美しいです。"],st:"色フェルトを縫い合わせたシルダクを広場に広げた。模様のひとつひとつに意味があるんだって。"},
  {id:"fest",op:9000,n:"村のお祭り",x:"旗飾りをつけて、みんなでお祝い。豊かな村になりました！",ru:"пра́здник",jp:"祝日",ex:["Сегодня у нас праздник!","今日は私たちのお祭りです！"],st:"旗飾りをつけて、村のお祭り！これで A2 の村が完成。次の B1 では、村の外へ道がのびていくよ。"}]},
 {g:"道と橋",lv:"B1",L:[
  {id:"road",n:"石の道",x:"村から外へのびる、石をしいた道。",ru:"доро́га",jp:"道",ex:["Эта дорога ведёт в город.","この道は町へ続いています。"],st:"村から外へ、石をしいた道ができた。この道の先には、何があるんだろう。"},
  {id:"bridge",n:"木の橋",x:"小川にかけた橋。荷物を積んだ馬も渡れます。",ru:"мост",jp:"橋",ex:["Через реку построили новый мост.","川に新しい橋がかけられました。"],st:"小川に木の橋をかけた。これで荷物を積んだ馬も、向こう岸へ渡れるよ。"},
  {id:"lamps",n:"道のランプ",x:"夜に着く旅人が迷わないように、道に立てたランプ。",ru:"ла́мпа",jp:"ランプ",ex:["Вечером на дороге горят лампы.","夕方、道にはランプがともります。"],st:"道にランプを立てた。夜に着く旅人も、迷わずに村へ来られるね。"},
  {id:"caravan",n:"ラクダの隊商",x:"荷物を積んだラクダと旅の商人。昔、天山の道はシルクロードの一部でした。",ru:"путеше́ственник",jp:"旅行者",ex:["Путешественники приехали издалека.","旅人たちが遠くからやって来ました。"],st:"ラクダの隊商がやってきた！昔、このあたりの山の道は、シルクロードの一部だったんだ。"},
  {id:"inn",n:"石造りの隊商宿",x:"旅人と荷物を泊める石の宿。天山には昔の隊商宿が今も残っています。",ru:"гости́ница",jp:"ホテル",ex:["Путешественники отдыхают в гостинице.","旅人たちは宿で休みます。"],st:"旅人が泊まれる、石造りの宿を建てた。天山の山奥には、昔の隊商宿が今も残っているんだよ。"},
  {id:"market",n:"市場",x:"羊の毛やフェルトと、遠くの国の品物を取りかえる市場。",ru:"ры́нок",jp:"市場",ky:"базар",ex:["На рынке продают фрукты и овощи.","市場では果物と野菜を売っています。"],st:"市場が開いた！フェルトや羊の毛と、遠くの国の品物を取りかえるんだ。"},
  {id:"teahouse",n:"お茶の店（チャイハナ）",x:"旅人が熱いお茶を飲んで休む店。",ru:"чай",jp:"お茶",ex:["Давай выпьем чаю!","お茶を飲もうよ！"],st:"お茶の店ができた。熱いお茶を飲みながら、旅人の話を聞くのが楽しみなんだ。"}]},
 {g:"学びの広場",lv:"B1",L:[
  {id:"square",n:"村の広場",x:"村の真ん中の、石をしいた広場。",ru:"пло́щадь",jp:"広場",ex:["На площади собираются люди.","広場に人々が集まります。"],st:"村の真ん中に広場を作った。ここが、みんなの集まる場所になるよ。"},
  {id:"school",n:"学校",x:"村の子どもたちが通う学校。",ru:"шко́ла",jp:"学校",ex:["Дети каждый день ходят в школу.","子どもたちは毎日学校に通っています。"],st:"学校ができた！子どもたちも、ぼくたちと同じように、毎日少しずつ学ぶんだ。"},
  {id:"library",n:"図書館",x:"いろいろな国の本が読める図書館。",ru:"библиоте́ка",jp:"図書館",ex:["В библиотеке можно читать книги.","図書館では本を読むことができます。"],st:"図書館を建てたよ。ロシア語の本も、いつかすらすら読めるようになりたいな。"},
  {id:"komuz",n:"コムズの工房",x:"3本の弦をもつ楽器、コムズを作る工房。",ru:"му́зыка",jp:"音楽",ex:["Мне нравится эта музыка.","私はこの音楽が好きです。"],st:"3本弦の楽器、コムズの工房ができた。やさしい音が、村じゅうに流れてくるよ。"},
  {id:"flowers",n:"花畑",x:"広場のまわりの花畑。",ru:"цвето́к",jp:"花",ex:["Весной здесь много цветов.","春、ここにはたくさんの花が咲きます。"],st:"広場のまわりに花畑。春の草原は、ほんとうに花でいっぱいになるんだ。"},
  {id:"pond",n:"小さな湖",x:"村のはずれの小さな湖。",ru:"о́зеро",jp:"湖",ex:["Озеро очень красивое.","湖はとても美しいです。"],st:"村のはずれに小さな湖。キルギスには、イシク・クルという、冬でも凍らない大きな湖があるんだって。"},
  {id:"statue",n:"マナスの像",x:"英雄マナスの像。キルギスの多くの町に立っています。",ru:"па́мятник",jp:"記念碑・銅像",ex:["В центре стоит памятник Манасу.","中心にマナスの像が立っています。"],st:"広場に、英雄マナスの像を立てたよ。キルギスでは、たくさんの町にマナスの像があるんだ。"}]},
 {g:"草原の大祭り",lv:"B1",L:[
  {id:"stage",n:"語りの舞台",x:"語り手マナスチが叙事詩『マナス』を語る舞台。",ru:"сце́на",jp:"舞台",ex:["На сцене рассказывают историю Манаса.","舞台ではマナスの物語が語られます。"],st:"舞台ができた。語り手のマナスチが、長い長い叙事詩を語ってくれるんだ。"},
  {id:"guests",n:"お客さまのユルタの列",x:"お祭りを聞いて、遠くから集まった人たちのユルタ。",ru:"го́род",jp:"都市",ex:["Гости приехали из города.","お客さんたちが町から来ました。"],st:"お祭りを聞いて、遠くの町からお客さんが集まってきた。ユルタがずらりと並んだよ。"},
  {id:"race",n:"競馬の道",x:"長い距離を走る競馬（ат чабыш）の道。",ru:"соревнова́ние",jp:"競技会・試合",ky:"ат чабыш",ex:["Сегодня на лошадях будет соревнование.","今日は馬の競技があります。"],st:"長い距離を走る競馬、アト・チャブィシュ。馬たちがもう待ちきれないみたい。"},
  {id:"kokboru",n:"コク・ボルの広場",x:"馬に乗った2つのチームが、ヤギをうばい合って相手のゴールに入れる競技（көк бөрү）。",ru:"кома́нда",jp:"チーム",ky:"көк бөрү",ex:["Наша команда победила!","私たちのチームが勝ちました！"],st:"馬に乗った2つのチームがヤギをうばい合う、コク・ボル。すごい迫力だ！"},
  {id:"eagles",n:"鷹匠の大会",x:"鷹匠たちがイヌワシと腕前を見せ合う大会。",ru:"пти́ца",jp:"鳥",ex:["Эта птица очень сильная.","この鳥はとても強いです。"],st:"鷹匠たちが、イヌワシを空に放って腕前を見せ合うよ。翼を広げると、ぼくより大きい！"},
  {id:"lights",n:"夜の明かり",x:"ユルタと道に、いっせいに明かりがともります。",ru:"свет",jp:"光・明かり",ex:["Ночью в деревне много света.","夜、村にはたくさんの明かりがあります。"],st:"夜になると、ユルタと道のランプにいっせいに明かりがともる。星みたいにきれいだね。"},
  {id:"dance",n:"歌と踊りの輪",x:"コムズの音に合わせて、みんなで歌い踊ります。",ru:"танцева́ть",jp:"踊る",ex:["Все поют и танцуют.","みんなが歌い、踊っています。"],st:"コムズの音に合わせて、みんなで歌って踊る。ぼくも輪に入っちゃおう。"},
  {id:"bigfest",n:"草原の大祭り",x:"何もない草原から始まった村の、大きなお祭り。B1 の村が完成しました！",ru:"фестива́ль",jp:"フェスティバル",ex:["Мы будем помнить этот фестиваль всю жизнь.","私たちはこのお祭りを一生忘れません。"],st:"B1 の村が完成！何もない草原から、ここまで来たね。毎日いっしょに勉強してくれて、ありがとう。"}]}];
PGR_VIL=V;
var LV=["A1","A2","B1"];
var ALL=[];V.forEach(function(G,gi){var n=G.L.length;G.L.forEach(function(x,k){x.lv=G.lv;x.gi=gi;ALL.push(x);});});
/* レベルの中での位置（0〜1）：レベルの物を順に、少しずつ間をあけて並べる。
   A1 の最初の3つは成長ポイントでも手に入るので、レベルの位置は4つ目から数える */
LV.forEach(function(lv){var L=ALL.filter(function(x){return x.lv===lv&&!x.p;}),n=L.length;
  L.forEach(function(x,k){x.f=Math.round((0.03+0.95*Math.pow(n>1?k/(n-1):1,1.12))*1000)/1000;});});
ALL.filter(function(x){return x.p;}).forEach(function(x){x.f=0.03*x.p/100;});
/* キルギス語版で出すことば（単語帳にある語を優先。ないものは「単語帳の外」と出る） */
var KYW={wood:"дарак",stone:"таш",fire:"от",sheep:"кой",poles:"бутак",pen:"тосмо",wool:"жүн",felt:"кийиз",kerege:"кереге",uuk:"үүк",tunduk:"түндүк",door:"эшик",
  horse:"ат",field:"талаа",stream:"дарыя",wheat:"буудай",flag:"желек",cow:"уй",milk:"сүт",perch:"куш",hay:"чөп",trees:"токой",yak:"топоз",swing:"селкинчек",well:"суу",
  garden:"бакча",hens:"тоок",bees:"бал",tandyr:"тандыр",apples:"алма",rug:"шырдак",fest:"майрам",road:"жол",bridge:"көпүрө",lamps:"лампа",caravan:"кербен",inn:"мейманкана",
  market:"базар",teahouse:"чай",square:"аянт",school:"мектеп",library:"китепкана",komuz:"музыка",flowers:"гүл",pond:"көл",statue:"эстелик",stage:"сахна",guests:"шаар",
  race:"мелдеш",kokboru:"команда",eagles:"куш",lights:"жарык",dance:"бийлөө",bigfest:"майрам"};
var KYNOT={tunduk:1};/* 単語帳の түндүк は「北」の意味なので、単語帳の語とは数えない */
ALL.forEach(function(x){if(KYW[x.id])x.ky=KYW[x.id];});
var BYID={};ALL.forEach(function(x){BYID[x.id]=x;});
window.P105_ITEM=function(id){return BYID[id]||null;};

/* ---------- 進み具合（A1・A2・B1 それぞれ 0〜1） ---------- */
function ky(){return typeof P47_LANG!=="undefined"&&P47_LANG==="ky";}
var CACHE=null;
function lvProg(){
  if(CACHE&&Date.now()-CACHE.t<4000)return CACHE.v;
  var out={f:{A1:0,A2:0,B1:0},seg:{},fac:1,u:"h",pos:0,ok:false};
  try{
    var P=null;
    if(!ky()&&typeof p90Level==="function"){P=p90Level();out.pos=P.posX!=null?P.posX:P.pos;out.fac=P.fac||1;out.u="h";}
    else if(ky()&&typeof p90KyData==="function"){P=p90KyData();out.pos=P.pos;out.u="w";}
    if(P&&P.L){P.L.forEach(function(o){var f=o.st==="reached"?1:Math.max(0,Math.min(1,(out.pos-o.h0)/Math.max(1,o.h1-o.h0)));out.f[o.lv]=f;out.seg[o.lv]=[o.h0,o.h1];});out.ok=true;}
    /* キルギス語版は単語帳が A1・A2 だけ：A2 の前半で「A2の村」、後半で「B1の村」が手に入るようにする（村が途中で止まらないように） */
    if(out.ok&&!out.seg.B1&&out.seg.A2){var a=out.f.A2,g=out.seg.A2,mid=(g[0]+g[1])/2;out.f.A2=Math.min(1,a*2);out.f.B1=Math.max(0,Math.min(1,a*2-1));out.seg.A2=[g[0],mid];out.seg.B1=[mid,g[1]];out.split=true;}
  }catch(_){}
  CACHE={t:Date.now(),v:out};return out;}
/* 手に入れた物：進み具合（最大値）＋はじめの3つの点数＋前に手に入れた物 */
function vilState(){
  var s=pGrSt(),T=0;try{T=pGrPts().p;}catch(_){}
  /* 形が壊れていたら（配列・文字列など）作り直す。中身は id→1 だけ残す */
  function obj(o){return o&&typeof o==="object"&&!Array.isArray(o);}
  function clean(o){var r={};if(obj(o))Object.keys(o).forEach(function(k){if(o[k])r[k]=1;});return r;}
  var before=JSON.stringify([s.vid,s.vsn,s.vmx]);var hadVsn=obj(s.vsn);s.vid=clean(s.vid);s.vsn=clean(s.vsn);
  var vm={};LV.forEach(function(lv){var v=obj(s.vmx)?+s.vmx[lv]:0;vm[lv]=isFinite(v)?Math.max(0,Math.min(1,v)):0;});s.vmx=vm;
  /* 前の方式（点数 op）で手に入れた物は、毎回足し合わせる（何かの都合で vid が空になっても戻る） */
  var T0=Math.max(T,+s.pmx||0);ALL.forEach(function(x){if(x.op&&T0>=x.op)s.vid[x.id]=1;});
  /* 前に「見た」数 vs の分は、物語を見たことにする（いきなり何十個も「新しく手に入った」と出ないように） */
  if(!hadVsn){var seen=+s.vs||0,old=ALL.filter(function(x){return x.op;}).sort(function(a,b){return a.op-b.op;});old.slice(0,seen).forEach(function(x){s.vsn[x.id]=1;});}
  var P=lvProg(),ch=false;
  LV.forEach(function(lv){var f=P.f[lv]||0;if(f>(+s.vmx[lv]||0)){s.vmx[lv]=Math.round(f*1000)/1000;ch=true;}});
  var got=[],has={},used={},next=null;
  ALL.forEach(function(x){var ok=s.vid[x.id]||(x.p&&T>=x.p)||(+s.vmx[x.lv]||0)>=x.f;
    if(ok){if(!s.vid[x.id]){s.vid[x.id]=1;ch=true;}got.push(x);has[x.id]=1;(x.u||[]).forEach(function(u){used[u]=1;});}
    else if(!next)next=x;});
  if(ch||JSON.stringify([s.vid,s.vsn,s.vmx])!==before){try{saveAll();}catch(_){}}
  return {got:got,has:has,used:used,next:next,all:ALL,P:P,T:T,s:s};}
/* phase93（3Dの村）と前の画面が使う形 */
pGrVil=function(){var S=vilState();return {got:S.got,has:S.has,used:S.used,next:S.next,prevP:0,T:S.T,all:ALL};};
pGrVilAll=function(){return ALL.slice();};

/* ---------- ことば ---------- */
function nz(s){return String(s||"").replace(/́/g,"").replace(/ё/g,"е").toLowerCase().trim();}
var VIDX=null;
function vocabIdx(){if(VIDX)return VIDX;VIDX={w:{},m:{}};try{VOCAB.forEach(function(w){var k=nz(w.word||w.accent);if(!VIDX.w[k])VIDX.w[k]=w;String(w.meaning||"").split(/[・／\/、]/).forEach(function(m){m=m.trim();if(m&&!VIDX.m[m])VIDX.m[m]=w;});if(!VIDX.m[w.meaning])VIDX.m[w.meaning]=w;});}catch(_){}return VIDX;}
/* その物のことば：{w:表示する語, say:読み上げる語, inV:単語帳にあるか, lv:単語帳のレベル} */
function wordOf(x){var I=vocabIdx();
  if(ky()){if(x.ky){var v0=KYNOT[x.id]?null:I.w[nz(x.ky)];return {w:x.ky,say:x.ky,inV:!!v0,lv:v0&&v0.level};}
    var w=(x.jp&&I.m[x.jp])||null;if(w)return {w:w.word,say:w.word,inV:true,lv:w.level};return null;}
  var v=I.w[nz(x.ru)];return {w:v?(v.accent||v.word):x.ru,say:(v?(v.word||v.accent):x.ru).replace(/́/g,""),inV:!!v,lv:v&&v.level};}
var SPK='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8q3 4 0 8M18.5 5.5q5 6.5 0 13" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';
function escA(t){return esc(String(t)).replace(/"/g,"&quot;").replace(/'/g,"&#39;");}
function spk(t,lab){return '<button type="button" class="p105-spk" data-act="p105say" data-val="'+escA(t)+'" aria-label="'+escA(lab||"読み上げ")+'">'+SPK+'</button>';}
/* 語と例文のカード */
function wordCard(x){var W=wordOf(x),h='<div class="p105-word">';
  if(W){h+='<div class="p105-wtop"><b lang="'+(ky()?"ky":"ru")+'">'+esc(W.w)+'</b>'+spk(W.say,"ことばを読み上げ")+'</div><div class="p105-wmean">'+esc(x.jp)+(W.inV?(W.lv?'<i>単語帳 '+esc(W.lv)+'</i>':''):'<i class="out">単語帳の外</i>')+'</div>';}
  else h+='<div class="p105-wmean">'+esc(x.jp)+'<i class="out">単語帳の外</i></div>';
  if(!ky()&&x.ex)h+='<div class="p105-ex"><div><span lang="ru">'+esc(x.ex[0])+'</span>'+spk(x.ex[0],"例文を読み上げ")+'</div><small>'+esc(x.ex[1])+'</small></div>';
  return h+'</div>';}
/* 仲間の吹き出し */
function talkHtml(x){var K=null,i=0,b="a",nm="";try{K=pGrKind();var G=pGrStage(pGrKP(K.id,pGrPts().p));i=G.i;b=pGrBr(K.id)||"a";if(K.brAt&&i>=K.brAt&&!pGrBr(K.id))i=K.brAt-1;nm=(typeof pGrName==="function"&&pGrName(K.id))||K.name;}catch(_){}
  return '<div class="p105-talk"><span class="p105-face">'+(K?pGrFigSvg(K.id,i,b):'')+'</span><div class="p105-bub"><small>'+esc(nm)+'</small><p>'+esc(x.st)+'</p></div></div>';}
function itemBody(x,withTalk){var G=V[x.gi];
  return '<div class="p105-ih"><small>'+esc(x.lv)+' の村 ・ '+esc(G.g)+'</small><b>'+esc(x.n)+'</b><p>'+esc(x.x)+'</p></div>'+(withTalk?talkHtml(x):'')+wordCard(x);}

/* ---------- 村づくりの欄（育てる画面） ---------- */
function hoursTxt(P,lv,f){var sg=P.seg[lv];if(!sg||!P.ok)return "";var tgt=sg[0]+(sg[1]-sg[0])*f,d=Math.max(0,tgt-P.pos);
  if(P.u==="w")return d>0?'あと約'+Math.max(1,Math.round(d))+'語覚えると':'';
  var hrs=d*(P.fac||1);if(hrs<=0)return "";return hrs<1?'あと1時間たらずの勉強で':'あと約'+Math.round(hrs)+'時間の勉強で';}
pGrVilHtml=function(){
  var S=vilState(),s=S.s,n=S.got.length,P=S.P,h='';
  var fresh=S.got.filter(function(x){return !s.vsn[x.id];});window.PGR_VFRESH=fresh.map(function(x){return x.id;});
  h+='<div class="pgr-h">村づくり<small>'+n+' / '+ALL.length+'</small></div>';
  /* A1・A2・B1 の帯 */
  h+='<div class="p105-lv">'+LV.map(function(lv){var f=Math.max(+s.vmx[lv]||0,0),gs=V.filter(function(G){return G.lv===lv;}).map(function(G){return G.g;}).join(' → ');
    return '<div class="p105-lvc'+(f>=1?' done':'')+'"><b>'+lv+'</b><span class="p105-lvb"><i style="width:'+Math.round(Math.min(1,f)*100)+'%"></i></span><small>'+esc(gs)+'</small></div>';}).join('')+'</div>';
  /* 新しく手に入った物：最新の1つは物語と言葉まで、ほかは名前だけ（押すと開く） */
  if(fresh.length){var last=fresh[fresh.length-1];
    h+='<div class="p105-new"><div class="p105-newh">新しく手に入った！'+(fresh.length>1?'<small>ほかに '+(fresh.length-1)+' 個</small>':'')+'</div>'+itemBody(last,true);
    if(fresh.length>1)h+='<div class="p105-more">'+fresh.slice(0,-1).slice(-8).map(function(x){return '<button type="button" data-act="p105item" data-val="'+x.id+'">'+esc(x.n)+'</button>';}).join('')+'</div>';
    h+='</div>';fresh.forEach(function(x){s.vsn[x.id]=1;});try{saveAll();}catch(_){}}
  if(S.next){var x=S.next,f0=+s.vmx[x.lv]||0,prev=null;ALL.forEach(function(y){if(y.lv===x.lv&&!y.p&&y.f<x.f)prev=y;});var a=prev?prev.f:0,fr=Math.max(0,Math.min(1,(f0-a)/Math.max(.001,x.f-a)));
    var ht=x.p?'あと '+Math.max(0,x.p-S.T).toLocaleString()+' ポイントで':(hoursTxt(P,x.lv,x.f)||x.lv+' をもう少し進めると');
    h+='<div class="pgr-vnext"><span>次に手に入る：<b>'+esc(x.n)+'</b></span><div class="pgr-bar"><i style="width:'+Math.round(fr*100)+'%"></i></div><small>'+esc(ht)+'（'+esc(x.lv)+' の '+Math.round(f0*100)+'% → '+Math.round((x.p?0.03:x.f)*100)+'%）。村は「いまの現在地」の A1 → A2 → B1 と一緒に育ちます。</small></div>';}
  else h+='<div class="pgr-vnext"><b>村が完成しました！</b><small>B1 まで勉強を続けた、あなたの村です。</small></div>';
  if(!n)h+='<p class="pgr-note">いまは何もない草原です。勉強すると、薪や石から1つずつ物が手に入り、材料がそろうとユルタが建ちます。</p>';
  else h+='<p class="pgr-note">村の物を押すと、'+(ky()?'キルギス語':'ロシア語')+'の名前と音声'+(ky()?'':'・例文')+'が出ます（上の3Dの村の中の物も押せます）。</p>';
  h+='<details class="pgr-vlist"><summary>村づくりの順番を見る（全'+ALL.length+'個）</summary>';
  V.forEach(function(G){h+='<div class="pgr-vg">'+esc(G.lv)+' ・ '+esc(G.g)+'</div><ul>';G.L.forEach(function(x){var ok=S.has[x.id];
    h+='<li class="'+(ok?'ok':'')+'">'+(ok?'<button type="button" class="p105-li" data-act="p105item" data-val="'+x.id+'"><b>✓ '+esc(x.n)+'</b><span>'+esc((wordOf(x)||{}).w||'')+(S.used[x.id]?'（材料に使いました）':'')+'</span><i>›</i></button>':'<b>'+esc(x.n)+'</b><span>'+(x.p?x.p+' ポイント・':'')+esc(x.lv)+' の '+Math.round(x.f*100)+'% で</span>')+'</li>';});h+='</ul>';});
  return h+'</details>';};

/* ---------- 物のシート（一覧・3Dの村から開く） ---------- */
/* シートの置き場所：3Dが全画面のときはその中（外に置くと全画面の下に隠れて見えない） */
function sheetEl(){var m=document.getElementById("p105sh");if(!m){m=document.createElement("div");m.id="p105sh";}
  var host=document.fullscreenElement||document.querySelector(".pgr-hero.fs")||document.body;if(m.parentNode!==host)host.appendChild(m);return m;}
function openItem(id){var x=BYID[id];if(!x)return;var S=vilState();if(!S.has[id])return;
  var m=sheetEl();
  m.innerHTML='<div class="p105-mask" data-act="p105close"></div><div class="p105-sheet" role="dialog" aria-modal="true" aria-label="'+escA(x.n)+'"><div class="p105-shh"><b>村の物</b><button type="button" class="p105-x" data-act="p105close" aria-label="閉じる">✕</button></div><div class="p105-shb">'+itemBody(x,true)+'</div></div>';
  m.classList.add("on");try{var W=wordOf(x);if(W)setTimeout(function(){try{speak(W.say);}catch(_){}},200);}catch(_){}}
function closeItem(){var m=document.getElementById("p105sh");if(m){m.classList.remove("on");m.innerHTML="";}}
window.p105OpenItem=openItem;
document.addEventListener("click",function(e){var el=e.target.closest&&e.target.closest("[data-act]");if(!el)return;var a=el.getAttribute("data-act");if(a.indexOf("p105")!==0)return;
  e.stopImmediatePropagation();e.preventDefault();var v=el.getAttribute("data-val");
  if(a==="p105say"){try{speak(v);}catch(_){}return;}
  if(a==="p105item"){openItem(v);return;}
  if(a==="p105ans"){var q=String(v).split(":");if(q[2]!==evDay()){evStale();return;}evAns(+q[0],+q[1]);return;}
  if(a==="p105close"){closeItem();return;}},true);
document.addEventListener("keydown",function(e){if(e.key==="Escape"){var m=document.getElementById("p105sh");if(m&&m.classList.contains("on")){e.stopPropagation();closeItem();}}},true);

/* ---------- 3Dの村から使う：物のことば ---------- */
window.P105_WORD=function(id){var x=BYID[id];if(!x)return null;var W=wordOf(x);return {n:x.n,jp:x.jp,w:W?W.w:"",say:W?W.say:"",ky:ky()};};

/* ---------- 今日の村のできごと（2026-12-03 Yuta「やってください」）
   ・毎日1〜3個、3Dの村に小さな出来事が起きる（迷子の子羊・落ちたりんご・困っている村人・落とし物のカルパク）。
   ・押すと仲間が走っていき、今日勉強した単語から1問（意味を3つから選ぶ）。正解で解決、ポイントが少し増える（1回目で正解 +5、2回目以降 +2）。
   ・保存：settings.pGr.ev {d:日付, done:{番号:1}, miss:{番号:1}}、settings.pGr.evp（できごとでもらったポイントの合計）。 */
var EVK=[{k:"lamb",t:"迷子の子羊",say:"子羊が迷子になってる。首の札のことばが読めたら、おうちが分かるかも！",ok:"おうちが分かったよ。子羊、よかったね！"},
  {k:"apples",t:"落ちたりんご",say:"風でりんごが落ちちゃった。かごの札に書いてあることば、分かるかな？",ok:"これで、りんごを正しいおうちに届けられるね！"},
  {k:"villager",t:"困っている村人",say:"村の人が、このことばの意味を知りたいんだって。教えてあげよう！",ok:"「ありがとう、よく分かったよ！」って喜んでる！"},
  {k:"hat",t:"落とし物のカルパク",say:"だれかのカルパクが落ちてる。内側に書いてあることばで、持ち主が分かるよ。",ok:"持ち主に返せたよ。とても大事なカルパクだったんだって！"}];
function evDay(){try{return todayKey(new Date());}catch(_){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2);}}
function evObj(o){return o&&typeof o==="object"&&!Array.isArray(o);}
function evSt(){var s=pGrSt(),d=evDay();if(!evObj(s.ev)||s.ev.d!==d)s.ev={d:d,done:{},miss:{}};if(!evObj(s.ev.done))s.ev.done={};if(!evObj(s.ev.miss))s.ev.miss={};return s.ev;}
function evHash(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
/* 今日のできごと：日付から決まる（同じ日なら何度開いても同じ） */
function evList(){var E=evSt(),h=evHash("ev"+E.d),n=1+h%3,st=(h>>>5)%EVK.length,out=[];
  for(var i=0;i<n;i++)out.push({i:i,kind:EVK[(st+i)%EVK.length].k,done:!!E.done[i]});return out;}
window.P110_EV=function(){try{return evList();}catch(_){return [];}};
/* 問題にする単語：今日勉強した単語 → なければ覚えた単語 → なければ単語帳のはじめの方 */
function evPool(){var ids=[];try{ids=ptwWords(evDay()).ids.slice();}catch(_){}
  if(!ids.length){try{ids=Object.keys(p47Known).filter(function(k){return p47Known[k]&&WMAP[k];});}catch(_){}}
  if(!ids.length){try{ids=VOCAB.slice(0,40).map(function(w){return w.id;});}catch(_){}}
  return ids.filter(function(id){try{return WMAP[id]&&String(WMAP[id].meaning||"");}catch(_){return false;}});}
function evMean(w){return String(w.meaning||"").split(/[／\/]/)[0].trim();}
function evQ(i){var E=evSt();if(!evObj(E.q))E.q={};var S0=E.q[i];
  /* 一度出した問題は、その日のあいだ同じにする（勉強して「今日の単語」が増えても変わらない） */
  if(S0&&Array.isArray(S0.opt)&&S0.opt.length&&typeof S0.m==="string"&&S0.id){var w0=null;try{w0=WMAP[S0.id];}catch(_){}if(w0)return {id:S0.id,w:w0.accent||w0.word,say:String(w0.word||w0.accent||"").replace(/́/g,""),m:S0.m,opt:S0.opt.map(String)};}
  var P=evPool();if(!P.length)return null;var h=evHash("q"+E.d+i),id=P[(h+i*7)%P.length],w=WMAP[id],m=evMean(w),opt=[m],tries=0;
  while(opt.length<3&&tries<200){tries++;var o=VOCAB[(h+tries*131)%VOCAB.length];if(!o||(tries<120&&w.level&&o.level!==w.level))continue;/* なるべく同じレベルの語から選ぶ */var om=evMean(o);if(om&&opt.indexOf(om)<0&&om!==m)opt.push(om);}
  for(var k=opt.length-1;k>0;k--){var j=(h>>>k)%(k+1),t=opt[k];opt[k]=opt[j];opt[j]=t;}
  E.q[i]={id:id,m:m,opt:opt};try{saveAll();}catch(_){}
  return {id:id,w:w.accent||w.word,say:String(w.word||w.accent||"").replace(/́/g,""),m:m,opt:opt};}
function evSheet(i,res){var K=EVK.filter(function(x){return x.k===(evList()[i]||{}).kind;})[0];if(!K)return;var E=evSt(),Q=evQ(i);
  var m=sheetEl();
  var done=!!E.done[i],h='<div class="p105-ih"><small>今日の村のできごと</small><b>'+esc(K.t)+'</b></div>'+talkHtml({st:done?K.ok:K.say});
  if(!Q)h+='<p class="p110-msg">まだ問題にできる単語がありません。少し勉強してから来てね。</p>';
  else{h+='<div class="p105-word"><div class="p105-wtop"><b lang="'+(ky()?"ky":"ru")+'">'+esc(Q.w)+'</b>'+spk(Q.say,"ことばを読み上げ")+'</div><div class="p105-wmean">このことばの意味は？</div></div><div class="p110-opts">';
    Q.opt.forEach(function(o,j){var c=done&&o===Q.m?' ok':(res&&res.j===j?(o===Q.m?' ok':' ng'):'');h+='<button type="button" class="p110-opt'+c+'" data-act="p105ans" data-val="'+i+':'+j+':'+E.d+'"'+(done?' disabled':'')+'>'+esc(o)+'</button>';});
    h+='</div>';if(res&&!res.ok)h+='<p class="p110-msg">ちがうみたい。もう一度えらんでみよう。</p>';if(done)h+='<p class="p110-msg ok">解決！ '+(E.miss[i]?'+2':'+5')+' ポイント</p>';}
  m.innerHTML='<div class="p105-mask" data-act="p105close"></div><div class="p105-sheet" role="dialog" aria-modal="true" aria-label="'+escA(K.t)+'"><div class="p105-shh"><b>村のできごと</b><button type="button" class="p105-x" data-act="p105close" aria-label="閉じる">✕</button></div><div class="p105-shb">'+h+'</div></div>';
  m.classList.add("on");if(Q&&!res&&!done)setTimeout(function(){try{speak(Q.say);}catch(_){}},250);}
function evAns(i,j){var E=evSt();if(E.done[i])return;var Q=evQ(i);if(!Q)return;var ok=Q.opt[j]===Q.m;
  if(ok){E.done[i]=1;var s=pGrSt(),b=+s.evp||0;s.evp=(isFinite(b)?b:0)+(E.miss[i]?2:5);try{saveAll();}catch(_){}try{window.G3_EVDONE&&window.G3_EVDONE(i);}catch(_){}}
  else{E.miss[i]=1;try{saveAll();}catch(_){}}
  evSheet(i,{j:j,ok:ok});}
/* 日付が変わったあとに前の日の「！」や問題を押したとき */
function evStale(){var m=sheetEl();m.innerHTML='<div class="p105-mask" data-act="p105close"></div><div class="p105-sheet" role="dialog" aria-modal="true" aria-label="村のできごと"><div class="p105-shh"><b>村のできごと</b><button type="button" class="p105-x" data-act="p105close" aria-label="閉じる">✕</button></div><div class="p105-shb"><p class="p110-msg">日付が変わりました。育てる画面をいったん閉じて開き直すと、今日のできごとが出ます。</p></div></div>';m.classList.add("on");}
window.P110_DAY=evDay;
window.p110OpenEv=function(i,d){if(d&&d!==evDay()){evStale();return;}evSheet(+i);};
/* できごとのポイントを合計に足す（育てるポイント p に入る） */
var _pts=pGrPts;pGrPts=function(){var r=_pts.apply(this,arguments);try{var b=+pGrSt().evp||0;if(b>0&&isFinite(b)){r.p+=b;r.ev=b;}}catch(_){}return r;};

/* ---------- 見た目 ---------- */
var css=document.createElement("style");css.textContent=
'.p105-lv{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:6px 0 10px}'+
'.p105-lvc{border:1.5px solid var(--line);border-radius:12px;padding:7px 8px;background:var(--card);min-width:0}'+
'.p105-lvc>b{font-size:13px;color:var(--ink)}.p105-lvc.done{border-color:color-mix(in srgb,var(--accent) 55%,transparent)}'+
'.p105-lvb{display:block;height:6px;border-radius:99px;background:color-mix(in srgb,var(--muted) 22%,transparent);margin:4px 0 4px;overflow:hidden}.p105-lvb i{display:block;height:100%;background:var(--accent);border-radius:99px}'+
'.p105-lvc small{display:block;font-size:11px;line-height:1.35;color:var(--muted)}'+
'.p105-new{margin:8px 0 12px;padding:12px;border-radius:14px;background:color-mix(in srgb,#F2C230 13%,var(--card));border:1.5px solid color-mix(in srgb,#F2C230 55%,transparent)}'+
'.p105-newh{font-weight:800;font-size:15px;color:var(--ink);display:flex;justify-content:space-between;align-items:baseline;margin-bottom:6px}.p105-newh small{font-weight:600;font-size:12.5px;color:var(--muted)}'+
'.p105-ih small{display:block;font-size:12px;color:var(--muted)}.p105-ih b{display:block;font-size:17px;color:var(--ink);margin:1px 0 2px}.p105-ih p{margin:0 0 8px;font-size:14px;line-height:1.65;color:var(--ink)}'+
'.p105-talk{display:flex;gap:10px;align-items:flex-start;margin:8px 0 10px}'+
'.p105-face{flex:0 0 64px;height:64px;border-radius:50%;overflow:hidden;background:linear-gradient(180deg,#BFE0F5,#F1EAD0);border:2px solid var(--line)}.p105-face svg{width:100%;height:100%;display:block}'+
'.p105-bub{position:relative;flex:1;min-width:0;background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:8px 11px}'+
'.p105-bub:before{content:"";position:absolute;left:-8px;top:18px;border:7px solid transparent;border-right-color:var(--line);border-left:0}'+
'.p105-bub small{display:block;font-size:11.5px;font-weight:700;color:var(--accent)}.p105-bub p{margin:2px 0 0;font-size:15px;line-height:1.7;color:var(--ink)}'+
'.p105-word{border-radius:12px;background:var(--card);border:1.5px solid var(--line);padding:10px 12px}'+
'.p110-opts{display:grid;gap:8px;margin:10px 0 4px}.p110-opt{min-height:48px;border-radius:12px;border:1.5px solid var(--line);background:var(--card2);color:var(--ink);font-size:16px;font-weight:700;padding:10px 12px;text-align:left;overflow-wrap:anywhere}.p110-opt.ok{border-color:#30D158;background:color-mix(in srgb,#30D158 18%,var(--card))}.p110-opt.ng{border-color:#FF453A;background:color-mix(in srgb,#FF453A 14%,var(--card))}.p110-opt:disabled{opacity:1}'+
'.p110-msg{margin:8px 2px 0;font-size:14px;color:var(--muted)}.p110-msg.ok{color:#30D158;font-weight:800}'+
'.p105-wtop{display:flex;align-items:center;gap:8px}.p105-wtop b{min-width:0;overflow-wrap:anywhere;font-size:24px;font-weight:800;color:var(--ink);letter-spacing:.01em}'+
'.p105-wmean{font-size:14px;color:var(--muted);margin-top:1px}.p105-wmean i{font-style:normal;font-size:11.5px;border:1px solid var(--line);border-radius:99px;padding:0 7px;margin-left:8px;color:var(--muted)}.p105-wmean i.out{border-style:dashed}'+
'.p105-ex{margin-top:9px;padding-top:9px;border-top:1.5px dashed var(--line)}.p105-ex>div{display:flex;align-items:center;gap:6px}.p105-ex span{font-size:16.5px;font-weight:600;color:var(--ink);line-height:1.5}.p105-ex small{display:block;font-size:13.5px;color:var(--muted);margin-top:2px}'+
'.p105-spk{flex:0 0 auto;width:40px;height:40px;border-radius:50%;border:1.5px solid var(--line);background:transparent;color:var(--accent);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;padding:0}'+
'.p105-more{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}.p105-more button{border:1.5px solid var(--line);background:var(--card);color:var(--ink);border-radius:99px;padding:6px 12px;font:inherit;font-size:13px;min-height:36px;cursor:pointer}'+
'.pgr-vlist li .p105-li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;width:100%;text-align:left;background:transparent;border:0;color:inherit;font:inherit;padding:6px 0;min-height:44px;cursor:pointer}'+
'.pgr-vlist li .p105-li span{flex:1}.pgr-vlist li .p105-li i{font-style:normal;color:var(--muted)}'+
'.pgr-hero #p105sh{line-height:1.5;font-size:14px}.pgr-hero #p105sh .p105-spk svg{width:18px;height:18px}'+
'#p105sh{display:none}#p105sh.on{display:block;position:fixed;inset:0;z-index:2147483000}'+
'.p105-mask{position:absolute;inset:0;background:rgba(0,0,0,.45)}'+
'.p105-sheet{position:absolute;left:0;right:0;bottom:0;max-height:86vh;overflow:auto;background:var(--bg,#fff);border-radius:18px 18px 0 0;padding:0 16px calc(18px + env(safe-area-inset-bottom));box-shadow:0 -6px 30px rgba(0,0,0,.25)}'+
'@media(min-width:620px){.p105-sheet{left:50%;right:auto;width:560px;transform:translateX(-50%)}}'+
'.p105-shh{position:sticky;top:0;display:flex;justify-content:space-between;align-items:center;padding:12px 0 8px;background:var(--bg,#fff);z-index:1}.p105-shh b{font-size:16px;color:var(--ink)}'+
'.p105-x{width:44px;height:44px;border-radius:50%;border:1.5px solid var(--line);background:var(--card);color:var(--ink);font-size:16px;cursor:pointer}';
document.head.appendChild(css);
})();
