// =============================================================================
// ぷにクラ ブラスト — 小学1〜6年 全教科カリキュラム＆問題バンク (js/curriculum_data.js)
// =============================================================================
window.PuniBlast = window.PuniBlast || {};

(function (App) {
  const GRADE_THEMES = {
    1: { grade: 1, name: '1ねんせい', short: '1年', icon: '🌱', color: '#34D399', bg: '#E6FBF1', block: 'grass', sub: '10づくり・ことば・せいかつ・えいご' },
    2: { grade: 2, name: '2ねんせい', short: '2年', icon: '🌷', color: '#FF7EB3', bg: '#FFE8F2', block: 'flower', sub: '九九・2けた計算・ことば・えいご' },
    3: { grade: 3, name: '3ねんせい', short: '3年', icon: '🌊', color: '#38BDF8', bg: '#E5F6FF', block: 'water', sub: 'わり算・ローマ字・こん虫・地図記号' },
    4: { grade: 4, name: '4ねんせい', short: '4年', icon: '⛰️', color: '#F59E0B', bg: '#FFF5DB', block: 'gold', sub: '面積・角度・都道府県・星と電気' },
    5: { grade: 5, name: '5ねんせい', short: '5年', icon: '🚀', color: '#8B5CF6', bg: '#F2EAFF', block: 'amethyst', sub: '小数分数・割合・四字熟語・日本の国土' },
    6: { grade: 6, name: '6ねんせい', short: '6年', icon: '👑', color: '#EC4899', bg: '#FFE4F1', block: 'diamond', sub: '比と速さ・円面積・歴史・てこ・英語' }
  };

  const SUBJECTS = {
    math:     { id: 'math',     name: 'さんすう', icon: '🔢', color: '#FF6EA9', bg: '#FFE8F2', desc: '計算・ずけい・面積' },
    japanese: { id: 'japanese', name: 'こくご',   icon: '📖', color: '#F59E0B', bg: '#FFF5DB', desc: 'ことば・漢字・ことわざ' },
    science:  { id: 'science',  name: 'りか・せいかつ', icon: '🔬', color: '#10B981', bg: '#E6FBF1', desc: 'いきもの・ふしぎ・実験' },
    social:   { id: 'social',   name: 'しゃかい', icon: '🌍', color: '#3B82F6', bg: '#E6F2FF', desc: 'ちず・都道府県・歴史' },
    english:  { id: 'english',  name: 'えいご',   icon: '🔤', color: '#8B5CF6', bg: '#F2EAFF', desc: '英単語・あいさつ・発音' }
  };

  // 全6学年・全教科の単元一覧（各学年9単元・計54単元）
  const UNITS = [
    // ================= 1ねんせい =================
    { id: 'g1_math_ten', grade: 1, subject: 'math', icon: '🔟', title: '10の まとまり', tip: 'あわせて 10 に なる ペア（1と9、2と8、3と7、4と6、5と5）を おぼえると 計算が ぐんと はやくなるよ！' },
    { id: 'g1_math_addsub', grade: 1, subject: 'math', icon: '➕', title: 'たしざん・ひきざん', tip: 'くり上がりは まず「10」をつくろう！ 8+5 なら 8に2をたして10、のこりの3で 13 だよ。' },
    { id: 'g1_math_clock', grade: 1, subject: 'math', icon: '🕒', title: 'とけい と かたち', tip: 'みじかい はりが「なんじ」、ながい はりが 12で「ちょうど」、6で「はん（30ぷん）」だよ。' },
    { id: 'g1_jp_words', grade: 1, subject: 'japanese', icon: '🌸', title: 'ことば・はんたいご', tip: '「おおきい⇔ちいさい」のように 反対のことばや、ものの 数えかた（1ぴき・1まい など）を おぼえよう！' },
    { id: 'g1_jp_kanji', grade: 1, subject: 'japanese', icon: '✏️', title: '1ねんの かんじ', tip: '山・川・木・日・月・火・水など、絵のかたちから できた 漢字が いっぱい あるよ。' },
    { id: 'g1_sci_nature', grade: 1, subject: 'science', icon: '🌻', title: 'せいかつ（いきもの・花）', tip: 'あさがお・チューリップ・だんごむし など、春・夏・秋・冬で みつかる いきものを しらべよう！' },
    { id: 'g1_soc_season', grade: 1, subject: 'social', icon: '🎏', title: 'きせつ と ぎょうじ', tip: 'お正月（冬）・ひなまつり（春）・七夕（夏）・ハロウィンやお月見（秋）など、1ねんの 行事を おぼえよう！' },
    { id: 'g1_en_basic', grade: 1, subject: 'english', icon: '🍎', title: 'えいご（いろ・どうぶつ）', tip: 'red（あか）、blue（あお）、dog（いぬ）、cat（ねこ）！🔊ボタンで 発音も きいてみよう！' },
    { id: 'g1_en_greet', grade: 1, subject: 'english', icon: '👋', title: 'えいご（あいさつ・かず）', tip: 'Hello（こんにちは）、Thank you（ありがとう）、one〜ten（1〜10）を 元気に いってみよう！' },

    // ================= 2ねんせい =================
    { id: 'g2_math_kuku', grade: 2, subject: 'math', icon: '✖️', title: 'かけざん九九', tip: 'かけ算は「おなじ数を なんこ たすか」だよ。3×4 と 4×3 は 答えが おなじ 12 になるよ！' },
    { id: 'g2_math_2digit', grade: 2, subject: 'math', icon: '🧮', title: '2けたの たし・ひき算', tip: '十のくらいと 一のくらいを わけて 計算すると 暗算でも スイスイ できるよ！' },
    { id: 'g2_math_unit', grade: 2, subject: 'math', icon: '📏', title: 'ながさ・かさ・かたち', tip: '1cm＝10mm、1m＝100cm、1L＝10dL。長方形や 正方形の 角は ぜんぶ「直角」だよ！' },
    { id: 'g2_jp_words', grade: 2, subject: 'japanese', icon: '📚', title: 'ことばの なかま・反対語', tip: '「主語（だれが）」「述語（どうする）」や、にた意味・反対の意味のことばを 見つけよう！' },
    { id: 'g2_jp_kanji', grade: 2, subject: 'japanese', icon: '🖋️', title: '2ねんの かんじ', tip: '春・夏・秋・冬、東・西・南・北、朝・昼・夜など、セットで おぼえると バッチリ！' },
    { id: 'g2_sci_life', grade: 2, subject: 'science', icon: '🍅', title: 'せいかつ（やさい・生き物）', tip: 'ミニトマトや ピーマンの そだちかた、ヤゴから トンボへの へんしんを おぼえよう！' },
    { id: 'g2_soc_town', grade: 2, subject: 'social', icon: '🏪', title: 'まちたんけん・ルール', tip: '図書館・交番・郵便局・消防署など、わたしたちの まちを まもる しごとを しろう！' },
    { id: 'g2_en_food', grade: 2, subject: 'english', icon: '🍓', title: 'えいご（たべもの・くだもの）', tip: 'apple（りんご）、banana（バナナ）、milk（ぎゅうにゅう）など、すきな食べ物を 英語でいおう！' },
    { id: 'g2_en_days', grade: 2, subject: 'english', icon: '📅', title: 'えいご（ようび・かず）', tip: 'Sunday（日）〜Saturday（土）や、11〜20 の 英語を リズムで おぼえよう！' },

    // ================= 3ねんせい =================
    { id: 'g3_math_div', grade: 3, subject: 'math', icon: '➗', title: 'わり算（九九のぎゃく）', tip: 'わり算は 九九の 逆！ 24÷6 は「6×□＝24」を 考えれば 4 とすぐわかるよ。' },
    { id: 'g3_math_calc', grade: 3, subject: 'math', icon: '⚡', title: '3けた計算・2けた×1けた', tip: '23×4 は (20×4)+(3×4)＝80+12＝92 のように 位ごとに わけて計算しよう！' },
    { id: 'g3_math_frac', grade: 3, subject: 'math', icon: '🍰', title: '小数・分数・円と三角形', tip: '1を5つにわけた1つが 1/5、10にわけた1つが 0.1。円の 直径は 半径の 2倍だよ！' },
    { id: 'g3_jp_romaji', grade: 3, subject: 'japanese', icon: '🔤', title: 'ローマ字・ことわざ', tip: 'ローマ字は 子音＋母音（a,i,u,e,o）！ 「さるも木から落ちる」など 有名なことわざも おぼえよう。' },
    { id: 'g3_jp_kanji', grade: 3, subject: 'japanese', icon: '📝', title: '3ねんの かんじ・熟語', tip: '「安全」「太陽」「出発」など、2つの漢字が 合体した 熟語の意味を つかもう！' },
    { id: 'g3_sci_bug', grade: 3, subject: 'science', icon: '🦋', title: 'こん虫・植物・じしゃく', tip: 'こん虫の体は「頭・むね・はら」の3つ、あしは むねから 6本！ 磁石は N極とS極が 引きあうよ。' },
    { id: 'g3_soc_map', grade: 3, subject: 'social', icon: '🗺️', title: '地図記号・まちのくらし', tip: '〒は郵便局、文は小学校、卍は寺院、⛩は神社！ 地図記号がわかると 地図が楽しくなるよ。' },
    { id: 'g3_en_alpha', grade: 3, subject: 'english', icon: '🌈', title: '英語（天気・気持ち・好き）', tip: 'sunny（はれ）、rainy（あめ）、happy（うれしい）、I like 〜（〜が好き）を つかってみよう！' },
    { id: 'g3_en_school', grade: 3, subject: 'english', icon: '🎒', title: '英語（学校・身のまわり）', tip: 'pencil（えんぴつ）、desk（つくえ）、book（ほん）など、学校の英語を マスターしよう！' },

    // ================= 4ねんせい =================
    { id: 'g4_math_area', grade: 4, subject: 'math', icon: '📐', title: '面積（長方形・正方形）', tip: '長方形の面積＝たて×よこ、正方形の面積＝一辺×一辺！ 1m²＝10,000cm² だよ。' },
    { id: 'g4_math_rule', grade: 4, subject: 'math', icon: '⚙️', title: '計算のきまり・わり算', tip: '① ( ) の中を先に ② ×と÷を先に ③ ＋と−はあとから！ じゅんばんが 大事だよ。' },
    { id: 'g4_math_angle', grade: 4, subject: 'math', icon: '🧭', title: '角度・小数と分数', tip: '直角は90°、一直線は180°、1回転は360°！ 三角定規の角は 90°・45°・45° と 90°・60°・30° だよ。' },
    { id: 'g4_jp_idiom', grade: 4, subject: 'japanese', icon: '💬', title: '慣用句・ことばのきまり', tip: '「ほっぺたが落ちる（とてもおいしい）」のように、体を使った 慣用句を たくさん知ろう！' },
    { id: 'g4_jp_kanji', grade: 4, subject: 'japanese', icon: '🗾', title: '4ねんの かんじ・都道府県名', tip: '4年生では 兵庫・新潟・愛媛・茨城など、都道府県に使われる 漢字も ぜんぶ習うよ！' },
    { id: 'g4_sci_star', grade: 4, subject: 'science', icon: '🌟', title: '星と月・電気・水のすがた', tip: '水は 0℃でこおり、100℃でふっとう！ 電池を直列につなぐと 豆電球は とても明るく光るよ。' },
    { id: 'g4_soc_pref', grade: 4, subject: 'social', icon: '🗾', title: '47都道府県・県庁所在地', tip: '北海道（札幌）、宮城（仙台）、愛知（名古屋）、兵庫（神戸）など、県名とちがう県庁所在地に 注意！' },
    { id: 'g4_en_subj', grade: 4, subject: 'english', icon: '🎨', title: '英語（教科・持ちもの）', tip: 'math（算数）、science（理科）、P.E.（体育）、music（音楽）！ 好きな教科を 英語でいおう。' },
    { id: 'g4_en_daily', grade: 4, subject: 'english', icon: '⏰', title: '英語（1日の生活・時刻）', tip: 'wake up（起きる）、eat breakfast（朝ごはんを食べる）、go to bed（ねる）を おぼえよう！' },

    // ================= 5ねんせい =================
    { id: 'g5_math_multdiv', grade: 5, subject: 'math', icon: '🔢', title: '倍数・約数・小数計算', tip: '最小公倍数は 共通の倍数のうち一番小さい数、最大公約数は 共通の約数のうち一番大きい数だよ！' },
    { id: 'g5_math_shape', grade: 5, subject: 'math', icon: '🔺', title: '三角形の面積・直方体の体積', tip: '三角形の面積＝底辺×高さ÷2、平行四辺形＝底辺×高さ、直方体の体積＝たて×よこ×高さ！' },
    { id: 'g5_math_rate', grade: 5, subject: 'math', icon: '📊', title: '割合（％・割）・平均', tip: '割合＝くらべる量÷もとにする量。20％＝0.2＝2割。平均＝合計÷個数 で求められるよ！' },
    { id: 'g5_jp_yoji', grade: 5, subject: 'japanese', icon: '🏮', title: '四字熟語・敬語', tip: '「一石二鳥」「十人十色」「以心伝心」など、4つの漢字に 深い意味がつまった 四字熟語をマスター！' },
    { id: 'g5_jp_kanji', grade: 5, subject: 'japanese', icon: '✍️', title: '5ねんの かんじ・同音異義語', tip: '「かいとう（回答・解答）」「きかい（機械・機会）」など、同じ読みでも 意味で使いわけよう！' },
    { id: 'g5_sci_phys', grade: 5, subject: 'science', icon: '⚖️', title: 'ふりこ・電磁石・天気と植物', tip: 'ふりこの1往復の時間は「ふりこの長さ」だけで決まる！ おもりの重さや振れ幅では 変わらないよ。' },
    { id: 'g5_soc_japan', grade: 5, subject: 'social', icon: '🌾', title: '日本の国土・農業・工業', tip: '信濃川（日本一長い川）、琵琶湖（日本一大きい湖）、中京工業地帯（自動車がさかん）を おぼえよう！' },
    { id: 'g5_en_can', grade: 5, subject: 'english', icon: '🎸', title: '英語（できること・職業）', tip: 'I can swim.（泳げます）、singer（歌手）、doctor（医者）、vet（獣医）をおぼえよう！' },
    { id: 'g5_en_town', grade: 5, subject: 'english', icon: '🧭', title: '英語（道案内・季節の行事）', tip: 'Go straight（まっすぐ進む）、Turn right（右に曲がる）、Turn left（左に曲がる）で 道案内！' },

    // ================= 6ねんせい =================
    { id: 'g6_math_ratio', grade: 6, subject: 'math', icon: '⚖️', title: '分数かけわり・比と文字式', tip: '分数のわり算は「逆数（上下ひっくり返し）をかける」！ 比 a:b は 両方に同じ数をかけたりわったりしても等しいよ。' },
    { id: 'g6_math_circle', grade: 6, subject: 'math', icon: '⭕', title: '円の面積・対称な図形', tip: '円の面積＝半径×半径×3.14！ 2つに折って重なるのが「線対称」、180°回して重なるのが「点対称」だよ。' },
    { id: 'g6_math_speed', grade: 6, subject: 'math', icon: '🚅', title: '速さ・時間・道のり・場合の数', tip: '「み・は・じ」の公式！ 道のり＝速さ×時間、速さ＝道のり÷時間、時間＝道のり÷速さ だよ。' },
    { id: 'g6_jp_koji', grade: 6, subject: 'japanese', icon: '📜', title: '故事成語・熟語の構成', tip: '「矛盾（むじゅん）」「蛍雪の功」「五十歩百歩」など、むかしのお話から生まれた 故事成語を学ぼう！' },
    { id: 'g6_jp_kanji', grade: 6, subject: 'japanese', icon: '🎓', title: '6ねんの かんじ・総まとめ', tip: '小学校で習う全1,026字の仕上げ！ 漢字の成り立ちや 類義語・対義語も バッチリにしよう。' },
    { id: 'g6_sci_chem', grade: 6, subject: 'science', icon: '🧪', title: 'てこ・水溶液・人体と燃焼', tip: 'リトマス紙は 酸性で青→赤、アルカリ性で赤→青！「さんせい→あか（信号の赤はすっぱい梅干し）」と覚えよう！' },
    { id: 'g6_soc_hist', grade: 6, subject: 'social', icon: '🏯', title: '日本の歴史・憲法と世界', tip: '縄文→弥生→古墳→飛鳥→奈良→平安→鎌倉→室町→安土桃山→江戸→明治！ 憲法の3原則も大事だよ。' },
    { id: 'g6_en_past', grade: 6, subject: 'english', icon: '✈️', title: '英語（過去形・思い出）', tip: 'went（行った）、ate（食べた）、saw（見た）、enjoyed（楽しんだ）で 思い出を 英語で話そう！' },
    { id: 'g6_en_world', grade: 6, subject: 'english', icon: '🌎', title: '英語（世界の国・将来の夢）', tip: 'I want to be a 〜（〜になりたい）、I want to visit 〜（〜に行ってみたい）を使ってみよう！' }
  ];

  // 国語・理科・社会・英語（＋算数の知識系補助）の厳選問題バンク
  // 形式: { q, choices:[4つ], a: 正解文字列, explain, speak?, speakLang? }
  const STATIC_BANK = {
    // ================= 1年 =================
    g1_jp_words: [
      { q: '「おおきい」の はんたいの ことばは？', choices: ['ちいさい', 'ながい', 'たかい', 'あかるい'], a: 'ちいさい', explain: 'おおきい ⇔ ちいさい だよ！' },
      { q: '「あつい」の はんたいの ことばは？', choices: ['つめたい', 'ひろい', 'はやい', 'おもい'], a: 'つめたい', explain: 'あつい ⇔ つめたい（さむい） だよ！' },
      { q: '「ながい」の はんたいの ことばは？', choices: ['みじかい', 'ひくい', 'よわい', 'うすい'], a: 'みじかい', explain: 'ながい ⇔ みじかい だよ！' },
      { q: '「うえ」の はんたいの ことばは？', choices: ['した', 'みぎ', 'ひだり', 'まえ'], a: 'した', explain: 'うえ ⇔ した だよ！' },
      { q: 'えんぴつ 1ぽんの つぎは「2（　）」？', choices: ['ほん', 'ぽん', 'ぼん', 'まい'], a: 'ほん', explain: '1ぽん、2ほん、3ぼん と よぶよ！' },
      { q: 'うさぎを かぞえる ときの ことばは？', choices: ['わ（1わ）', 'まい（1まい）', 'だい（1だい）', 'さつ（1さつ）'], a: 'わ（1わ）', explain: 'うさぎや とりは「1わ・2わ」と かぞえるよ！' },
      { q: 'ほんを かぞえる ときの ことばは？', choices: ['さつ（1さつ）', 'ほん（1ぽん）', 'ひき（1ぴき）', 'こ（1こ）'], a: 'さつ（1さつ）', explain: 'ほんや ノートは「1さつ・2さつ」だよ！' },
      { q: '「おはよう」は いつ いう あいさつ？', choices: ['あさ', 'よる', 'おひる', 'ねるとき'], a: 'あさ', explain: 'あさ おきたときに「おはよう」というよ！' }
    ],
    g1_jp_kanji: [
      { q: '「山」の よみかたは どれ？', choices: ['やま', 'かわ', 'もり', 'たに'], a: 'やま', explain: '「山（やま）」は 山の かたちから できたよ！' },
      { q: '「川」の よみかたは どれ？', choices: ['かわ', 'うみ', 'みず', 'いけ'], a: 'かわ', explain: '「川（かわ）」は 水が ながれる かたちだよ！' },
      { q: '「木」が 3つ あつまった 漢字「森」の よみは？', choices: ['もり', 'はやし', 'はな', 'くさ'], a: 'もり', explain: '木が 2つで 林（はやし）、3つで 森（もり）だよ！' },
      { q: '「火ようび」の「火」の よみかたは？', choices: ['か', 'すい', 'もく', 'きん'], a: 'か', explain: '火ようび（かようび）！ くんよみは「ひ」だよ。' },
      { q: '「月」の よみかたは どれ？', choices: ['つき', 'ほし', 'そら', 'くも'], a: 'つき', explain: '三日月の かたちから「月（つき）」が できたよ！' },
      { q: '「花」の いみに あう ものは どれ？', choices: ['チューリップや さくら', 'おおきな いし', 'ながい かわ', 'しろい くも'], a: 'チューリップや さくら', explain: 'くさかんむり の つく 漢字は 植物に おおいよ！' },
      { q: '「大きい」の よみかたは？', choices: ['おおきい', 'ちいさい', 'たかい', 'ひろい'], a: 'おおきい', explain: '人が 手足を ひろげた かたちが「大」だよ！' },
      { q: '「一年生」の「年」は なんとよむ？', choices: ['ねん', 'つき', 'にち', 'じ'], a: 'ねん', explain: '一年生（いちねんせい）だよ！' }
    ],
    g1_sci_nature: [
      { q: 'なつに さく、つるが くるくる まきつく 花は？', choices: ['あさがお', 'チューリップ', 'さくら', 'コスモス'], a: 'あさがお', explain: 'あさがおは 夏の あさに さくよ！' },
      { q: 'さわると まるく なる むしは どれ？', choices: ['だんごむし', 'あり', 'バッタ', 'てんとうむし'], a: 'だんごむし', explain: 'だんごむしは びっくりすると だんごみたいに まるくなるよ！' },
      { q: 'はるに さく、きゅうこんから そだてる 花は？', choices: ['チューリップ', 'ひまわり', 'あさがお', 'きく'], a: 'チューリップ', explain: '秋に 球根（きゅうこん）を うえて、春に さくよ！' },
      { q: 'どんぐりが たくさん おちている きせつは？', choices: ['あき', 'はる', 'なつ', 'ふゆ'], a: 'あき', explain: '秋になると どんぐりや おちばが たくさん みつかるよ！' },
      { q: 'てんとうむしの せなかに ある もようは？', choices: ['まるい てん（ほし）', 'しましま', 'ほしのかたち', 'さんかく'], a: 'まるい てん（ほし）', explain: 'ナナホシテントウは まるい てんが 7つ あるよ！' },
      { q: 'おたまじゃくしが おおきくなると なにに なる？', choices: ['かえる', 'めだか', 'ざりがに', 'とんぼ'], a: 'かえる', explain: 'うしろ足→まえ足が はえて かえるに なるよ！' },
      { q: 'あきの よるに「リンリン」と なく むしは？', choices: ['すずむし', 'せみ', 'かぶとむし', 'ちょう'], a: 'すずむし', explain: 'すずむしは 秋の よるに すずのような こえで なくよ！' }
    ],
    g1_soc_season: [
      { q: '1がつ1にちの おいわいは なに？', choices: ['おしょうがつ', 'ひなまつり', 'たなばた', 'クリスマス'], a: 'おしょうがつ', explain: '1月1日は お正月（おしょうがつ）だよ！' },
      { q: '5がつ5かの「こどものひ」に かざる ものは？', choices: ['こいのぼり', 'クリスマスツリー', 'かどまつ', 'ささのは'], a: 'こいのぼり', explain: '元気に そだつように こいのぼりを かざるよ！' },
      { q: '7がつ7かの「たなばた」に ねがいごとを かく かみは？', choices: ['たんざく', 'おりがみ', 'はがき', 'ポスター'], a: 'たんざく', explain: 'ささの はっぱに たんざくを つるすよ！' },
      { q: '3がつ3かの おんなのこの おいわいは？', choices: ['ひなまつり', 'せつぶん', 'おつきみ', 'たなばた'], a: 'ひなまつり', explain: 'ひなにんぎょうを かざって おいわいするよ！' },
      { q: '2がつに「おには そと、ふくは うち」と まめを まくのは？', choices: ['せつぶん', 'おしょうがつ', 'こどものひ', 'ハロウィン'], a: 'せつぶん', explain: 'せつぶん（節分）に まめまきを するよ！' },
      { q: 'おうだんほどうを わたるとき、しんごうが なにいろに なったら わたる？', choices: ['あお（みどり）', 'あか', 'きいろ', 'くろ'], a: 'あお（みどり）', explain: 'あおになっても 右・左・右を みて わたろう！' }
    ],
    g1_en_basic: [
      { q: '英語で「あか（赤）」は どれ？', choices: ['red', 'blue', 'yellow', 'green'], a: 'red', explain: 'red（レッド）＝あか！', speak: 'red', speakLang: 'en-US' },
      { q: '英語で「あお（青）」は どれ？', choices: ['blue', 'red', 'pink', 'white'], a: 'blue', explain: 'blue（ブルー）＝あお！', speak: 'blue', speakLang: 'en-US' },
      { q: '英語で「いぬ（犬）」は どれ？', choices: ['dog', 'cat', 'bird', 'fish'], a: 'dog', explain: 'dog（ドッグ）＝いぬ！', speak: 'dog', speakLang: 'en-US' },
      { q: '英語で「ねこ（猫）」は どれ？', choices: ['cat', 'dog', 'rabbit', 'bear'], a: 'cat', explain: 'cat（キャット）＝ねこ！', speak: 'cat', speakLang: 'en-US' },
      { q: '英語で「きいろ（黄）」は どれ？', choices: ['yellow', 'green', 'orange', 'purple'], a: 'yellow', explain: 'yellow（イエロー）＝きいろ！', speak: 'yellow', speakLang: 'en-US' },
      { q: '英語で「うさぎ」は どれ？', choices: ['rabbit', 'panda', 'lion', 'monkey'], a: 'rabbit', explain: 'rabbit（ラビット）＝うさぎ！', speak: 'rabbit', speakLang: 'en-US' },
      { q: '英語で「みどり（緑）」は どれ？', choices: ['green', 'blue', 'yellow', 'black'], a: 'green', explain: 'green（グリーン）＝みどり！', speak: 'green', speakLang: 'en-US' }
    ],
    g1_en_greet: [
      { q: '英語で「ありがとう」は どれ？', choices: ['Thank you', 'Hello', 'Good night', 'Sorry'], a: 'Thank you', explain: 'Thank you（サンキュー）＝ありがとう！', speak: 'Thank you', speakLang: 'en-US' },
      { q: '英語で「こんにちは」は どれ？', choices: ['Hello', 'Good night', 'See you', 'Excuse me'], a: 'Hello', explain: 'Hello（ハロー）＝こんにちは！', speak: 'Hello', speakLang: 'en-US' },
      { q: '英語で「5」は どれ？', choices: ['five', 'four', 'six', 'three'], a: 'five', explain: '1 one, 2 two, 3 three, 4 four, 5 five！', speak: 'five', speakLang: 'en-US' },
      { q: '英語で「10」は どれ？', choices: ['ten', 'eight', 'nine', 'seven'], a: 'ten', explain: 'ten（テン）＝10！', speak: 'ten', speakLang: 'en-US' },
      { q: 'あさ あったときの あいさつ「おはよう」は？', choices: ['Good morning', 'Good night', 'Goodbye', 'Thank you'], a: 'Good morning', explain: 'Good morning（グッド モーニング）＝おはよう！', speak: 'Good morning', speakLang: 'en-US' },
      { q: '英語で「7」は どれ？', choices: ['seven', 'six', 'eight', 'nine'], a: 'seven', explain: 'seven（セブン）＝7！', speak: 'seven', speakLang: 'en-US' }
    ],

    // ================= 2年 =================
    g2_jp_words: [
      { q: '「ふかい」の 反対のことばは？', choices: ['あさい', 'ひろい', 'せまい', 'とおい'], a: 'あさい', explain: 'ふかい（深い）⇔ あさい（浅い）だよ！' },
      { q: '「はじめる」の 反対のことばは？', choices: ['おわる', 'つづける', 'すすむ', 'ひらく'], a: 'おわる', explain: 'はじめる ⇔ おわる だよ！' },
      { q: '「いぬが はしる。」で 主語（なにが）は どれ？', choices: ['いぬが', 'はしる', 'いぬ', 'が'], a: 'いぬが', explain: '「だれが・なにが」にあたる「いぬが」が 主語だよ！' },
      { q: '「あつい」と にた意味のことばは？（お湯が〜）', choices: ['あたたかい', 'つめたい', 'すずしい', 'さむい'], a: 'あたたかい', explain: 'あつい・あたたかい は 温度が高い なかまだよ！' },
      { q: '「かたい」の 反対のことばは？', choices: ['やわらかい', 'おもい', 'かるい', 'つよい'], a: 'やわらかい', explain: 'スクイーズみたいに やわらかい ⇔ かたい だよ！' },
      { q: '「きつね・たぬき・うさぎ」は なんの なかま？', choices: ['どうぶつ', 'やさい', 'くだもの', 'のりもの'], a: 'どうぶつ', explain: 'ぜんぶ どうぶつ（動物）の なかまだよ！' }
    ],
    g2_jp_kanji: [
      { q: '「春・夏・秋・（　）」 にはいる 漢字は？', choices: ['冬', '雪', '風', '星'], a: '冬', explain: '春・夏・秋・冬（ふゆ）の 4つの季節だよ！' },
      { q: '「東」の 反対の 方角の 漢字は？', choices: ['西', '南', '北', '中'], a: '西', explain: '東（ひがし）⇔ 西（にし）、南（みなみ）⇔ 北（きた）だよ！' },
      { q: '「毎日」の よみかたは？', choices: ['まいにち', 'きょう', 'あした', 'きのう'], a: 'まいにち', explain: '毎日（まいにち）コツコツ がんばろう！' },
      { q: '「図書館」の「図」は なんとよむ？', choices: ['と', 'え', 'ほん', 'しょ'], a: 'と', explain: '図書館（としょかん）だよ！' },
      { q: '「公園」の よみかたは？', choices: ['こうえん', 'がっこう', 'まち', 'はらっぱ'], a: 'こうえん', explain: '公園（こうえん）！' },
      { q: '「友達」の よみかたは？', choices: ['ともだち', 'せんせい', 'かぞく', 'おとな'], a: 'ともだち', explain: '友達（ともだち）！' }
    ],
    g2_sci_life: [
      { q: 'ヤゴが おおきくなると どの むしに なる？', choices: ['とんぼ', 'かぶとむし', 'ちょう', 'せみ'], a: 'とんぼ', explain: 'とんぼの ようちゅうが ヤゴだよ！' },
      { q: 'ミニトマトの 花は なにいろ？', choices: ['きいろ', 'あか', 'しろ', 'むらさき'], a: 'きいろ', explain: 'ミニトマトは ほし形の きいろい 花が さくよ！' },
      { q: 'なすの 花は なにいろ？', choices: ['むらさき', 'きいろ', 'あか', 'あお'], a: 'むらさき', explain: 'なすの 花は うすい むらさき色だよ！' },
      { q: '土の なかで そだつ やさいは どれ？', choices: ['さつまいも', 'トマト', 'きゅうり', 'ピーマン'], a: 'さつまいも', explain: 'さつまいもや だいこん・にんじんは 土の中で そだつよ！' },
      { q: 'ザリガニの はさみは ぜんぶで なん本？', choices: ['2本', '4本', '6本', '1本'], a: '2本', explain: '大きな はさみが 左右に 2本 あるよ！' },
      { q: 'せみの ようちゅうは どこで 長いあいだ すごす？', choices: ['土のなか', '水のなか', '木のうえ', 'くさのうえ'], a: '土のなか', explain: '何年も 土のなかで 木のねの しるを すって そだつよ！' }
    ],
    g2_soc_town: [
      { q: '火事（かじ）が おきたとき、水をかけて けしてくれる 人は？', choices: ['しょうぼうし', 'けいさつかん', 'ゆうびんやさん', 'うんてんしゅ'], a: 'しょうぼうし', explain: '消防署（しょうぼうしょ）の 消防士さんだよ！' },
      { q: '手紙や はがきを だす ところは どこ？', choices: ['ゆうびんきょく', 'としょかん', 'びょういん', 'こうばん'], a: 'ゆうびんきょく', explain: '郵便局（ゆうびんきょく）や ポストに だすよ！' },
      { q: '本を ただで かりて よめる ばしょは？', choices: ['としょかん', 'たいいくかん', 'ぎんこう', 'えき'], a: 'としょかん', explain: '図書館（としょかん）は みんなで 本を かりられるよ！' },
      { q: 'まちの あんぜんを まもってくれる ばしょは？', choices: ['こうばん（けいさつ）', 'パンやさん', 'はなやさん', 'こうえん'], a: 'こうばん（けいさつ）', explain: '交番のおまわりさんが パトロールしてくれるよ！' },
      { q: 'けがや びょうきの ときに みてもらう ばしょは？', choices: ['びょういん', 'ゆうびんきょく', 'としょかん', 'スーパー'], a: 'びょういん', explain: '病院（びょういん）の おいしゃさんに みてもらうよ！' }
    ],
    g2_en_food: [
      { q: '英語で「りんご」は どれ？', choices: ['apple', 'orange', 'peach', 'grape'], a: 'apple', explain: 'apple（アップル）＝りんご！', speak: 'apple', speakLang: 'en-US' },
      { q: '英語で「いちご」は どれ？', choices: ['strawberry', 'melon', 'lemon', 'banana'], a: 'strawberry', explain: 'strawberry（ストロベリー）＝いちご！', speak: 'strawberry', speakLang: 'en-US' },
      { q: '英語で「ぎゅうにゅう」は どれ？', choices: ['milk', 'water', 'juice', 'tea'], a: 'milk', explain: 'milk（ミルク）＝ぎゅうにゅう！', speak: 'milk', speakLang: 'en-US' },
      { q: '英語で「ぶどう」は どれ？', choices: ['grapes', 'cherries', 'apples', 'bananas'], a: 'grapes', explain: 'grapes（グレープス）＝ぶどう！', speak: 'grapes', speakLang: 'en-US' },
      { q: '英語で「パン」は どれ？', choices: ['bread', 'rice', 'cake', 'egg'], a: 'bread', explain: 'bread（ブレッド）＝パン！', speak: 'bread', speakLang: 'en-US' },
      { q: '英語で「たまご」は どれ？', choices: ['egg', 'fish', 'meat', 'salad'], a: 'egg', explain: 'egg（エッグ）＝たまご！', speak: 'egg', speakLang: 'en-US' }
    ],
    g2_en_days: [
      { q: '英語で「日曜日（にちようび）」は どれ？', choices: ['Sunday', 'Monday', 'Friday', 'Saturday'], a: 'Sunday', explain: 'Sunday（サンデー）＝日曜日！', speak: 'Sunday', speakLang: 'en-US' },
      { q: '英語で「月曜日（げつようび）」は どれ？', choices: ['Monday', 'Tuesday', 'Sunday', 'Wednesday'], a: 'Monday', explain: 'Monday（マンデー）＝月曜日！', speak: 'Monday', speakLang: 'en-US' },
      { q: '英語で「金曜日（きんようび）」は どれ？', choices: ['Friday', 'Thursday', 'Saturday', 'Tuesday'], a: 'Friday', explain: 'Friday（フライデー）＝金曜日！', speak: 'Friday', speakLang: 'en-US' },
      { q: '英語で「土曜日（どようび）」は どれ？', choices: ['Saturday', 'Sunday', 'Friday', 'Monday'], a: 'Saturday', explain: 'Saturday（サタデー）＝土曜日！', speak: 'Saturday', speakLang: 'en-US' },
      { q: '英語で「12」は どれ？', choices: ['twelve', 'eleven', 'twenty', 'ten'], a: 'twelve', explain: '11 eleven, 12 twelve！', speak: 'twelve', speakLang: 'en-US' },
      { q: '英語で「20」は どれ？', choices: ['twenty', 'twelve', 'fifteen', 'thirteen'], a: 'twenty', explain: 'twenty（トゥエンティ）＝20！', speak: 'twenty', speakLang: 'en-US' }
    ],

    // ================= 3年 =================
    g3_jp_romaji: [
      { q: '「さくら」を ローマ字（訓令式/ヘボン式共通）で かくと？', choices: ['sakura', 'sakula', 'satuka', 'sukara'], a: 'sakura', explain: 'さ(sa)・く(ku)・ら(ra) → sakura！' },
      { q: '「ねこ」を ローマ字で かくと？', choices: ['neko', 'noko', 'kone', 'meko'], a: 'neko', explain: 'ね(ne)・こ(ko) → neko！' },
      { q: '「やま」を ローマ字で かくと？', choices: ['yama', 'yuma', 'maya', 'wama'], a: 'yama', explain: 'や(ya)・ま(ma) → yama！' },
      { q: 'ことわざ「さるも 木から（　）」 にはいるのは？', choices: ['おちる', 'のぼる', 'とぶ', 'みる'], a: 'おちる', explain: '上手な人でも たまには 失敗する という 意味だよ！' },
      { q: 'ことわざ「いぬも あるけば（　）にあたる」？', choices: ['ぼう', 'いし', 'き', 'かぜ'], a: 'ぼう', explain: '行動してみると 思わぬ 幸運に出会うことも あるよ！' },
      { q: 'ことわざ「七ころび（　）おき」？', choices: ['八（や）', '九（ここの）', '十（とお）', '六（む）'], a: '八（や）', explain: '何度 失敗しても あきらめずに 立ち上がることだよ！' }
    ],
    g3_jp_kanji: [
      { q: '「太陽」の よみかたは？', choices: ['たいよう', 'おおひ', 'たいひ', 'てんよう'], a: 'たいよう', explain: '太陽（たいよう）！' },
      { q: '「出発」の 反対の意味の 熟語は？', choices: ['到着（とうちゃく）', '開始（かいし）', '進行（しんこう）', '運動（うんどう）'], a: '到着（とうちゃく）', explain: '出発（しゅっぱつ）⇔ 到着（とうちゃく）だよ！' },
      { q: '「安心」の よみかたは？', choices: ['あんしん', 'やすい心', 'あんこころ', 'やすしん'], a: 'あんしん', explain: '安心（あんしん）！ 音読みどうしの熟語だよ。' },
      { q: '「運動会」の「運」の よみかたは？', choices: ['うん', 'どう', 'かい', 'はこ'], a: 'うん', explain: '運動会（うんどうかい）！ 訓読みは「はこぶ」だよ。' },
      { q: '「物語」の よみかたは？', choices: ['ものがたり', 'ぶつご', 'ものご', 'ものがた'], a: 'ものがたり', explain: '物語（ものがたり）！' },
      { q: '「世界」の よみかたは？', choices: ['せかい', 'よかい', 'せがい', 'せいかい'], a: 'せかい', explain: '世界（せかい）！' }
    ],
    g3_sci_bug: [
      { q: 'こん虫の あしは ぜんぶで 何本？', choices: ['6本', '4本', '8本', '10本'], a: '6本', explain: 'こん虫は むねから 6本の あしが 生えているよ！（クモは8本なのでこん虫じゃないよ）' },
      { q: 'こん虫の 体は「頭・（　）・はら」の 3つ！', choices: ['むね', 'くび', 'せなか', 'しっぽ'], a: 'むね', explain: '頭（あたま）・むね・はら の 3つだよ！' },
      { q: '磁石（じしゃく）の N極と S極を 近づけると どうなる？', choices: ['引きあう', 'しりぞけあう', 'なにもおきない', 'とける'], a: '引きあう', explain: 'ちがう極（NとS）は 引きあい、同じ極（NとN）は しりぞけあうよ！' },
      { q: '次のうち、電気を 通す ものは どれ？', choices: ['アルミホイル', 'プラスチック', 'わりばし', '消しゴム'], a: 'アルミホイル', explain: '鉄・銅・アルミなどの 金属は 電気を 通すよ！' },
      { q: 'モンシロチョウの ようちゅう（あおむし）が 食べる 葉っぱは？', choices: ['キャベツ', 'あさがお', 'ひまわり', 'さくら'], a: 'キャベツ', explain: 'キャベツや ブロッコリーなどの アブラナ科の 葉を食べるよ！' },
      { q: '磁石に つく ものは どれ？', choices: ['鉄のクリップ', '10円玉（銅）', '1円玉（アルミ）', 'ガラスびん'], a: '鉄のクリップ', explain: '磁石につくのは おもに「鉄」で できた ものだよ！' }
    ],
    g3_soc_map: [
      { q: '地図記号の「〒」は なにを あらわす？', choices: ['郵便局', '小学校', '病院', '交番'], a: '郵便局', explain: '「〒」は 郵便局（ゆうびんきょく）だよ！' },
      { q: '地図記号の「文」は なにを あらわす？', choices: ['小・中学校', '図書館', '市役所', '博物館'], a: '小・中学校', explain: '「文」は 小学校・中学校の 地図記号だよ！' },
      { q: '地図記号の「卍（まんじ）」は なにを あらわす？', choices: ['お寺（寺院）', '神社', 'お城', '工場'], a: 'お寺（寺院）', explain: '「卍」はお寺、「⛩」は神社だよ！' },
      { q: '地図で ふつう 上の 方向は どの方角？', choices: ['北', '南', '東', '西'], a: '北', explain: '地図は 原則として 上が「北」、下が「南」、右が「東」、左が「西」だよ！' },
      { q: '119番に 電話すると つながるのは どこ？', choices: ['消防署（火事・救急）', '警察署', '市役所', '天気予報'], a: '消防署（火事・救急）', explain: '火事や救急は 119番、事件や事故（警察）は 110番だよ！' },
      { q: '地図記号の「⛩（とりい）」は なにを あらわす？', choices: ['神社', 'お寺', '学校', '消防署'], a: '神社', explain: '鳥居（とりい）の形から 神社（じんじゃ）を あらわすよ！' }
    ],
    g3_en_alpha: [
      { q: '英語で「はれ（晴れ）」は どれ？', choices: ['sunny', 'rainy', 'cloudy', 'snowy'], a: 'sunny', explain: 'sunny（サニー）＝はれ！ sun（太陽）からきているよ。', speak: 'sunny', speakLang: 'en-US' },
      { q: '英語で「あめ（雨）」は どれ？', choices: ['rainy', 'sunny', 'windy', 'hot'], a: 'rainy', explain: 'rainy（レイニー）＝あめ！', speak: 'rainy', speakLang: 'en-US' },
      { q: '「わたしは りんごが 好きです」は 英語で？', choices: ['I like apples.', 'I have apples.', 'I see apples.', 'I am apples.'], a: 'I like apples.', explain: 'I like 〜 ＝ わたしは〜が好きです！', speak: 'I like apples.', speakLang: 'en-US' },
      { q: '英語で「うれしい・しあわせ」は どれ？', choices: ['happy', 'hungry', 'sleepy', 'sad'], a: 'happy', explain: 'happy（ハッピー）＝うれしい！', speak: 'happy', speakLang: 'en-US' },
      { q: '英語で「おなかがすいた」は どれ？', choices: ['hungry', 'happy', 'fine', 'tired'], a: 'hungry', explain: 'hungry（ハングリー）＝おなかがすいた！', speak: 'hungry', speakLang: 'en-US' },
      { q: '「くもり（曇り）」は 英語で？', choices: ['cloudy', 'sunny', 'snowy', 'rainy'], a: 'cloudy', explain: 'cloudy（クラウディ）＝くもり！ cloud（雲）だよ。', speak: 'cloudy', speakLang: 'en-US' }
    ],
    g3_en_school: [
      { q: '英語で「えんぴつ」は どれ？', choices: ['pencil', 'eraser', 'ruler', 'notebook'], a: 'pencil', explain: 'pencil（ペンシル）＝えんぴつ！', speak: 'pencil', speakLang: 'en-US' },
      { q: '英語で「けしゴム」は どれ？', choices: ['eraser', 'pencil', 'crayon', 'scissors'], a: 'eraser', explain: 'eraser（イレイサー）＝けしゴム！', speak: 'eraser', speakLang: 'en-US' },
      { q: '英語で「じょうぎ（定規）」は どれ？', choices: ['ruler', 'book', 'desk', 'chair'], a: 'ruler', explain: 'ruler（ルーラー）＝じょうぎ！', speak: 'ruler', speakLang: 'en-US' },
      { q: '英語で「いす（椅子）」は どれ？', choices: ['chair', 'desk', 'door', 'window'], a: 'chair', explain: 'chair（チェアー）＝いす！', speak: 'chair', speakLang: 'en-US' },
      { q: '英語で「つくえ（机）」は どれ？', choices: ['desk', 'chair', 'bag', 'pen'], a: 'desk', explain: 'desk（デスク）＝つくえ！', speak: 'desk', speakLang: 'en-US' }
    ],

    // ================= 4年 =================
    g4_jp_idiom: [
      { q: '慣用句「ほっぺたが 落ちる」の意味は？', choices: ['とても おいしい', 'とても おこる', 'とても ねむい', 'とても かなしい'], a: 'とても おいしい', explain: 'ほっぺたが落ちそうなくらい おいしい ことだよ！' },
      { q: '慣用句「目を まるくする」の意味は？', choices: ['とても おどろく', 'とても わらう', 'よく ねむる', 'うそをつく'], a: 'とても おどろく', explain: 'びっくりして 目を大きく見開くようすだよ！' },
      { q: '慣用句「首を ながくして 待つ」の意味は？', choices: ['とても 楽しみに待つ', 'いやいや 待つ', 'すぐに あきらめる', 'わすれてしまう'], a: 'とても 楽しみに待つ', explain: '待ちどおしくて ワクワクする 気持ちだよ！' },
      { q: '慣用句「ねこ の 手も かりたい」の意味は？', choices: ['とても いそがしい', 'ねこが 大好き', 'とても ひま', '手が つめたい'], a: 'とても いそがしい', explain: 'だれでもいいから 手伝ってほしいほど 忙しいことだよ！' },
      { q: '慣用句「耳に たこが できる」の意味は？', choices: ['同じ話を 何度も聞いた', '耳が いたい', '音楽が 好き', 'よく 聞こえない'], a: '同じ話を 何度も聞いた', explain: '何回も同じ注意などを聞いて うんざりすることだよ！' },
      { q: '慣用句「頭が かたい」の意味は？', choices: ['考えかたに じゅうなん性がない', 'とても かしこい', 'けがを しない', 'よく わすれる'], a: '考えかたに じゅうなん性がない', explain: '一つの考えに こだわりすぎることだよ！' }
    ],
    g4_jp_kanji: [
      { q: '都道府県「新潟県」の よみかたは？', choices: ['にいがたけん', 'しんがたけん', 'にいしまけん', 'にいかたけん'], a: 'にいがたけん', explain: '新潟（にいがた）県！ お米がおいしいよ。' },
      { q: '都道府県「愛媛県」の よみかたは？', choices: ['えひめけん', 'あいひめけん', 'めひめけん', 'あいきけん'], a: 'えひめけん', explain: '愛媛（えひめ）県！ みかんが有名だよ。' },
      { q: '都道府県「茨城県」の よみかたは？', choices: ['いばらきけん', 'いばらぎけん', 'うばらきけん', 'しばらきけん'], a: 'いばらきけん', explain: 'にごらず「いばらき」県と よむよ！' },
      { q: '「努力」の よみかたは？', choices: ['どりょく', 'ゆめりょく', 'ぬりょく', 'いりょく'], a: 'どりょく', explain: '努力（どりょく）！ コツコツがんばることだよ。' },
      { q: '「観察」の よみかたは？', choices: ['かんさつ', 'みさつ', 'かんさ', 'けんさつ'], a: 'かんさつ', explain: '観察（かんさつ）！ 理科でもよく使う漢字だよ。' },
      { q: '都道府県「兵庫県」の よみかたは？', choices: ['ひょうごけん', 'へいごけん', 'ひょうこけん', 'びょうごけん'], a: 'ひょうごけん', explain: '兵庫（ひょうご）県！ 県庁所在地は神戸市だよ。' }
    ],
    g4_sci_star: [
      { q: '水が ふっとうして ゆげ（水蒸気）になる 温度は？', choices: ['100℃', '0℃', '50℃', '80℃'], a: '100℃', explain: '水は 0℃でこおり、100℃でふっとうするよ！' },
      { q: '乾電池2こを「直列つなぎ」にすると 豆電球は どうなる？', choices: ['1このときより 明るくなる', '1このときと 同じ明るさ', 'つかなくなる', '暗くなる'], a: '1このときより 明るくなる', explain: '直列つなぎは 電流が大きくなって 明るく光るよ！' },
      { q: '冬の 夜空に みえる、3つ並んだ星が 目印の 星座は？', choices: ['オリオン座', 'はくちょう座', 'さそり座', 'こと座'], a: 'オリオン座', explain: 'オリオン座は 冬の代表的な 星座だよ！' },
      { q: '夏の 大三角をつくる 星は「ベガ・アルタイル」と あと1つは？', choices: ['デネブ', 'シリウス', 'ポラリス', 'ベテルギウス'], a: 'デネブ', explain: 'こと座のベガ、わし座のアルタイル、はくちょう座のデネブだよ！' },
      { q: '空気を あたためると 体積（かさ）は どうなる？', choices: ['大きくなる', '小さくなる', 'かわらない', 'なくなる'], a: '大きくなる', explain: '空気・水・金属は あたためると 体積が大きくなるよ！' },
      { q: '満月の とき、月は 太陽の光が どう 当たっている？', choices: ['地球から見える 全体に当たる', '半分だけ 当たる', 'ぜんぜん 当たらない', '自分で光っている'], a: '地球から見える 全体に当たる', explain: '月は 太陽の光を はね返して 光って見えるよ！' }
    ],
    g4_soc_pref: [
      { q: '北海道の 道庁所在地は どこ？', choices: ['札幌（さっぽろ）市', '函館市', '旭川市', '小樽市'], a: '札幌（さっぽろ）市', explain: '北海道の 道庁所在地は 札幌市だよ！' },
      { q: '宮城県の 県庁所在地は どこ？', choices: ['仙台（せんだい）市', '盛岡市', '青森市', '山形市'], a: '仙台（せんだい）市', explain: '宮城（みやぎ）県の 県庁所在地は 仙台市！' },
      { q: '愛知県の 県庁所在地は どこ？', choices: ['名古屋（なごや）市', '静岡市', '津市', '金沢市'], a: '名古屋（なごや）市', explain: '愛知県の 県庁所在地は 名古屋市だよ！' },
      { q: '石川県の 県庁所在地は どこ？', choices: ['金沢（かなざわ）市', '富山市', '福井市', '長野市'], a: '金沢（かなざわ）市', explain: '石川県は 金沢市！ 兼六園が有名だよ。' },
      { q: '沖縄県の 県庁所在地は どこ？', choices: ['那覇（なは）市', '沖縄市', '宮崎市', '鹿児島市'], a: '那覇（なは）市', explain: '沖縄県の 県庁所在地は 那覇市だよ！' },
      { q: '日本で いちばん 面積が 広い 都道府県は？', choices: ['北海道', '岩手県', '東京都', '長野県'], a: '北海道', explain: '北海道がいちばん広く、いちばん小さいのは香川県だよ！' },
      { q: '兵庫県の 県庁所在地は どこ？', choices: ['神戸（こうべ）市', '姫路市', '大津市', '堺市'], a: '神戸（こうべ）市', explain: '兵庫県の 県庁所在地は 神戸市だよ！' }
    ],
    g4_en_subj: [
      { q: '英語で「算数（さんすう）」は どれ？', choices: ['math', 'science', 'music', 'art'], a: 'math', explain: 'math（マス）＝算数・数学！', speak: 'math', speakLang: 'en-US' },
      { q: '英語で「理科（りか）」は どれ？', choices: ['science', 'social studies', 'math', 'Japanese'], a: 'science', explain: 'science（サイエンス）＝理科！', speak: 'science', speakLang: 'en-US' },
      { q: '英語で「体育（たいいく）」は どれ？', choices: ['P.E.', 'art', 'music', 'English'], a: 'P.E.', explain: 'P.E.（ピーイー）＝体育（Physical Educationの略）！', speak: 'P E', speakLang: 'en-US' },
      { q: '英語で「音楽（おんがく）」は どれ？', choices: ['music', 'art', 'math', 'science'], a: 'music', explain: 'music（ミュージック）＝音楽！', speak: 'music', speakLang: 'en-US' },
      { q: '英語で「図工（ずこう）」は どれ？', choices: ['art', 'music', 'P.E.', 'Japanese'], a: 'art', explain: 'art（アート）＝図工・美術！', speak: 'art', speakLang: 'en-US' }
    ],
    g4_en_daily: [
      { q: '英語で「起きる（目をさます）」は どれ？', choices: ['wake up', 'go to bed', 'take a bath', 'go home'], a: 'wake up', explain: 'wake up（ウェイク アップ）＝起きる！', speak: 'wake up', speakLang: 'en-US' },
      { q: '英語で「ねる（ベッドに入る）」は どれ？', choices: ['go to bed', 'wake up', 'eat lunch', 'go to school'], a: 'go to bed', explain: 'go to bed（ゴー トゥ ベッド）＝ねる！', speak: 'go to bed', speakLang: 'en-US' },
      { q: '英語で「あさごはん（朝食）」は どれ？', choices: ['breakfast', 'lunch', 'dinner', 'snack'], a: 'breakfast', explain: 'breakfast（ブレックファスト）＝朝食！', speak: 'breakfast', speakLang: 'en-US' },
      { q: '「いま 何時ですか？」は 英語で？', choices: ['What time is it?', 'What day is it?', 'How are you?', 'Where is it?'], a: 'What time is it?', explain: 'What time is it?（ワット タイム イズ イット？）だよ！', speak: 'What time is it?', speakLang: 'en-US' },
      { q: '英語で「宿題をする」は どれ？', choices: ['do my homework', 'watch TV', 'play soccer', 'eat dinner'], a: 'do my homework', explain: 'homework（ホームワーク）＝宿題！', speak: 'do my homework', speakLang: 'en-US' }
    ],

    // ================= 5年 =================
    g5_jp_yoji: [
      { q: '四字熟語「一石二鳥（いっせきにちょう）」の意味は？', choices: ['1つの行動で 2つの利益を得る', '石を2回 なげる', '鳥を1わ つかまえる', 'みんなで 協力する'], a: '1つの行動で 2つの利益を得る', explain: '1つの石で2わの鳥を得る＝1回で2つ得することだよ！' },
      { q: '四字熟語「十人十色（じゅうにんといろ）」の意味は？', choices: ['人によって 考えや好みがちがう', '10人で 色をぬる', 'みんな 同じ考え', 'とても カラフル'], a: '人によって 考えや好みがちがう', explain: '10人いれば10とおりの個性がある、という意味だよ！' },
      { q: '四字熟語「以心伝心（いしんでんしん）」の意味は？', choices: ['言葉にしなくても 心が通じあう', '手紙で 気持ちを伝える', '心を わすれる', '大声で 話す'], a: '言葉にしなくても 心が通じあう', explain: '言葉がなくても 相手の気持ちがわかることだよ！' },
      { q: '四字熟語「弱肉強食（じゃくにくきょうしょく）」の「弱」の反対は？', choices: ['強', '小', '少', '軽'], a: '強', explain: '強いものが 弱いものを 食べる（自然界のきびしさ）だよ！' },
      { q: '「先生が 教室に くる」を 尊敬語（そんけいご）にすると？', choices: ['いらっしゃる', 'まいる', 'いたす', 'うかがう'], a: 'いらっしゃる', explain: '目上の人の動作を高める尊敬語は「いらっしゃる」だよ！' },
      { q: '四字熟語「自画自賛（じがじさん）」の意味は？', choices: ['自分で 自分のことを ほめる', '絵を たくさんかく', '友だちを ほめる', '自然に まかせる'], a: '自分で 自分のことを ほめる', explain: '自分で描いた絵を 自分でほめることが もとだよ！' }
    ],
    g5_jp_kanji: [
      { q: '「クイズの（かいとう）を ノートに書く」に合う漢字は？', choices: ['解答', '解凍', '怪盗', '回答'], a: '解答', explain: '問題の答えは「解答」、アンケートなどの返事は「回答」だよ！' },
      { q: '「ロボットの（きかい）を 組み立てる」に合う漢字は？', choices: ['機械', '機会', '奇怪', '棋界'], a: '機械', explain: '動くメカは「機械」、チャンスは「機会」だよ！' },
      { q: '「環境」の よみかたは？', choices: ['かんきょう', 'わきょう', 'かんけい', 'わさかい'], a: 'かんきょう', explain: '環境（かんきょう）！ 自然環境などでよく使うよ。' },
      { q: '「貿易」の よみかたは？', choices: ['ぼうえき', 'もえき', 'ぼうい', 'ぼえき'], a: 'ぼうえき', explain: '貿易（ぼうえき）！ 外国との売り買いのことだよ。' },
      { q: '「責任」の よみかたは？', choices: ['せきにん', 'さいにん', 'せにん', 'しゃくにん'], a: 'せきにん', explain: '責任（せきにん）！' }
    ],
    g5_sci_phys: [
      { q: 'ふりこの 1往復の 時間を 変えるのは どれ？', choices: ['ふりこの 長さ', 'おもりの 重さ', 'ふれはば（角度）', 'おもりの 色'], a: 'ふりこの 長さ', explain: 'ふりこが長いほど ゆっくり（時間が長く）、短いほど 速くなるよ！' },
      { q: '植物の 種が 発芽（はつが）するために 必要な 3つの条件は「水・空気」と あと1つは？', choices: ['てきとうな温度', '日光', 'ひりょう', '土'], a: 'てきとうな温度', explain: '発芽には「水・空気・適当な温度」が必要！（日光と肥料は発芽のあとの成長に必要だよ）' },
      { q: '電磁石の 力を 強くする 方法として 正しいものは？', choices: ['コイルの 巻き数を ふやす', '電流を 弱くする', '鉄しんを ぬく', '導線を 切る'], a: 'コイルの 巻き数を ふやす', explain: '「コイルの巻き数をふやす」または「電流を強くする」と 強くなるよ！' },
      { q: '日本の 天気は およそ どちらから どちらへ 変わることが 多い？', choices: ['西から 東', '東から 西', '北から 南', '南から 北'], a: '西から 東', explain: '偏西風の影響で 雲は 西から東へ 動くことが多いよ！' },
      { q: 'メダカの オスと メスを 見分ける ポイントは？', choices: ['背びれと しりびれの 形', '目の 色', 'うろこの 数', '泳ぐ 速さ'], a: '背びれと しりびれの 形', explain: 'オスは 背びれに切れこみがあり、しりびれが平行四辺形だよ！' }
    ],
    g5_soc_japan: [
      { q: '日本で いちばん 長い 川は どれ？', choices: ['信濃川（しなのがわ）', '利根川', '石狩川', '四万十川'], a: '信濃川（しなのがわ）', explain: '長さ日本一は 信濃川（367km）！ 流域面積1位は利根川だよ。' },
      { q: '日本で いちばん 面積が 大きい 湖は？', choices: ['琵琶湖（びわこ）', '霞ヶ浦', 'サロマ湖', '猪苗代湖'], a: '琵琶湖（びわこ）', explain: '滋賀県にある 琵琶湖が 日本一大きい湖だよ！' },
      { q: '日本の まわりを 囲む 海のうち、日本列島の 東側にある 大きな海は？', choices: ['太平洋', '日本海', '東シナ海', 'オホーツク海'], a: '太平洋', explain: '東が太平洋、西（大陸側）が日本海だよ！' },
      { q: '自動車の 生産が 日本一 さかんな 工業地帯は？', choices: ['中京工業地帯', '京浜工業地帯', '阪神工業地帯', '北九州工業地域'], a: '中京工業地帯', explain: '愛知県（豊田市など）を中心とする 中京工業地帯だよ！' },
      { q: '米づくりが さかんな「庄内平野」や「越後平野」がある 地方は？', choices: ['東北・中部（日本海側）', '九州', '四国', '沖縄'], a: '東北・中部（日本海側）', explain: '雪どけ水と 広い平野で おいしいお米が たくさんとれるよ！' }
    ],
    g5_en_can: [
      { q: '「わたしは 泳ぐことが できます」は 英語で？', choices: ['I can swim.', 'I like swim.', 'I am swim.', 'I do swim.'], a: 'I can swim.', explain: 'can（キャン）＝〜できる！', speak: 'I can swim.', speakLang: 'en-US' },
      { q: '英語で「医者（いしゃ）」は どれ？', choices: ['doctor', 'teacher', 'singer', 'farmer'], a: 'doctor', explain: 'doctor（ドクター）＝医者！', speak: 'doctor', speakLang: 'en-US' },
      { q: '英語で「獣医（どうぶつのお医者さん）」は どれ？', choices: ['vet', 'pilot', 'chef', 'nurse'], a: 'vet', explain: 'vet（ヴェット）＝獣医！', speak: 'vet', speakLang: 'en-US' },
      { q: '英語で「料理人（シェフ）」は どれ？', choices: ['chef', 'artist', 'dancer', 'baker'], a: 'chef', explain: 'chef（シェフ）＝料理人！', speak: 'chef', speakLang: 'en-US' },
      { q: '「ピアノを ひく」は 英語で？', choices: ['play the piano', 'swim the piano', 'run the piano', 'cook the piano'], a: 'play the piano', explain: '楽器をひくときは play the ＋ 楽器名 だよ！', speak: 'play the piano', speakLang: 'en-US' }
    ],
    g5_en_town: [
      { q: '道案内で「まっすぐ 進んで」は 英語で？', choices: ['Go straight.', 'Turn right.', 'Turn left.', 'Stop here.'], a: 'Go straight.', explain: 'Go straight（ゴー ストレート）＝まっすぐ進む！', speak: 'Go straight.', speakLang: 'en-US' },
      { q: '道案内で「右に 曲がって」は 英語で？', choices: ['Turn right.', 'Turn left.', 'Go straight.', 'Go back.'], a: 'Turn right.', explain: 'right＝右、left＝左 だよ！', speak: 'Turn right.', speakLang: 'en-US' },
      { q: '英語で「図書館」は どれ？', choices: ['library', 'hospital', 'station', 'museum'], a: 'library', explain: 'library（ライブラリー）＝図書館！', speak: 'library', speakLang: 'en-US' },
      { q: '英語で「駅（えき）」は どれ？', choices: ['station', 'park', 'school', 'post office'], a: 'station', explain: 'station（ステーション）＝駅！', speak: 'station', speakLang: 'en-US' },
      { q: '英語で「左に 曲がって」は どれ？', choices: ['Turn left.', 'Turn right.', 'Go straight.', 'Turn around.'], a: 'Turn left.', explain: 'Turn left（ターン レフト）＝左に曲がる！', speak: 'Turn left.', speakLang: 'en-US' }
    ],

    // ================= 6年 =================
    g6_jp_koji: [
      { q: '故事成語「矛盾（むじゅん）」の意味は？', choices: ['話や行動の つじつまが 合わないこと', 'とても かたい たて', 'なんでも できること', 'なかよく すること'], a: '話や行動の つじつまが 合わないこと', explain: '「どんな盾も通す矛」と「どんな矛も防ぐ盾」を同時に売った話が由来だよ！' },
      { q: '故事成語「五十歩百歩」の意味は？', choices: ['少しちがうだけで ほとんど同じ', '150歩 あるくこと', 'とても 大きなちがい', '一生けんめい 走ること'], a: '少しちがうだけで ほとんど同じ', explain: '50歩逃げた人も100歩逃げた人も 逃げたことには変わりない、という話だよ！' },
      { q: '故事成語「蛍雪の功（けいせつのこう）」の意味は？', choices: ['苦労しながら 勉強にはげむこと', '夏と冬に あそぶこと', '雪だるまを つくること', 'ほたるを さがすこと'], a: '苦労しながら 勉強にはげむこと', explain: 'ホタルの光や雪あかりで 勉強した昔の話が由来だよ！' },
      { q: '熟語「上下」「大小」「売買」のように、反対の意味の漢字の組み合わせは どれ？', choices: ['勝敗', '岩石', '読書', '大雨'], a: '勝敗', explain: '勝つ⇔敗れる の 反対の組み合わせだよ！' },
      { q: '故事成語「漁夫の利（ぎょふのり）」の意味は？', choices: ['争っている間に 第三者が得をする', 'さかなが たくさんつれる', 'みんなで 分けあう', 'うそが ばれる'], a: '争っている間に 第三者が得をする', explain: 'シギとハマグリが争っている間に 漁師が両方つかまえた話が由来だよ！' }
    ],
    g6_jp_kanji: [
      { q: '「憲法」の よみかたは？', choices: ['けんぽう', 'かんぽう', 'けんほう', 'のりのり'], a: 'けんぽう', explain: '日本国憲法（にほんこくけんぽう）！' },
      { q: '「尊敬」の よみかたは？', choices: ['そんけい', 'ぞんけい', 'そんきょう', 'とうけい'], a: 'そんけい', explain: '尊敬（そんけい）！ 相手をうやまう気持ちだよ。' },
      { q: '「創造」の よみかたは？', choices: ['そうぞう', 'しょうぞう', 'そうさく', 'つくり'], a: 'そうぞう', explain: '新しいものを作り出すことが「創造」、頭で思いえがくのが「想像」だよ！' },
      { q: '「宇宙」の よみかたは？', choices: ['うちゅう', 'うじゅう', 'そらちゅう', 'おうちゅう'], a: 'うちゅう', explain: '宇宙（うちゅう）！' },
      { q: '「伝統」の よみかたは？', choices: ['でんとう', 'てんとう', 'でんどう', 'つたえ'], a: 'でんとう', explain: '伝統（でんとう）！ 昔から受けつがれてきたものだよ。' }
    ],
    g6_sci_chem: [
      { q: '青色リトマス紙を 赤色に変える 水溶液の 性質は？', choices: ['酸性', 'アルカリ性', '中性', 'どく性'], a: '酸性', explain: '青→赤が「酸性」（レモン汁・炭酸水・うすい塩酸など）だよ！' },
      { q: '赤色リトマス紙を 青色に変える 水溶液は どれ？', choices: ['石灰水（アルカリ性）', '食塩水（中性）', '炭酸水（酸性）', '砂糖水（中性）'], a: '石灰水（アルカリ性）', explain: '赤→青は「アルカリ性」（石灰水・アンモニア水・重曹水など）だよ！' },
      { q: 'ものを 燃やす はたらきが ある 気体は どれ？', choices: ['酸素', '二酸化炭素', 'ちっ素', '水蒸気'], a: '酸素', explain: '酸素があると 激しく燃えるよ！ 二酸化炭素は 火を消すよ。' },
      { q: 'てこで、おもりを 小さい力で 持ち上げるには 力点を どこにする？', choices: ['支点から 遠くする', '支点に 近づける', '作用点と 同じにする', 'どこでも同じ'], a: '支点から 遠くする', explain: '支点から力点までの距離を 長くするほど 小さな力で持ち上がるよ！' },
      { q: '人の体で、血液を 全身に 送り出す ポンプの はたらきをする 臓器は？', choices: ['心臓', '肺', '胃', '小腸'], a: '心臓', explain: '心臓の拍動で 血液が全身をめぐるよ！' },
      { q: '石灰水を 白くにごらせる 気体は どれ？', choices: ['二酸化炭素', '酸素', 'ちっ素', '水素'], a: '二酸化炭素', explain: '息をはきこむと 二酸化炭素で 石灰水が白くにごるよ！' }
    ],
    g6_soc_hist: [
      { q: '縄文時代（じょうもんじだい）の 次に来た、稲作が 広まった 時代は？', choices: ['弥生時代', '古墳時代', '平安時代', '江戸時代'], a: '弥生時代', explain: '縄文 → 弥生（稲作・弥生土器）→ 古墳時代 だよ！' },
      { q: '鎌倉幕府（かまくらばくふ）を 開いた 武士は だれ？', choices: ['源頼朝（みなもとのよりとも）', '織田信長', '徳川家康', '聖徳太子'], a: '源頼朝（みなもとのよりとも）', explain: '1192年ごろ 源頼朝が 鎌倉幕府を開いたよ！' },
      { q: '江戸幕府（えどばくふ）を 開き、約260年つづく平和の土台をつくったのは？', choices: ['徳川家康', '豊臣秀吉', '織田信長', '坂本龍馬'], a: '徳川家康', explain: '関ヶ原の戦いのあと、1603年に 徳川家康が 江戸幕府を開いたよ！' },
      { q: '日本国憲法の 三大原則は「国民主権・基本的人権の尊重」と あと1つは？', choices: ['平和主義', '三権分立', '義務教育', '地方自治'], a: '平和主義', explain: '「国民主権」「基本的人権の尊重」「平和主義」の3つだよ！' },
      { q: '「十七条の憲法」をつくり、冠位十二階を 定めた 人物は？', choices: ['聖徳太子', '卑弥呼', '紫式部', '足利義満'], a: '聖徳太子', explain: '飛鳥時代に 聖徳太子（厩戸王）が 天皇中心の国づくりを進めたよ！' },
      { q: '奈良時代に 奈良の東大寺に 大仏を つくらせた 天皇は？', choices: ['聖武（しょうむ）天皇', '明治天皇', '桓武天皇', '天智天皇'], a: '聖武（しょうむ）天皇', explain: '仏教の力で 国を安定させようと 聖武天皇が大仏をつくったよ！' }
    ],
    g6_en_past: [
      { q: '「go（行く）」の 過去形「行った」は どれ？', choices: ['went', 'goed', 'ate', 'saw'], a: 'went', explain: 'go → went（ウェント）！ よく出る不規則動詞だよ。', speak: 'I went to Kyoto.', speakLang: 'en-US' },
      { q: '「eat（食べる）」の 過去形「食べた」は どれ？', choices: ['ate', 'eated', 'went', 'drank'], a: 'ate', explain: 'eat → ate（エイト）！', speak: 'I ate sushi.', speakLang: 'en-US' },
      { q: '「see（見る）」の 過去形「見た」は どれ？', choices: ['saw', 'seed', 'had', 'enjoyed'], a: 'saw', explain: 'see → saw（ソー）！', speak: 'I saw pandas.', speakLang: 'en-US' },
      { q: '「夏休みを 楽しみました」の「楽しんだ」は どれ？', choices: ['enjoyed', 'went', 'ate', 'visited'], a: 'enjoyed', explain: 'enjoy → enjoyed（エンジョイド）！', speak: 'I enjoyed summer vacation.', speakLang: 'en-US' },
      { q: '「〜を 訪ねた（行った）」は 英語で？', choices: ['visited', 'played', 'cooked', 'studied'], a: 'visited', explain: 'visit → visited（ヴィジティッド）！', speak: 'I visited Okinawa.', speakLang: 'en-US' }
    ],
    g6_en_world: [
      { q: '「わたしは 先生に なりたいです」は 英語で？', choices: ['I want to be a teacher.', 'I am a teacher.', 'I like a teacher.', 'I went to a teacher.'], a: 'I want to be a teacher.', explain: 'I want to be a 〜 ＝ 〜になりたいです！', speak: 'I want to be a teacher.', speakLang: 'en-US' },
      { q: '英語で「イタリア」は どれ？', choices: ['Italy', 'France', 'Australia', 'Brazil'], a: 'Italy', explain: 'Italy（イタリー）＝イタリア！ ピザやパスタが有名だよ。', speak: 'Italy', speakLang: 'en-US' },
      { q: '英語で「オーストラリア」は どれ？', choices: ['Australia', 'America', 'Canada', 'Egypt'], a: 'Australia', explain: 'Australia（オーストラリア）！ コアラやカンガルーがいるよ。', speak: 'Australia', speakLang: 'en-US' },
      { q: '「世界じゅうを 旅行したい」の「旅行する」は？', choices: ['travel', 'study', 'help', 'draw'], a: 'travel', explain: 'travel（トラベル）＝旅行する！', speak: 'travel', speakLang: 'en-US' },
      { q: '英語で「宇宙飛行士」は どれ？', choices: ['astronaut', 'scientist', 'pilot', 'designer'], a: 'astronaut', explain: 'astronaut（アストロノート）＝宇宙飛行士！', speak: 'astronaut', speakLang: 'en-US' }
    ]
  };

  App.CurriculumData = {
    GRADE_THEMES,
    SUBJECTS,
    UNITS,
    STATIC_BANK
  };
})(window.PuniBlast);
