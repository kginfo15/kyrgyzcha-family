/* ===== Phase123：格の解説を「この文ではなぜこの格か」が分かる形に（ロシア語版だけ） =====
   2026-12-12 Yuta：「文法の練習：造格」で正解 Ле́том の問題。解説の「ひとことで」には
   造格＝「〜で（道具）・〜として・〜と一緒に」としか書かれず、「夏に（いつ）」の使い方が説明されていなかった。
   「初学者の日本人にとってかなり難しいので、ちゃんと理解できるように分かりやすく」との依頼。

   原因：解説が「格の一般的な意味の一覧」だけを出していて、その文で使われている「使い方」を名指ししていなかった。
   直し方：
   1) 使い方の表 P123_U（格ごとに「時（いつ）」「〜と一緒に」「行き先」など）を書き下ろし、
      文の中の手がかり（前置詞・数・нет・動詞・時の言葉）から、どの使い方かを決める（p123Use）。
   2) 答えたあとの「ひとことで」を作り直す：答えの意味（夏に）→ なぜこの格か → 見分け方 →
      日本語の訳とずれるところ → 選んだ答えがちがう理由 → この格のおもな使い方（この問題の使い方に印）。
   3) 下の解説の「② なぜこの形？」で、使い方が分からないときに出ていた一般的な文（「〜で・〜として」を表すので造格）を、
      その文の使い方の説明に置きかえる。
   4) 検定対策・章の練習の「なぜこの形？」（phase86 の wFinish）も、② この文での役目・④ ほかの選択肢・答えの意味を同じ説明にそろえる。
   5) 文の中の言葉の訳：в го́ры を「山の（生格）」と出していたのを「山へ（対格）」に、ле́том を「夏に」に。
   文章はすべてこのアプリのために書いたオリジナル。保存するデータは増やさない（表示だけの変更）。 */
(function(){
var RU=typeof P47_LANG==="undefined"||P47_LANG!=="ky";
if(!RU||typeof p83Sum!=="function")return;

var N=function(s){return String(s||"").replace(/́/g,"").toLowerCase().replace(/ё/g,"е");};
var E=function(s){return typeof esc==="function"?esc(s):String(s);};
var CN={nom:"主格",gen:"生格",dat:"与格",acc:"対格",ins:"造格",pre:"前置格"};
var CK={"主格":"nom","生格":"gen","与格":"dat","対格":"acc","造格":"ins","前置格":"pre"};
/* 格のひとこと（ほかの選択肢がちがう理由の最初に使う） */
var CS={nom:"主格は、文の主語（〜が・〜は）に使う、辞書に載っている形です",
  gen:"生格は「〜の」や、нет（ない）・数のあと・у／из／до／без などの前置詞のあとに使う形です",
  dat:"与格は「だれに（電話する・あげる相手）」や「〜にとって」、к・по のあとに使う形です",
  acc:"対格は「〜を」（動詞が直接はたらきかける相手）や、в・на で「〜へ（行き先）」に使う形です",
  ins:"造格は「〜で（道具）」「〜と一緒に（с）」「〜として」「季節・時間帯（〜に）」に使う形です",
  pre:"前置格は в・на・о などの前置詞のあとだけに出る形で、「〜で（場所）」「〜について」を表します"};

/* ---------- 1) 使い方の表 ----------
   n：使い方の名前　pt：答えの意味につける日本語（夏＋に）　role：「この文の〇〇は〜」に続く言い方
   why：なぜこの格か　spot：見分け方　ex：例　jok：日本語の訳でこの助詞ならずれていない */
var P123_U={
 "nom.subj":{c:"nom",n:"文の主語（〜が・〜は）",pt:"が",jok:/^(が|は|も)$/,role:"文の主語（だれが・何が）です",
   why:"文の主語（その文で「だれが・何が」に当たる言葉）は主格で言います。主格は辞書に載っている形なので、語尾を変えません。",
   spot:"動詞（する・ある・いる）の「だれが・何が」に当たる言葉を探します。前置詞がつかず、文の頭にあることが多いです。",ex:"Ма́ма до́ма.＝母は家にいます。"},
 "nom.pred":{c:"nom",n:"「AはBです」のB",pt:"（です）",jok:/^(です|だ|で|は|が|。)$/,role:"「〜は…です」の「…」に当たります",
   why:"ロシア語には「です」に当たる言葉がなく、Я студе́нт.（私は学生）のように言葉を並べるだけです。並べた「…です」の言葉も主格（辞書の形）のままです。",
   spot:"「AはBです」の文で動詞がなければ、B も主格です（A と B を「—」でつなぐこともあります）。",ex:"Я студе́нт.＝私は学生です。"},
 "nom.est":{c:"nom",n:"есть（ある・いる）の「ある物」",pt:"が",jok:/^(が|は)$/,role:"「ある・いる」物です",
   why:"есть（ある・いる）の文では、「ある物・いる人」が文の主語です。だから主格（辞書の形）のままです。",
   spot:"есть や У меня́ есть（私には〜がある）のあとは主格。「ない」（нет）の文になると生格に変わります。",ex:"У меня́ есть ко́шка.＝私には猫がいます。"},
 "nom.one":{c:"nom",n:"1（оди́н・одна́・одно́）のあと",pt:"",jok:/.*/,role:"1つの物です",
   why:"数が1（оди́н・одна́・одно́）のときは、名詞は主格（辞書の形）のままです。形が変わるのは2以上のときです。",
   spot:"1 → 主格、2・3・4 → 単数の生格、5以上 → 複数の生格。",ex:"одна́ по́рция＝1人前"},
 "gen.poss":{c:"gen",n:"「〜の」（だれの・何の）",pt:"の",jok:/^の$/,role:"前の名詞を説明する「〜の」です",
   why:"「AのB」と言うとき、ロシア語は順番が日本語と逆で「B＋A」と並べ、A（〜の）を生格にします。",
   spot:"名詞のすぐうしろに、もう1つ名詞が来たら、うしろの名詞は生格（〜の）です。",ex:"маши́на бра́та＝兄の車"},
 "gen.neg":{c:"gen",n:"нет（ない）のあと",pt:"が（ない）",jok:/^$/,role:"「ない物・いない人」です",
   why:"нет（ない）・не́ было（なかった）・не бу́дет（ないだろう）の文では、ない物・いない人を生格で言います。日本語は「〜がない」ですが、「が」の主格にはなりません。",
   spot:"文に нет・не́ было・не бу́дет・ни одного́ があれば、ない物は生格。",ex:"У меня́ нет вре́мени.＝私には時間がない。"},
 "gen.num24":{c:"gen",n:"2・3・4 のあと",pt:"",jok:/.*/,role:"2・3・4 の数で数えられています",
   why:"2・3・4（два・две・три・четы́ре）のあとの名詞は「単数の生格」にする決まりです。意味とは関係のない、数え方の決まりです。",
   spot:"すぐ前の数が 2・3・4 → 単数の生格。1 → 主格。5以上 → 複数の生格。",ex:"два бра́та＝兄弟2人"},
 "gen.num5":{c:"gen",n:"5以上の数・мно́го（たくさん）のあと",pt:"",jok:/.*/,role:"5以上の数や「たくさん」で数えられています",
   why:"5以上の数（20・100 もふくむ）や мно́го（たくさん）・ско́лько（いくつ）・не́сколько（いくつか）のあとの名詞は「複数の生格」にする決まりです。21・22 のように数字で書くときは、最後の数字で決まります（21 → 1 と同じ主格、22 → 2 と同じ単数の生格、11〜14 は5以上と同じ）。",
   spot:"すぐ前に 5以上の数・мно́го・ско́лько・не́сколько があれば、複数の生格。",ex:"пять биле́тов＝切符5枚、мно́го книг＝たくさんの本"},
 "gen.qty":{c:"gen",n:"量・入れ物のあとの「〜の」",pt:"の",jok:/.*/,role:"量や入れ物の言葉（килогра́мм・стака́н など）のすぐあとにあります",why:"килогра́мм（1キロ）・литр（1リットル）・стака́н（コップ1杯）・буты́лка（1本）・ча́шка（カップ1杯）のような量や入れ物のあとに、中身を生格で置きます（стака́н воды́＝コップ1杯の水）。",spot:"量・入れ物の言葉のすぐあとは生格。",ex:"килогра́мм я́блок＝リンゴ1キロ"},
 "gen.prep":{c:"gen",n:"у・из・до・без などの前置詞のあと",pt:"",jok:/.*/,role:"生格をとる前置詞のうしろにあります",
   why:"у（〜のところに）・из（〜の中から）・от（〜から）・до（〜まで）・без（〜なしで）・для（〜のために）・по́сле（〜のあとで）・о́коло（〜の近くに）のうしろは、いつも生格です。",
   spot:"前置詞を見たら、まず「その前置詞のあとは何格か」を思い出します。この仲間は全部生格です。",ex:"до це́нтра＝中心まで、без са́хара＝砂糖なしで"},
 "gen.from":{c:"gen",n:"с（〜から）のあと",pt:"から",jok:/^から$/,role:"「〜から」です",
   why:"с には2つの意味があります。「〜から（離れて）」なら生格、「〜と一緒に」なら造格です。",spot:"с のあとは、意味が「から」か「と一緒に」かで格を決めます。",ex:"с рабо́ты＝仕事から"},
 "gen.wish":{c:"gen",n:"あいさつの「〜を（願います）」",pt:"を（願います）",jok:/.*/,role:"「〜を（お祈りします）」という願いです",
   why:"Уда́чи!（幸運を！）や Хоро́шего о́тдыха!（よい休暇を！）は、Жела́ю（〜を願う）が省かれた言い方です。жела́ть（願う）は願う物を生格でとる動詞なので、生格になります。",
   spot:"人に「〜を！」と願うあいさつは生格。決まり文句として丸ごと覚えるのが早いです。",ex:"Уда́чи!＝幸運を！　Споко́йной но́чи!＝おやすみなさい"},
 "gen.part":{c:"gen",n:"「（少し）の量」",pt:"を（少し）",jok:/.*/,role:"「全部ではなく、少しの量」です",
   why:"水・お茶・パンのように量で数える物を「（いくらか）ください」と言うとき、生格にすると「その一部・少し」の意味になります。",
   spot:"да́йте（ください）・нале́йте（注いで）・купи́（買って）のあとの飲み物・食べ物で「少し」の意味なら生格。",ex:"Да́йте воды́.＝水をください。"},
 "gen.verb":{c:"gen",n:"生格をとる動詞（боя́ться など）",pt:"が・を",jok:/.*/,role:"生格をとる動詞（боя́ться など）の相手です",
   why:"боя́ться（〜をこわがる）・жела́ть（〜を願う）・достига́ть（〜に達する）は、相手を生格でとる動詞です。日本語の「〜が・〜を」に引っぱられないように、動詞とセットで覚えます。",
   spot:"боя́ться の相手は生格。",ex:"Я бою́сь соба́к.＝犬がこわい。"},
 "gen.comp":{c:"gen",n:"比べる「〜より」",pt:"より",jok:/^より$/,role:"比べる相手「〜より」です",
   why:"ста́рше（年上だ）・лу́чше（よりよい）のような比べる形のすぐあとに名詞を置くと「〜より」の意味になり、生格で言います。",
   spot:"比べる形（-ее・ста́рше・лу́чше など）のすぐあとは生格。",ex:"ста́рше бра́та＝兄より年上"},
 "dat.idiom":{c:"dat",n:"к＋与格の決まり文句",pt:"",jok:/.*/,role:"決まり文句の一部です",why:"к сча́стью（幸いなことに）・к сожале́нию（残念ながら）・к моему́ удивле́нию（驚いたことに）は、к＋与格でできた決まり文句です。「〜のところへ」の意味はなく、丸ごと覚えます。",spot:"文の頭の к сча́стью・к сожале́нию は決まり文句。",ex:"К сожале́нию, я не могу́.＝残念ながら、できません。"},
 "dat.to":{c:"dat",n:"「だれに」（相手）",pt:"に",jok:/^(に|には|を)$/,role:"「だれに」（電話する・あげる・言う相手）です",
   why:"「だれに電話する・あげる・言う・見せる・手伝う」の「だれに」は与格です。日本語の「〜に」とほぼ同じ感覚です。",
   spot:"звони́ть（電話する）・дать（あげる）・сказа́ть（言う）・помога́ть（手伝う）の相手なら与格。",ex:"Я звоню́ ма́ме.＝母に電話します。"},
 "dat.feel":{c:"dat",n:"「〜には・〜にとって」",pt:"には",jok:/^(には|に|は)$/,role:"「そう感じる人・必要な人・向けられた人」です",
   why:"нра́вится（気に入る）・ну́жно／на́до（必要だ）・хо́лодно（寒い）・〜лет（〜歳）の文では、そう感じる人・必要な人を与格で言います。「私は寒い」ではなく「私には寒い」と考えます。",
   spot:"Мне хо́лодно.（私は寒い）のように、主語のない文の「〜は」は与格になることが多いです。",ex:"Мне хо́лодно.＝私は寒い。"},
 "dat.k":{c:"dat",n:"к（〜のところへ）のあと",pt:"のところへ",jok:/.*/,role:"「〜のところへ」（向かう相手・場所）です",
   why:"к は「〜のほうへ・〜のところへ」という前置詞で、うしろはいつも与格です。とくに人のところへ行くとき（к врачу́＝医者のところへ）によく使います。",
   spot:"к・ко のあとは与格。人のところへ行くときは в ではなく к です。",ex:"Я иду́ к врачу́.＝医者に行きます。"},
 "dat.po":{c:"dat",n:"по（〜にそって・〜で）のあと",pt:"で",jok:/.*/,role:"前置詞 по のうしろにあります",
   why:"по は「〜にそって（道・階段を）」「〜で（電話・テレビ・予報で）」「〜の科目で」を表す前置詞で、うしろはいつも与格です。",
   spot:"по のあとは与格（по телефо́ну＝電話で、по у́лице＝通りを）。",ex:"Иди́те по тротуа́ру.＝歩道を歩いて。"},
 "acc.obj":{c:"acc",n:"「〜を」（動詞の相手）",pt:"を",jok:/^(を|が|は)$/,role:"動詞が直接はたらきかける「〜を」です",
   why:"動詞が直接はたらきかける相手（読む本・買う物・待つ人）は対格です。日本語の「〜を」に当たります。",
   spot:"動詞のうしろで、前置詞がなく「〜を」と訳せれば対格。",ex:"Я чита́ю кни́гу.＝本を読みます。"},
 "acc.dest":{c:"acc",n:"в・на の「〜へ」（行き先）",pt:"へ",jok:/^(へ|に)$/,role:"「どこへ？」（行き先）です",
   why:"в・на は「どこへ」と「どこで」の両方に使います。行く・来る・置くのように動きがあって「どこへ？」に答えるときは対格です（「どこで？」なら前置格）。",
   spot:"動詞が идти́／е́хать（行く）・положи́ть（置く）など動きなら、в・на のあとは対格。",ex:"Я иду́ в шко́лу.＝学校へ行きます。"},
 "acc.day":{c:"acc",n:"в＋曜日（〜曜日に）",pt:"に",jok:/^(に|は)$/,role:"「いつ？」（何曜日に）です",
   why:"「〜曜日に」は в＋対格で言います（в суббо́ту＝土曜日に）。同じ「いつ」でも、月は в＋前置格（в ма́е）、季節は造格（ле́том）と、言葉の種類で形が変わります。",
   spot:"в のあとが曜日なら対格。",ex:"в пя́тницу＝金曜日に"},
 "acc.za":{c:"acc",n:"за（〜のお礼に・〜の代わりに）",pt:"を",jok:/.*/,role:"前置詞 за で「〜のお礼に・〜の代わりに」を表しています",
   why:"Спаси́бо за 〜（〜をありがとう）、плати́ть за 〜（〜の代金を払う）の за のあとは対格です（場所の「〜のうしろに」なら造格）。",
   spot:"Спаси́бо за のあとは対格。",ex:"Спаси́бо за по́мощь.＝手伝ってくれてありがとう。"},
 "acc.about":{c:"acc",n:"про（〜について）",pt:"について",jok:/.*/,role:"前置詞 про のうしろにあります",why:"про（〜について）のうしろは対格です。同じ意味の о は前置格をとります。",spot:"про のあとは対格。",ex:"фильм про войну́"},
 "acc.cherez":{c:"acc",n:"че́рез（〜を通って・〜後に）",pt:"",jok:/.*/,role:"前置詞 че́рез のうしろにあります",why:"че́рез（〜を通って・〜後に）のうしろは対格です。",spot:"че́рез のあとは対格。",ex:"че́рез час＝1時間後に"},
 "ins.time":{c:"ins",n:"時（いつ）：季節・時間帯",pt:"に",jok:/^に$/,role:"「いつ？」を表しています",
   why:"季節（春・夏・秋・冬）と一日の時間帯（朝・昼・夕方・夜）は、前置詞をつけずに造格の形にすると「〜に」（いつ）の意味になります。「一緒に」や「道具で」の意味はありません。",
   spot:"文が「いつ？」に答えていて、季節か時間帯の言葉なら造格。前置詞はつけません（в ле́то とは言いません）。曜日（в пя́тницу）や月（в ма́е）はこの形になりません。",
   tip:"理屈より、この8語を「1つの単語」として覚えるのが近道です：весно́й（春に）・ле́том（夏に）・о́сенью（秋に）・зимо́й（冬に）／у́тром（朝に）・днём（昼に）・ве́чером（夕方に）・но́чью（夜に）。辞書でも「時を表す言葉」として載っています。",
   ex:"ле́том＝夏に、у́тром＝朝に"},
 "ins.with":{c:"ins",n:"с（〜と一緒に・〜入り）のあと",pt:"と一緒に",jok:/^(と|の|入り|と一緒に)$/,role:"「〜と一緒に・〜入りの」です",
   why:"с には2つの意味があります。「〜と一緒に・〜入りの」なら造格、「〜から」なら生格です。",
   spot:"с のあとで「〜と（一緒に）」と訳せれば造格。",ex:"чай с молоко́м＝ミルク入りの紅茶"},
 "ins.tool":{c:"ins",n:"「〜で」（道具・手段）",pt:"で",jok:/^で$/,role:"「何で？」（道具・手段）です",
   why:"「ペンで書く」「スプーンで食べる」のように、使う道具・手段は前置詞なしの造格で言います。",
   spot:"前置詞がなく「〜を使って」と言いかえられれば造格。",ex:"пишу́ ру́чкой＝ペンで書く"},
 "ins.as":{c:"ins",n:"「〜として・〜になる」",pt:"として",jok:/^(として|に|で|は)$/,role:"「〜として・〜に（なる）」の職業・状態です",
   why:"рабо́тать（〜として働く）・стать（〜になる）・быть（〜だった・〜になるだろう）のあとの職業・状態は造格で言います。",
   spot:"работать・стать・был／бу́дет のあとの「何として・何に」は造格。",ex:"Он рабо́тает врачо́м.＝彼は医師として働いています。"},
 "ins.verb":{c:"ins",n:"造格をとる動詞（занима́ться など）",pt:"を",jok:/.*/,role:"造格をとる動詞（занима́ться・интересова́ться など）の相手です",
   why:"занима́ться（〜をする）・интересова́ться（〜に興味がある）・по́льзоваться（〜を使う）は、相手を造格でとる動詞です。日本語では「〜を・〜に」ですが、動詞とセットで覚えます。",
   spot:"-ся のつくこれらの動詞のあとは造格。",ex:"Я занима́юсь спо́ртом.＝スポーツをしています。"},
 "ins.place":{c:"ins",n:"за・под・над・пе́ред・ме́жду（場所）",pt:"",jok:/.*/,role:"位置を表す前置詞のうしろにあります",
   why:"за（〜のうしろに）・под（〜の下に）・над（〜の上の方に）・пе́ред（〜の前に）・ме́жду（〜の間に）で「どこに」を言うときは造格です。",
   spot:"この5つの前置詞で「どこに？」なら造格。",ex:"под столо́м＝机の下に"},
 "pre.place":{c:"pre",n:"в・на の「〜で・〜に」（場所）",pt:"で",jok:/^(で|に|には|の|は)$/,role:"「どこで？・どこにある？」の場所です",
   why:"в・на のあとで「どこで？・どこにある？」を言うときは前置格です。同じ в・на でも、行く・置くなどの「どこへ（行き先）」なら対格になります。",
   spot:"動詞が жить（住む）・быть（いる）・рабо́тать（働く）など、動かないなら前置格。",ex:"Я живу́ в Бишке́ке.＝ビシュケクに住んでいます。"},
 "pre.about":{c:"pre",n:"о（〜について）のあと",pt:"について",jok:/.*/,role:"「〜について」です",
   why:"о・об（〜について）のうしろは、いつも前置格です。",spot:"о・об のあとは前置格。",ex:"говори́ть о рабо́те＝仕事について話す"},
 "pre.when":{c:"pre",n:"в＋月・年（〜月に・〜年に）",pt:"に",jok:/^(に|は)$/,role:"「いつ？」（何月に・何年に）です",
   why:"「〜月に」「〜年に」は в＋前置格で言います（в ма́е＝5月に、в про́шлом году́＝去年）。曜日は в＋対格、季節は造格なので、時の言葉は種類ごとに覚えます。",
   spot:"в のあとが月の名前や год（年）なら前置格。",ex:"в ма́е＝5月に"},
 "pre.trans":{c:"pre",n:"на＋乗り物（〜で行く）",pt:"で",jok:/.*/,role:"移動の手段（何に乗って）です",
   why:"「バスで・自転車で行く」は на＋前置格で言います（乗り物の「上に乗って」と考えます）。道具の「〜で」（造格）とは別の言い方です。",
   spot:"на のあとが乗り物で「〜で行く」なら前置格。",ex:"на авто́бусе＝バスで"},
 "pre.instr":{c:"pre",n:"игра́ть на＋楽器",pt:"を（弾く）",jok:/.*/,role:"弾く楽器です",
   why:"楽器を弾くは игра́ть на＋前置格（на гита́ре＝ギターを）。スポーツをする игра́ть в＋対格（в футбо́л）と区別します。",
   spot:"игра́ть на のあとの楽器は前置格。",ex:"игра́ть на гита́ре＝ギターを弾く"},
 "pre.lang":{c:"pre",n:"на＋言語（〜語で）",pt:"で",jok:/.*/,role:"「何語で？」です",why:"「〜語で（読む・話す）」は на＋前置格で言います（на ру́сском＝ロシア語で）。",spot:"на のあとが言語なら前置格。",ex:"на ру́сском＝ロシア語で"},
 "pre.unit":{c:"pre",n:"в＋お金の単位（〜で数えると）",pt:"で",jok:/.*/,role:"「どの単位で数えると？」です",why:"「円で・ドルで（いくら）」は в＋前置格の複数で言います（в е́нах）。",spot:"в のあとがお金の単位なら前置格の複数。",ex:"Ско́лько э́то в е́нах?＝円でいくら？"}
};
/* 格ごとの「おもな使い方」の一覧（この順に出す） */
var P123_LIST={nom:["nom.subj","nom.pred","nom.est","nom.one"],gen:["gen.poss","gen.neg","gen.num24","gen.num5","gen.prep","gen.wish"],dat:["dat.to","dat.feel","dat.k","dat.po"],
  acc:["acc.obj","acc.dest","acc.day","acc.za"],ins:["ins.tool","ins.with","ins.as","ins.time","ins.verb","ins.place"],pre:["pre.place","pre.about","pre.when","pre.trans","pre.instr"]};

/* ほかの選択肢がちがう理由：使い方 × 選んだ格 ごとの、とくに分かりにくい組み合わせ。{m}＝言葉の意味 */
var P123_PAIR={
 "ins.time":{gen:"「{m}の」という意味になり、「いつ？」には答えられません。",
   dat:"日本語ではどちらも「{m}に」と言えますが、与格の「に」は「だれに（電話する・あげる相手）」の「に」です。{m}は相手ではないので与格にはなりません。",
   nom:"辞書の形のままだと「{m}が・{m}は」（主語）になり、「いつ」の意味が出ません。",acc:"「{m}を」の形になり、「いつ」の意味が出ません。",
   pre:"季節・時間帯は前置詞をつけないので、前置格は使いません。"},
 "ins.with":{gen:"с＋生格は「〜から」（с рабо́ты＝仕事から）の意味になります。ここは「〜と一緒に・〜入りの」なので造格です。"},
 "ins.as":{nom:"「〜として働く・〜になる」の職業や「〜くなる」の状態は、主語ではないので主格にせず、造格にする決まりです。"},
 "ins.verb":{acc:"日本語では「〜を」なので対格にしがちですが、この動詞は相手を造格でとる決まりです。"},
 "acc.dest":{pre:"в／на＋前置格は「〜で（そこにいる）」の意味です。この文は行く・置くなどの動きがあり「どこへ？」なので、行き先の対格にします。"},
 "pre.place":{acc:"в／на＋対格は「〜へ（行き先）」の意味です。この文は「どこで？・どこにある？」なので前置格にします。"},
 "pre.when":{acc:"в＋対格で「いつ」を言うのは曜日や時刻など（в пя́тницу、в два часа́）です。月・年は前置格です。"},
 "acc.day":{pre:"в＋前置格の「いつ」は月・年（в ма́е）です。曜日は対格です。"},
 "acc.obj":{nom:"この文の主語は別にいて、{m}は「〜を」に当たるので対格です。",gen:"この文は「ない」でも「〜の」でもなく「{m}を」なので対格です。"},
 "nom.subj":{acc:"この文の{m}は「〜を」ではなく、文の主語（〜が・〜は）です。"},
 "gen.neg":{nom:"日本語の「〜が（ない）」の「が」につられて主格にしがちですが、нет の文では、ない物は生格です。",acc:"нет の文では、ない物は生格です。"},
 "dat.to":{acc:"日本語では「〜を」でも（母を手伝う）、ロシア語では相手を「〜に」と考えて与格にする動詞です。"},
 "nom.est":{acc:"есть（ある）の文では、ある物は主語なので主格です。「〜を持っている」と訳しても対格にはなりません。",gen:"生格になるのは「ない」（нет）のときです。есть（ある）なら主格です。"}
};
/* 前置詞のあとに来る格 */
var P123_PREP={"в":["acc","pre"],"во":["acc","pre"],"на":["acc","pre"],"о":["pre"],"об":["pre"],"обо":["pre"],"при":["pre"],"у":["gen"],"из":["gen"],"от":["gen"],"до":["gen"],"без":["gen"],"для":["gen"],"после":["gen"],"около":["gen"],"кроме":["gen"],"среди":["gen"],"вокруг":["gen"],"напротив":["gen"],"мимо":["gen"],
  "к":["dat"],"ко":["dat"],"по":["dat"],"через":["acc"],"про":["acc"],"с":["ins","gen"],"со":["ins","gen"],"за":["ins","acc"],"под":["ins","acc"],"над":["ins"],"перед":["ins"],"между":["ins"]};
var GENP=/^(у|из|от|до|без|для|после|около|кроме|среди|вокруг|напротив|мимо|из-за)$/;
var TIMEW=/^(утром|днем|вечером|ночью|весной|летом|осенью|зимой)$/;
var DAYS=/^(понедельник|вторник|среду|четверг|пятницу|субботу|воскресенье)$/;
var MONTHS=/^(январе|феврале|марте|апреле|мае|июне|июле|августе|сентябре|октябре|ноябре|декабре|году)$/;
var TRANS=/^(автобусе|машине|велосипеде|поезде|метро|такси|самолете|трамвае|троллейбусе|маршрутке|лошади|коне|мотоцикле|электричке)$/;
var INSTR=/^(гитаре|пианино|скрипке|комузе|барабане|флейте|балалайке|домбре)$/;
var LANG=/^(русском|японском|английском|кыргызском|киргизском|казахском|немецком|французском|китайском)$/;
var UNIT=/^(иенах|йенах|долларах|рублях|сомах|евро|тенге)$/;
var MOVE=/^(ид[уеёия]|иди|идт|ход|шел|шла|шли|пош|пойд|еду|едем|едет|едете|едут|ехал|ехать|езж|езд|поех|поед|приех|прид|пришел|пришл|вернул|возвращ|лечу|летим|летит|летать|полет|бег|кла|полож|постав|сес|сяд|спеш|опазд|опозд|увез|отвез|везу|везти|отправ|поступ|пригла|переех|уех|ушл|ушел|кладу|клади|положи)/;
var FEEL=/^(нравится|нравятся|нравилось|понравился|понравилась|понравилось|нужно|нужен|нужна|нужны|надо|нельзя|можно|холодно|тепло|жарко|скучно|интересно|весело|грустно|плохо|хорошо|удобно|трудно|легко|лет|года|год|кажется|хочется|жаль|скидка|пора)$/;
var ADJ=/(ый|ий|ой|ая|яя|ое|ее|ую|юю|ого|его|ому|ему|ым|им|ом|ем|ых|их|ые|ие|ыми|ими)$|^(мой|моя|мое|мою|моей|моем|моему|моим|твой|твоя|твое|твою|наш|наша|наше|нашу|нашем|ваш|ваша|ваше|вашу|этот|эта|эту|этой|этом|этим|тот|та|ту|той|том|весь|вся|все|всю)$/;
var SUBJ=/^(я|ты|он|она|оно|мы|вы|они)$/;
function cases(lab){var o=[];String(lab||"").split(/[・（(]/).forEach(function(l){Object.keys(CK).forEach(function(k){if(l.indexOf(k)>=0&&o.indexOf(CK[k])<0)o.push(CK[k]);});});return o;}
function info(t){try{return window.trkiInfo?trkiInfo(t):null;}catch(_){return null;}}
function isVerb(t){var I=info(t);return !!(I&&I.pos==="verb");}

/* ---------- 2) 使い方を決める ----------
   o={bef:[空欄の前の語], aft:[うしろの語], a:答え（小文字）, cs:[答えの格の候補], s:文, noun:名詞か}
   返す：{u:使い方, p:前置詞, same:主格と同じ形の対格, loc:-у の場所の形} */
function p123Use(o){
  var bef=o.bef,aft=o.aft,a=o.a,cs=o.cs,has=function(c){return cs.indexOf(c)>=0;},R=function(u,x){x=x||{};x.u=u;return x;};
  var pi=bef.length-1;while(pi>=0&&ADJ.test(bef[pi])&&!P123_PREP[bef[pi]])pi--;
  var p=pi>=0?bef[pi]:"",q=bef[bef.length-1]||"",all=bef.concat(aft);
  if(TIMEW.test(a)&&!P123_PREP[q])return R("ins.time");
  if(P123_PREP[p]){
    if(/^(в|во|на)$/.test(p)){
      if(has("acc")&&DAYS.test(a))return R("acc.day",{p:p});
      if((has("pre")||has("dat"))&&MONTHS.test(a))return R("pre.when",{p:p});
      if(p==="на"&&has("pre")&&TRANS.test(a))return R("pre.trans",{p:p});
      if(p==="на"&&has("pre")&&INSTR.test(a))return R("pre.instr",{p:p});
      if(p==="на"&&has("pre")&&LANG.test(a))return R("pre.lang",{p:p});
      if(has("pre")&&UNIT.test(a))return R("pre.unit",{p:p});
      var mv=all.some(function(t){return !TIMEW.test(t)&&MOVE.test(t);});
      if(has("acc")&&(mv||!has("pre")&&!has("dat")))return R("acc.dest",{p:p});
      if(has("pre"))return R("pre.place",{p:p,loc:/[ую]$/.test(a)?1:0});
      /* в шкафу́・в ряду́：場所を表す特別な形（-у）。与格と同じつづりなので、表では与格と出ることがある */
      if(has("dat")&&/[уюу]$/.test(a))return R("pre.place",{p:p,loc:1});
      if(has("nom")&&mv)return R("acc.dest",{p:p,same:1});}
    if(/^(о|об|обо)$/.test(p)&&has("pre"))return R("pre.about",{p:p});
    if(p==="про"&&has("acc"))return R("acc.about",{p:p});
    if(/^(с|со)$/.test(p)){if(has("ins"))return R("ins.with",{p:p});if(has("gen"))return R("gen.from",{p:p});}
    if(/^(к|ко)$/.test(p)&&has("dat"))return R(/^(счастью|сожалению|удивлению|радости)$/.test(a)?"dat.idiom":"dat.k",{p:p});
    if(p==="по"&&has("dat"))return R("dat.po",{p:p});
    if(/^(за|под|над|перед|между)$/.test(p)&&has("ins"))return R("ins.place",{p:p});
    if(p==="за"&&has("acc"))return R("acc.za",{p:p});
    if(p==="через"&&has("acc"))return R("acc.cherez",{p:p});
    if(GENP.test(p)&&has("gen"))return R("gen.prep",{p:p});
    if(/^(при)$/.test(p)&&has("pre"))return R("pre.place",{p:p});}
  if(/^(один|одна|одно)$/.test(q)&&has("nom"))return R("nom.one");
  if(/^(два|две|три|четыре|оба|обе|полтора)$/.test(q)&&has("gen"))return R("gen.num24");
  if(/^\d+$/.test(q)){var d2=+q%100,d1=+q%10;if(d2<11||d2>14){if(d1===1&&has("nom"))return R("nom.one");if(d1>=2&&d1<=4&&has("gen"))return R("gen.num24");}if(has("gen"))return R("gen.num5");}
  if(has("gen")&&/^(килограмм|килограмма|кило|грамм|граммов|литр|литра|стакан|стакана|бутылка|бутылку|бутылки|чашка|чашку|чашки|кусок|кусочек|пачка|пачку|банка|банку|тарелка|тарелку|ложка|ложку|пакет|коробка|коробку)$/.test(q))return R("gen.qty");
  if(/^(пять|шесть|семь|восемь|девять|десять|одиннадцать|двенадцать|пятнадцать|двадцать|тридцать|сорок|пятьдесят|сто|двести|триста|тысяча|сколько|много|мало|несколько|немного)$/.test(q)&&has("gen"))return R("gen.num5");
  if(has("gen")&&bef.some(function(t){return /^(сколько|много|мало|несколько|немного)$/.test(t);})&&!(info(q)&&info(q).pos==="noun"))return R("gen.num5");
  if(has("gen")&&(bef.indexOf("нет")>=0||bef.indexOf("ни")>=0||/не (было|будет)/.test(bef.join(" "))))return R("gen.neg");
  if(has("gen")&&bef.some(function(t){return /^(бо[июя]|боял|испуга|жела|достиг)/.test(t);}))return R("gen.verb");
  if(has("gen")&&/^(старше|младше|моложе|лучше|хуже|больше|меньше|выше|ниже|дороже|дешевле|[а-я]+ее)$/.test(q))return R("gen.comp");
  if(has("gen")&&/!\s*$/.test(o.s)&&bef.filter(function(t){return !ADJ.test(t);}).length===0&&!aft.some(isVerb))return R("gen.wish");
  if(has("gen")&&bef.some(function(t){return /^(дайте|дай|налейте|налей|купи|купите|принесите|выпей|выпейте|хочу)$/.test(t);})&&!has("acc"))return R("gen.part");
  if(has("ins")){
    if(all.some(function(t){return /^(занима|интересу|увлека|пользу|горд|любу)/.test(t);}))return R("ins.verb");
    if(all.some(function(t){return /^(стал|стала|стали|стать|стану|станет|станешь|работа|был|была|были|будет|буду|быть|являет|считает)/.test(t);}))return R("ins.as");
    return R("ins.tool");}
  if(has("dat")){
    if(!bef.length||all.some(function(t){return FEEL.test(t);}))return R("dat.feel");
    return R("dat.to");}
  var lub=all.some(function(t){return /^люб(лю|ишь|ит|им|ите|ят|ить)$/.test(t);})?1:0;
  if(has("acc")&&!has("nom"))return R("acc.obj",{lub:lub});
  if(has("nom")){
    if(bef.indexOf("есть")>=0||aft.indexOf("есть")>=0&&!bef.length)return R("nom.est");
    var vb=bef.filter(function(t){return !SUBJ.test(t)&&!TIMEW.test(t);}).some(isVerb),sb=bef.some(function(t){return SUBJ.test(t);});
    var imp=bef.some(function(t){return isVerb(t)&&/(и|ите|йте|ь|ьте|й)$/.test(t);});
    if(vb&&(sb||imp)&&(has("acc")||o.noun))return R("acc.obj",{same:1,lub:lub});
    if(q==="это"||/—/.test(o.s)&&bef.length>0||bef.length&&bef.every(function(t){return SUBJ.test(t)||ADJ.test(t)||/^(очень|слишком|такой|такая)$/.test(t);})&&!aft.some(isVerb)&&bef.some(function(t){return SUBJ.test(t);}))return R("nom.pred");
    return R("nom.subj");}
  if(has("gen")&&q&&!P123_PREP[q]){var I=info(q);if(I&&I.pos==="noun")return R("gen.poss");}
  return null;
}
window.p123Use=p123Use;

/* 日本語の訳の中で、その言葉についている助詞（「夏は」の「は」） */
function jpPart(ja,m){if(!ja||!m)return null;var k=ja.indexOf(m);if(k<0)return null;var r=/^(について|のところへ|として|と一緒に|には|から|まで|より|へ|に|を|が|は|の|で|と|も)/.exec(ja.slice(k+m.length));return r?r[1]:"";}
function mean1(w,ja){var L=String(w&&w.meaning||"").split(/[、,;；／・(（)）]/).map(function(x){return x.trim();}).filter(Boolean);
  if(ja)for(var i=0;i<L.length;i++)if(ja.indexOf(L[i])>=0)return L[i];return L[0]||"";}
/* 訳と格がずれるところの一言 */
function jpNote(U,m,pt){
  if(!pt||!m||U.jok.test(pt))return "";
  if(pt==="は")return "訳では「"+m+"は」ですが、日本語の「は」は話題を示しているだけで、ロシア語の格とは関係ありません。ロシア語では「"+m+(U.pt||"")+"」（"+U.n+"）と考えて"+CN[U.c]+"を選びます。";
  return "訳では「"+m+pt+"」ですが、ロシア語では「"+m+(U.pt||"")+"」（"+U.n+"）と考えて"+CN[U.c]+"を選びます。日本語の助詞と格が1対1で対応しないところです。";
}
/* ほかの選択肢がちがう理由（1つ分） */
function wrongWhy(U,uo,opt,ocs,m,sameNum,pl,gx){
  /* 対格が主格と同じつづりの語（物の男性名詞・中性・物の複数、それにつく形容詞）は、主格の形も対格になれる */
  if(U.c==="acc"&&ocs.indexOf("nom")>=0&&ocs.indexOf("acc")<0&&(uo.same||gx&&/(男性|中性|複数)/.test(gx.o||"")))ocs=ocs.concat(["acc"]);
  if(uo.u==="gen.num24"&&ocs.indexOf("gen")>=0&&sameNum===false&&!pl)return "<b>"+E(opt)+"</b> は複数の生格です。複数の生格を使うのは5以上の数や мно́го のあとです。2・3・4 のあとは単数の生格にします（два часа́・три бра́та）。";
  if(ocs.indexOf(U.c)>=0){/* 格は合っている：数・性がちがう */
    if(sameNum===false)return "<b>"+E(opt)+"</b> も"+CN[U.c]+"になれる形ですが、"+(pl?"1つ（単数）":"2つ以上（複数）")+"の形です。この文は"+(pl?"2つ以上":"1つ")+"なので合いません。";
    if(gx){var g1=/(男性・中性|男性|女性|中性|複数)/.exec(gx.a||""),g2=/(男性・中性|男性|女性|中性|複数)/.exec(gx.o||"");var GN=function(g){return g==="複数"?"2つ以上（複数）":g;};
      if(g2&&(!g1||g1[1].indexOf(g2[1])<0&&g2[1].indexOf(g1[1])<0))return "<b>"+E(opt)+"</b> は"+GN(g2[1])+"の形です。"+(gx.pred?"主語"+(gx.head?" <b>"+E(gx.head)+"</b>":"")+"に合わせると":(gx.head?"うしろの名詞 <b>"+E(gx.head)+"</b> に合わせると":"この文では"))+"、ここは"+(g1?GN(g1[1]):g2[1]==="複数"&&!pl?"1つ（単数）":"別")+"の形になるので合いません。";}
    return "";}
  var oth=ocs.filter(function(c){return c!==U.c;}),c2=oth[0];
  /* 同じつづりで格が2つある形（шко́ле＝与格・前置格）は、その前置詞のあとに来られる方で説明する */
  if(uo.p&&P123_PREP[uo.p]){var ok2=oth.filter(function(c){return P123_PREP[uo.p].indexOf(c)>=0;});if(ok2.length)c2=ok2[0];}
  else{var pf=oth.filter(function(c){return P123_PAIR[uo.u]&&P123_PAIR[uo.u][c];});if(pf.length)c2=pf[0];}
  if(!c2){if(ocs.indexOf(U.c)>=0&&sameNum===false)return "<b>"+E(opt)+"</b> は同じ"+CN[U.c]+"ですが、"+(pl?"1つ（単数）":"2つ以上（複数）")+"の形です。この文は"+(pl?"2つ以上":"1つ")+"なので合いません。";return "";}
  var t="<b>"+E(opt)+"</b> は"+CN[c2]+"。"+CS[c2]+"。";
  var pr=P123_PAIR[uo.u]&&P123_PAIR[uo.u][c2];
  if(pr)return t+pr.replace(/\{m\}/g,E(m||"この言葉"));
  if(c2==="pre"&&!uo.p)return t+"でも、この空欄の前には前置詞がありません。";
  if(uo.p&&P123_PREP[uo.p]&&P123_PREP[uo.p].indexOf(c2)<0)return t+"でも、前置詞 "+E(uo.p)+" のあとに"+CN[c2]+"は来ません（"+E(uo.p)+" のあとは "+P123_PREP[uo.p].map(function(c){return CN[c];}).join("か")+"）。";
  return t+(m?"この文の「"+E(m)+"」は":"この文では、空欄の言葉は")+U.role+"ので、"+CN[c2]+"にはなりません。";
}
/* この格のおもな使い方の一覧（この問題の使い方に印） */
function listHtml(U,uid){
  var L=P123_LIST[U.c]||[];if(L.indexOf(uid)<0)L=L.concat([uid]);
  return '<div class="p123-list"><b>'+CN[U.c]+'のおもな使い方</b><ul>'+L.map(function(id){var x=P123_U[id];return '<li class="'+(id===uid?"on":"")+'">'+(id===uid?'<i>この問題</i>':'')+'<span>'+E(x.n)+'</span><small>'+E(x.ex)+'</small></li>';}).join("")+'</ul></div>';
}
function extraNote(uo){
  var n=[];
  if(uo.same)n.push("物を表す男性名詞・中性名詞と、物の複数は、対格（〜を）が主格（辞書の形）と同じつづりです。形が変わらなくても役目は「〜を」の対格です。");
  if(uo.lub)n.push("日本語では「〜が好き」ですが、люби́ть は「〜を愛する・大切に思う」という動詞なので、好きな物・人は「〜を」の対格になります。");
  if(uo.loc)n.push("в шкафу́・в лесу́・в ряду́ のように、場所を言うときだけ -у になる男性名詞があります。与格と同じつづりですが、ここでは場所を表す前置格の仲間です。");
  return n;
}

/* ---------- 3) 答えたあとの「ひとことで」を作り直す ---------- */
var _sum=p83Sum;
p83Sum=function(x,S){
  try{var h=sumHtml(x,S);if(h)return h;}catch(e){}
  return _sum.apply(this,arguments);
};
function ctxOf(c,surf){
  var f=c.f,bef=[],aft=[];
  for(var i=0;i<f.toks.length;i++){var t=f.toks[i];
    /* 文の区切り（. ! ? ;）より前・後ろの語は、空欄の文の手がかりにしない */
    if(/[.!?;]/.test(t)){if(i<f.a)bef=[];else if(i>f.z)break;continue;}
    if(!/[А-Яа-яЁё]/.test(t))continue;var w=t.split(/\s+/).map(N).filter(Boolean);if(i<f.a||i<f.z&&i>=f.a)bef=bef.concat(w);else if(i>f.z)aft=aft.concat(w);}
  var tk=f.toks.slice();tk[f.z]="＿";for(var j=f.a;j<f.z;j++)tk[j]="";
  return {bef:bef,aft:aft,s:tk.join("")};
}
function sumHtml(x,S){
  var c=x.c,fm=c.forms,w=WMAP[x.id];if(!fm||!w||!/^(noun|adjective)$/.test(w.pos))return "";
  var surf=p71Plain(c.f.surface),lab=p83Lab(w,fm,surf,fm.key,1)||"",cs=cases(lab);if(!cs.length){var I0=info(surf);cs=I0&&I0.cs||[];}
  if(!cs.length)return "";
  var cx=ctxOf(c,surf),a=N(surf),uo=null,head=null;
  var predA=0;
  if(w.pos==="adjective"){/* 形容詞：うしろの名詞の役目で決まる */
    head=cx.aft[0]||"";var HI=info(head),hc=HI&&HI.cs||[],both=cs.filter(function(k){return hc.indexOf(k)>=0;});
    if(!HI||!/^(noun|pronoun)$/.test(HI.pos||"")){/* うしろに名詞がない：「〜は…だ」の「…」（主語の説明） */
      if(cs.indexOf("nom")>=0){head="";for(var q=0;q<cx.bef.length;q++){var Q=info(cx.bef[q]);if(Q&&(Q.pos==="noun"||SUBJ.test(cx.bef[q]))){head=cx.bef[q];break;}}predA=1;uo={u:"nom.pred"};}
      else if(cs.indexOf("ins")>=0&&cx.bef.some(function(t){return /^(стал|стала|стали|стать|станет|был|была|были|будет)/.test(t);})){head="";for(var q2=0;q2<cx.bef.length;q2++){var Q2=info(cx.bef[q2]);if(Q2&&Q2.pos==="noun"){head=cx.bef[q2];break;}}predA=1;uo={u:"ins.as"};}}
    else uo=p123Use({bef:cx.bef,aft:cx.aft.slice(1),a:head,cs:both.length?both:cs,s:cx.s,noun:1});}
  else uo=p123Use({bef:cx.bef,aft:cx.aft,a:a,cs:cs,s:cx.s,noun:1});
  if(!uo||!P123_U[uo.u])return "";
  var U=P123_U[uo.u],m=mean1(w,c.ja),hw=null;if(head){try{var hr=p72Look(head);hw=hr&&hr.id&&WMAP[hr.id];}catch(_){}if(hw)m=mean1(hw,c.ja);}
  var miss1=x.t==="cloze"&&S.picked!==x.id,pl=/複数/.test(lab),h='<div class="p83-sum p123"><div class="p83-sumh">ひとことで</div>';
  if(miss1&&S.picked&&WMAP[S.picked])h+='<p>選んだ <b>'+E(WMAP[S.picked].accent||WMAP[S.picked].word)+'</b> は「'+E(WMAP[S.picked].meaning)+'」。この文に合う言葉は <b>'+E(w.accent||w.word)+'</b>（'+E(w.meaning)+'）でした。</p>';
  var gl=w.pos==="noun"&&U.pt&&!/^（/.test(U.pt)?'（'+E(m+U.pt)+'）':'';
  h+='<p>答えは <b>'+E(surf)+'</b>'+gl+'。'+(p71N(surf)!==p71N(w.word)?'辞書の形 <b>'+E(p71Plain(w.accent||w.word))+'</b> の語尾を変えた、<b>'+CN[U.c]+'</b>の形です。':'辞書の形のままで、ここでは<b>'+CN[U.c]+'</b>です。')+'</p>';
  /* なぜこの格？ */
  var why='';
  var labC=lab.split("・").filter(function(l){return l.indexOf(CN[U.c])>=0;})[0]||(CN[U.c]+"（"+lab+"と同じつづり）");
  if(w.pos==="adjective"&&predA){
    why='この形容詞は名詞の前ではなく、「〜は…だ」「〜は…になった」の「…」に来ています。そのときは主語'+(head?' <b>'+E(head)+'</b>'+(hw?'（'+E(mean1(hw))+'）':''):'')+'の男性・女性・中性、1つか複数かに形を合わせます。'+(U.c==="nom"?'格は主格（辞書の形の仲間）のままです。':'стать（〜になる）・был（〜だった）のあとでは造格にします（ста́ли жёлтыми＝黄色くなった）。')+'だから <b>'+E(labC)+'</b> の語尾です。';
    m=mean1(w,c.ja);}
  else if(w.pos==="adjective"){
    why='形容詞（名詞をくわしく言う言葉）は、うしろの名詞 <b>'+E(head)+'</b> と同じ形（男性・女性・中性、1つか複数か、格）にそろえます。'+(hw?'<b>'+E(head)+'</b>（'+E(mean1(hw))+'）は、この文では':'この名詞は、この文では')+U.n+'に当たるので'+CN[U.c]+'。だから形容詞も <b>'+E(labC)+'</b> の語尾にします。</p><p>'+E(U.why);}
  else why='この文の「'+E(m)+'」は'+E(U.role)+'。'+E(U.why);
  h+='<div class="p123-k"><b>なぜ'+CN[U.c]+'？</b><p>'+why+'</p></div>';
  h+='<div class="p123-k"><b>見分け方</b><p>'+E(U.spot)+'</p>'+(U.tip?'<p>'+E(U.tip)+'</p>':'')+extraNote(uo).map(function(t){return '<p>'+E(t)+'</p>';}).join("")+'</div>';
  var jn=w.pos==="noun"?jpNote(U,m,jpPart(c.ja,m)):"";
  if(jn)h+='<div class="p123-k"><b>日本語の訳とのずれ</b><p>'+E(jn)+'</p></div>';
  /* 選んだ形がちがう理由 */
  if(S.picked2&&p71N(S.picked2)!==fm.key){var l2=p83Lab(w,fm,S.picked2,p71N(S.picked2),1)||"",c2=cases(l2);if(!c2.length){var I2=info(S.picked2);c2=I2&&I2.cs||[];}
    var ww=wrongWhy(U,uo,S.picked2,c2,m,/複数/.test(l2)===pl?true:false,pl,w.pos==="adjective"?{a:lab,o:l2,head:head,pred:predA}:null);
    /* 形容詞：格は同じでも、男性・女性・中性・複数がちがう */
    if(!ww&&w.pos==="adjective"){var g1=/(男性・中性|男性|女性|中性|複数)/.exec(lab),g2=/(男性・中性|男性|女性|中性|複数)/.exec(l2);
      if(g2&&(!g1||g1[1].indexOf(g2[1])<0&&g2[1].indexOf(g1[1])<0)){var GN=function(g){return g==="複数"?"2つ以上（複数）":g;};
        ww="<b>"+E(S.picked2)+"</b> は"+GN(g2[1])+"の形です。"+(predA?"主語"+(head?" <b>"+E(head)+"</b>":"")+"に合わせると、ここは"+(g1?GN(g1[1]):"別")+"の形になるので合いません。":"うしろの名詞 <b>"+E(head)+"</b>"+(hw?"（"+E(mean1(hw))+"）":"")+" は"+(g1?GN(g1[1])+"の名詞":"別の形")+"なので合いません。");}}
    /* в шкафу́ のような場所の -у：-е の形は「〜について」（о шка́фе）のときの形 */
    if(!ww&&uo.loc)ww="<b>"+E(S.picked2)+"</b> も前置格ですが、о（〜について）のあとで使う形です。в・на で場所を言うときだけ、この語は特別な -у の形 <b>"+E(surf)+"</b> になります。";
    if(ww)h+='<div class="p123-k ng"><b>選んだ '+E(S.picked2)+' がちがう理由</b><p>'+ww+'</p></div>';}
  h+=listHtml(U,uo.u);
  return h+'<small>くわしい説明は下にあります。</small></div>';
}

/* ---------- 4) 下の解説「② なぜこの形？」：一般的な文を、その文の使い方に置きかえる ---------- */
var GEN_WHY=['この言葉が文の主語（〜が・〜は）なので、辞書の形（主格）です。','動詞が直接はたらきかける「〜を」に当たるので、対格になります。','「〜に」と相手を表すので、与格になります。','「〜の」や量を表すので、生格になります。','「〜で・〜として」を表すので、造格になります。'];
if(typeof p71Explain==="function"){var _ex=p71Explain;p71Explain=function(x,w){
  var h=_ex.apply(this,arguments);
  try{if(!x||!x.c||!x.c.forms||!w||w.pos!=="noun")return h;
    var c=x.c,fm=c.forms,surf=p71Plain(c.f.surface),lab=p83Lab(w,fm,surf,fm.key,1)||"",cs=cases(lab),cx=ctxOf(c,surf);
    var uo=cs.length?p123Use({bef:cx.bef,aft:cx.aft,a:N(surf),cs:cs,s:cx.s,noun:1}):null;if(!uo||!P123_U[uo.u])return h;
    var U=P123_U[uo.u],rep=E("この文の「"+mean1(w)+"」は"+U.role+"。"+U.why);
    GEN_WHY.forEach(function(g){h=h.split(g).join(rep);});
    /* 時の造格・в＋曜日などは、問題ごとの説明がなく一般的な文も出ないことがあるので、② の最初に入れる */
    if(h.indexOf(rep)<0&&/^(ins\.time|acc\.day|pre\.when|pre\.trans|pre\.instr|pre\.lang|pre\.unit|gen\.wish|gen\.part|nom\.est|nom\.pred)$/.test(uo.u))
      h=h.replace(/(<div class="p72-sh">②[^<]*<\/div>)/,'$1<p class="p71-hint">'+rep+'</p>');
  }catch(_){}
  return h;};}

/* ---------- 5) 検定対策・章の練習の「なぜこの形？」（phase86 の wFinish から呼ばれる） ---------- */
function W_PRONB(o,a){var P=["я меня мне мной","ты тебя тебе тобой","он его него ему нему им ним нем","она ее нее ей ней","мы нас нам нами","вы вас вам вами","они их них им ним ими ними"];o=N(o);a=N(a);return P.some(function(g){var L=g.split(" ");return L.indexOf(o)>=0&&L.indexOf(a)>=0;});}
window.p123Trki=function(it,r,A,html){
  try{if(!it||!A||!/^(noun|pronoun)$/.test(A.pos||"")&&!(A.cs&&A.cs.length))return html;
    var s=String(it.s),i=s.indexOf("＿");if(i<0)return html;
    var tok=function(x){return (N(x).match(/[а-я\-]+/g)||[]);},s0=s.slice(0,i),s1=s.slice(i+1);
    s0=s0.slice(Math.max(s0.lastIndexOf("."),s0.lastIndexOf("!"),s0.lastIndexOf("?"),s0.lastIndexOf(";"))+1);s1=s1.split(/[.!?;]/)[0];
    var aw=tok(String(it.a)),bef=tok(s0).concat(aw.slice(0,-1)),aft=tok(s1),a=aw[aw.length-1]||"";
    /* 選択肢が別の単語（врач／шко́ла など）の問題は、格ではなく意味で選ぶので置きかえない */
    var bA=N(String(A.base||"")),same=(it.w||[]).every(function(o){var I=info(String(o).trim().split(/\s+/).pop());return I&&N(String(I.base||""))===bA||W_PRONB(o,it.a);});
    if(!bA||!same)return html;
    var cs=r&&r.c?[r.c]:(A.cs||[]);if(!cs.length)return html;
    var uo=p123Use({bef:bef,aft:aft,a:a,cs:cs,s:s,noun:A.pos==="noun"});if(!uo||!P123_U[uo.u])return html;
    var U=P123_U[uo.u];if(r&&r.c&&U.c!==r.c)return html;
    var PJ={"я":"私","ты":"きみ","он":"彼","она":"彼女","оно":"それ","мы":"私たち","вы":"あなた","они":"彼ら","себя":"自分"};
    var m=A.pos==="noun"&&A.w?mean1(A.w):(PJ[N(String(A.base||"").split(/[／\/]/)[0])]||"");
    if(window.P123_GRAB){window.P123_GRAB={U:U,uo:uo,m:m,A:A};}
    var body=function(lab){var re=new RegExp('(<div class="p86-wr"><span>'+lab.replace(/[()（）]/g,"\\$&")+'</span><p>)([\\s\\S]*?)(</p></div>)');return re;};
    /* ② この文での役目 */
    var w2=(m?"この文の「"+E(m)+"」は"+E(U.role)+"。":"")+E(U.why)+"<br><b>見分け方：</b>"+E(U.spot)+(U.tip?"<br>"+E(U.tip):"")+extraNote(uo).map(function(t){return "<br>"+E(t);}).join("");
    html=html.replace(body("② この文での役目（だからこの形）"),function(_,a1,b1,c1){return a1+w2+c1;});
    /* 答えの意味（Ле́том＝「夏と」のような誤りを直す） */
    if(m&&U.pt&&!/^（/.test(U.pt))html=html.replace(/(<div class="p86-wr"><span>答えの意味<\/span><p><b>[^<]*<\/b>)＝「[^」]*」(「[^」]*」)*/,'$1＝「'+E(m+U.pt)+'」');
    var jn=m?jpNote(U,m,jpPart(it.j,m)):"";
    if(jn)html=html.replace(/(<div class="p86-wr"><span>答えの意味<\/span><p>[\s\S]*?)(<br>日本語訳[\s\S]*?)(<\/p><\/div>)/,function(_,a1,b1,c1){return a1+'<br>'+E(jn)+c1;});
    /* ④ ほかの選択肢がちがう理由 */
    var rows=(it.w||[]).map(function(o){
      if(/\s/.test(String(o).trim())){var f0=N(String(o).trim().split(/\s+/)[0]);if(uo.u==="ins.time"&&P123_PREP[f0])return "<b>"+E(o)+"</b> は前置詞 "+E(f0)+" をつけた形。季節・時間帯は前置詞をつけずに造格だけで「〜に」を表します（"+E(o)+" とは言いません）。";return "";}
      var I=info(o);if(!I||!I.cs||!I.cs.length)return "";
      return wrongWhy(U,uo,o,I.cs,m,!!I.pl===!!A.pl,!!A.pl,{a:A.lab||"",o:I.lab||""});});
    if(rows.length&&rows.every(Boolean))html=html.replace(body("④ ほかの選択肢がちがう理由"),function(_,a1,b1,c1){return a1+rows.join("<br>")+c1;});
    /* この格のおもな使い方 */
    html=html.replace(/(<div class="p86-wr p86-chl">)/,'<div class="p86-wr"><span>'+CN[U.c]+'のおもな使い方</span>'+listHtml(U,uo.u).replace(/<b>[^<]*<\/b>/,"")+'</div>$1');
    if(html.indexOf(CN[U.c]+'のおもな使い方</span>')<0)html=html.replace(/<\/div>$/,'<div class="p86-wr"><span>'+CN[U.c]+'のおもな使い方</span>'+listHtml(U,uo.u).replace(/<b>[^<]*<\/b>/,"")+'</div></div>');
  }catch(e){}
  return html;
};

/* 章専用の問題・検定の問題（it 形式）から、格の「ひとことで」を作る（phase124 から使う） */
window.p123CaseBox=function(it,picked,point){
  try{window.P123_GRAB={};trkiWhy({s:it.s,a:it.a,w:it.w,j:it.j||"",noMeaning:true});var G=window.P123_GRAB;window.P123_GRAB=null;
    if(!G||!G.U)return "";var U=G.U,uo=G.uo,m=G.m,A=G.A;
    var h='<div class="p83-sum p123 p124"><div class="p83-sumh">ひとことで</div><p>答えは <b>'+E(it.a)+'</b>'+(m&&U.pt&&!/^（/.test(U.pt)?'（'+E(m+U.pt)+'）':'')+'。ここでは<b>'+CN[U.c]+'</b>です。</p>';
    if(point)h+='<div class="p123-k"><b>この問題のポイント</b><p>'+E(point)+'</p></div>';
    h+='<div class="p123-k"><b>なぜ'+CN[U.c]+'？</b><p>'+(m?'この文の「'+E(m)+'」は'+E(U.role)+'。':'')+E(U.why)+'</p></div>';
    h+='<div class="p123-k"><b>見分け方</b><p>'+E(U.spot)+'</p>'+(U.tip?'<p>'+E(U.tip)+'</p>':'')+extraNote(uo).map(function(t){return '<p>'+E(t)+'</p>';}).join("")+'</div>';
    var jn=m?jpNote(U,m,jpPart(it.j,m)):"";if(jn)h+='<div class="p123-k"><b>日本語の訳とのずれ</b><p>'+E(jn)+'</p></div>';
    if(picked&&N(picked)!==N(it.a)){var I=info(String(picked).trim().split(/\s+/).pop()),ww="";
      if(I&&I.cs&&I.cs.length&&!/\s/.test(String(picked).trim()))ww=wrongWhy(U,uo,picked,I.cs,m,!!I.pl===!!A.pl,!!A.pl,{a:A.lab||"",o:I.lab||""});
      if(ww)h+='<div class="p123-k ng"><b>選んだ '+E(picked)+' がちがう理由</b><p>'+ww+'</p></div>';}
    h+=listHtml(U,uo.u);
    return h+'<small>くわしい説明は下にあります。</small></div>';
  }catch(e){window.P123_GRAB=null;return "";}
};

/* ---------- 6) 文の中の言葉の訳：в го́ры（山へ）・ле́том（夏に） ---------- */
if(typeof p72CtxGloss==="function"){var _gl=p72CtxGloss;p72CtxGloss=function(ws,k){
  var g=_gl.apply(this,arguments);
  try{var x=ws[k];if(!x)return g;
    var r=null;try{r=p72Look(x.t);}catch(_){}var mean=r?String(r.mean||"").split(/[／\/、,]/)[0].replace(/（.*?）/g,"").trim():"";
    if(TIMEW.test(x.n)&&mean)return {html:E(mean.replace(/に$/,""))+'<b class="p72-pt">に</b><small>（いつ）</small>',label:"造格",note:"",ck:"ins",how:"time"};
    var pv=k>0?ws[k-1].n:"";if(k>1&&ADJ.test(pv)&&!P123_PREP[pv])pv=ws[k-2].n;
    if(/^(в|во|на)$/.test(pv)&&g&&g.ck&&g.ck!=="acc"&&g.ck!=="pre"&&r&&/主格/.test(r.form||"")){
      var all=ws.map(function(y){return y.n;}),mv=all.some(function(t){return !TIMEW.test(t)&&MOVE.test(t);});
      if(mv)return {html:E(mean)+'<b class="p72-pt">へ</b>',label:"対格"+(/複数/.test(r.form||"")?"複数":""),note:g.note||"",ck:"acc",how:pv,pl:/複数/.test(r.form||"")};}
  }catch(_){}
  return g;};}

/* ---------- 見た目 ---------- */
(function(){try{var st=document.createElement("style");st.textContent=
'.p123 .p123-k{margin:10px 0 0;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--card,#fff) 70%,transparent);border:1px solid var(--line,#ddd)}'+
'.p123 .p123-k>b{display:block;font-size:13.5px;font-weight:800;color:#2E9E5B;margin-bottom:2px}'+
'.p123 .p123-k.ng>b{color:#D9534F}'+
'.p123 .p123-k p{margin:2px 0;font-size:15px;line-height:1.75}'+
'.p123-list{margin:10px 0 6px}.p123-list>b{display:block;font-size:13.5px;font-weight:800;margin-bottom:4px}'+
'.p123-list ul{list-style:none;margin:0;padding:0}.p123-list li{display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;padding:6px 8px;border-radius:8px;font-size:14px;line-height:1.5}'+
'.p123-list li+li{border-top:1px dashed var(--line,#ddd)}.p123-list li small{color:var(--muted,#777);font-size:12.5px}'+
'.p123-list li.on{background:color-mix(in srgb,#2E9E5B 16%,transparent);border-top-color:transparent;font-weight:700}.p123-list li.on+li{border-top-color:transparent}'+
'.p123-list li i{font-style:normal;font-size:11px;font-weight:800;color:#fff;background:#2E9E5B;border-radius:6px;padding:1px 6px}'+
'.p86-wr .p123-list{margin:0}';
document.head.appendChild(st);}catch(_){}})();
})();
