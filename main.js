// =========================================================================
// 1. 47都道府県マスターデータ（人口：万人 を収録）
// =========================================================================
const REGION_COLORS = {
  hokkaido: '#93c5fd',
  tohoku: '#a5b4fc',
  kanto: '#86efac',
  chubu: '#fde047',
  kinki: '#fdba74',
  chugoku: '#fda4af',
  shikoku: '#d8b4fe',
  kyushu: '#fca5a5'
};

const REGION_NAMES = {
  hokkaido: '北海道地方',
  tohoku: '東北地方',
  kanto: '関東地方',
  chubu: '中部地方',
  kinki: '近畿地方',
  chugoku: '中国地方',
  shikoku: '四国地方',
  kyushu: '九州・沖縄地方'
};

const REGION_KANA = {
  hokkaido: 'ほっかいどうちほう',
  tohoku: 'とうほくちほう',
  kanto: 'かんとうちほう',
  chubu: 'ちゅうぶちほう',
  kinki: 'きんきちほう',
  chugoku: 'ちゅうごくちほう',
  shikoku: 'しこくちほう',
  kyushu: 'きゅうしゅうおきなわちほう'
};

let REGION_VIEWBOX = {
  all: '0 0 1000 1000',
  hokkaido_tohoku: '520 0 480 560',
  kanto: '580 450 260 260',
  chubu: '450 380 300 320',
  kinki: '350 520 260 260',
  chugoku_shikoku: '180 550 320 290',
  kyushu: '120 620 240 280',
  okinawa: '0 760 220 220',
  kyushu_okinawa: '0 580 340 420'
};

// 地図のスクロール拡大・縮小＆ドラッグ移動用の状態
const mapPanZoom = {
  vb: { x: 0, y: 0, w: 1000, h: 1000 },
  isDragging: false,
  dragMoved: false,
  justDragged: false,
  startClientX: 0,
  startClientY: 0,
  startVb: null,
  pinchDist: null
};

const TRICKY_IDS = ['tottori', 'shimane', 'ibaraki', 'ehime', 'niigata', 'gifu', 'shiga', 'gunma', 'tochigi', 'fukui', 'fukushima', 'fukuoka'];

const PREFECTURES = [
  { code: 1, id: 'hokkaido', name: '北海道', short: '北海道', kana: 'ほっかいどう', capital: '札幌', pop: 509, region: 'hokkaido', icon: '🐮', specialty: 'じゃがいも・酪農', trivia: '日本でいちばん面積が広く、おいしい農産物や海の幸がいっぱい！', kanjiTip: '「北」の書き順に気をつけよう。道は1つだけだよ。', neighbors: ['aomori'], labelOffset: { x: -32, y: 8 } },
  { code: 2, id: 'aomori', name: '青森県', short: '青森', kana: 'あおもりけん', capital: '青森', pop: 118, region: 'tohoku', icon: '🍎', specialty: 'りんご・ねぶた祭', trivia: '本州のいちばん北にあり、りんごの生産量が日本一！', kanjiTip: '「森」は木が3つ。', neighbors: ['hokkaido', 'akita', 'iwate'], labelOffset: { x: 0, y: 6 } },
  { code: 5, id: 'akita', name: '秋田県', short: '秋田', kana: 'あきたけん', capital: '秋田', pop: 91, region: 'tohoku', icon: '👹', specialty: 'あきたこまち・なまはげ', trivia: '日本海に面していて、おいしいお米や「なまはげ」が有名だよ。', kanjiTip: '「秋」と「田」で覚えやすいね。', neighbors: ['aomori', 'iwate', 'yamagata', 'miyagi'] },
  { code: 3, id: 'iwate', name: '岩手県', short: '岩手', kana: 'いわてけん', capital: '盛岡', pop: 116, region: 'tohoku', icon: '🍜', specialty: 'わんこそば・平泉', trivia: '北海道のつぎに面積が広い県！世界遺産の平泉があるよ。', kanjiTip: '「岩」は山の下に石。', neighbors: ['aomori', 'akita', 'miyagi'] },
  { code: 6, id: 'yamagata', name: '山形県', short: '山形', kana: 'やまがたけん', capital: '山形', pop: 103, region: 'tohoku', icon: '🍒', specialty: 'さくらんぼ', trivia: 'さくらんぼの生産量が日本一！最上川が流れているよ。', kanjiTip: '「山」と「形」。山梨や山口とまちがえないでね。', neighbors: ['akita', 'miyagi', 'fukushima', 'niigata'] },
  { code: 4, id: 'miyagi', name: '宮城県', short: '宮城', kana: 'みやぎけん', capital: '仙台', pop: 226, region: 'tohoku', icon: '🐮', specialty: '牛たん・松島', trivia: '日本三景の「松島」や、七夕まつりの仙台市があるよ。', kanjiTip: '「城」は「土」へんに「成」。', neighbors: ['iwate', 'akita', 'yamagata', 'fukushima'] },
  { code: 7, id: 'fukushima', name: '福島県', short: '福島', kana: 'ふくしまけん', capital: '福島', pop: 177, region: 'tohoku', icon: '🍑', specialty: 'もも・赤べこ', trivia: '全国で3番目に広く、海・山・盆地の自然がゆたかだよ。', kanjiTip: '福岡・福井とまちがえやすい！東北にあるのが「福島」。', neighbors: ['miyagi', 'yamagata', 'niigata', 'gunma', 'tochigi', 'ibaraki'] },
  { code: 10, id: 'gunma', name: '群馬県', short: '群馬', kana: 'ぐんまけん', capital: '前橋', pop: 190, region: 'kanto', icon: '♨️', specialty: '草津温泉・こんにゃく', trivia: 'こんにゃくいもの生産量が日本一！有名な温泉もたくさんあるよ。', kanjiTip: '「群」は「君」と「羊」。栃木と左右まちがえやすい！左（西）が群馬。', neighbors: ['fukushima', 'niigata', 'nagano', 'saitama', 'tochigi'] },
  { code: 9, id: 'tochigi', name: '栃木県', short: '栃木', kana: 'とちぎけん', capital: '宇都宮', pop: 190, region: 'kanto', icon: '🍓', specialty: 'いちご・日光東照宮', trivia: 'いちごの生産量が日本一！宇都宮のぎょうざも有名だよ。', kanjiTip: '「栃」は木へんに「万」＋「厂」。群馬の右（東）が栃木。', neighbors: ['fukushima', 'gunma', 'saitama', 'ibaraki'] },
  { code: 8, id: 'ibaraki', name: '茨城県', short: '茨城', kana: 'いばらきけん', capital: '水戸', pop: 282, region: 'kanto', icon: '🫘', specialty: '納豆・メロン', trivia: 'メロンやれんこんの生産量が日本一！太平洋に面しているよ。', kanjiTip: '超注意！「いばらぎ」ではなく「いばらき」。漢字は「茨木」× →「茨城」○！', neighbors: ['fukushima', 'tochigi', 'saitama', 'chiba'] },
  { code: 11, id: 'saitama', name: '埼玉県', short: '埼玉', kana: 'さいたまけん', capital: 'さいたま', pop: 733, region: 'kanto', icon: '🍘', specialty: '草加せんべい・ねぎ', trivia: '海のない内陸県。東京のすぐ北にあって人がたくさん住んでいるよ。', kanjiTip: '「埼」は「土」へんに「奇」（山へんではないよ！）。', neighbors: ['gunma', 'tochigi', 'ibaraki', 'chiba', 'tokyo', 'yamanashi', 'nagano'] },
  { code: 12, id: 'chiba', name: '千葉県', short: '千葉', kana: 'ちばけん', capital: '千葉', pop: 627, region: 'kanto', icon: '🥜', specialty: 'らっかせい・成田空港', trivia: '房総半島があり、らっかせいやしょうゆの生産量が日本一！', kanjiTip: '「千」と「葉」で覚えやすいよ。', neighbors: ['ibaraki', 'saitama', 'tokyo'], labelOffset: { x: 4, y: 4 } },
  { code: 13, id: 'tokyo', name: '東京都', short: '東京', kana: 'とうきょうと', capital: '東京', pop: 1410, region: 'kanto', icon: '🗼', specialty: '東京タワー・スカイツリー', trivia: '日本の首都！政治や経済の中心で、人口が日本一多いよ。', kanjiTip: '日本でたった1つの「都」。', neighbors: ['saitama', 'chiba', 'kanagawa', 'yamanashi'] },
  { code: 14, id: 'kanagawa', name: '神奈川県', short: '神奈川', kana: 'かながわけん', capital: '横浜', pop: 923, region: 'kanto', icon: '🚢', specialty: '横浜港・鎌倉大仏', trivia: '国際的な港町の横浜や、歴史ある鎌倉、温泉の箱根があるよ。', kanjiTip: '「奈」は「大」の下に「示」。', neighbors: ['tokyo', 'yamanashi', 'shizuoka'], labelOffset: { x: 0, y: 4 } },
  { code: 15, id: 'niigata', name: '新潟県', short: '新潟', kana: 'にいがたけん', capital: '新潟', pop: 213, region: 'chubu', icon: '🌾', specialty: 'コシヒカリ（お米）', trivia: '日本一長い信濃川が流れ、お米の生産量が全国トップクラス！', kanjiTip: '「潟」がむずかしい！さんずい＋「臼」＋「勹」＋「灬」。', neighbors: ['yamagata', 'fukushima', 'gunma', 'nagano', 'toyama'], labelOffset: { x: -4, y: 10 } },
  { code: 16, id: 'toyama', name: '富山県', short: '富山', kana: 'とやまけん', capital: '富山', pop: 101, region: 'chubu', icon: '🌷', specialty: 'チューリップ・ホタルイカ', trivia: '立山連峰と富山湾の自然がうつくしく、チューリップの球根が有名！', kanjiTip: '「富」のウかんむりの下は「一」「口」「田」。', neighbors: ['niigata', 'nagano', 'gifu', 'ishikawa'] },
  { code: 17, id: 'ishikawa', name: '石川県', short: '石川', kana: 'いしかわけん', capital: '金沢', pop: 111, region: 'chubu', icon: '✨', specialty: '金箔・兼六園', trivia: '日本海につき出た能登半島があり、伝統工芸の金箔や輪島塗が有名。', kanjiTip: '上に伸びる能登半島が目印！', neighbors: ['toyama', 'gifu', 'fukui'], labelOffset: { x: -6, y: 14 } },
  { code: 18, id: 'fukui', name: '福井県', short: '福井', kana: 'ふくいけん', capital: '福井', pop: 74, region: 'chubu', icon: '🦖', specialty: '恐竜化石・めがね', trivia: '日本でいちばん多く恐竜の化石が見つかっていて、めがね作りも日本一！', kanjiTip: '福島・福岡とまちがえやすい！日本海側（北陸）が「福井」。', neighbors: ['ishikawa', 'gifu', 'shiga', 'kyoto'] },
  { code: 20, id: 'nagano', name: '長野県', short: '長野', kana: 'ながのけん', capital: '長野', pop: 200, region: 'chubu', icon: '🥬', specialty: 'レタス・そば', trivia: '3000m級の山々に囲まれた「日本の屋根」。8つの県と接しているよ！', kanjiTip: '接する県が日本一多い（8県）！', neighbors: ['niigata', 'gunma', 'saitama', 'yamanashi', 'shizuoka', 'aichi', 'gifu', 'toyama'] },
  { code: 21, id: 'gifu', name: '岐阜県', short: '岐阜', kana: 'ぎふけん', capital: '岐阜', pop: 193, region: 'chubu', icon: '🏠', specialty: '白川郷・さるぼぼ', trivia: '合掌造りの白川郷があるよ。海のない内陸県なんだ。', kanjiTip: '「岐」は山へんに支、「阜」は独特の漢字なのでよく見て覚えよう！', neighbors: ['toyama', 'ishikawa', 'fukui', 'shiga', 'mie', 'aichi', 'nagano'] },
  { code: 19, id: 'yamanashi', name: '山梨県', short: '山梨', kana: 'やまなしけん', capital: '甲府', pop: 80, region: 'chubu', icon: '🍇', specialty: 'ぶどう・もも・富士山', trivia: 'ぶどうの生産量が日本一！静岡といっしょに富士山があるよ。', kanjiTip: '山形・山口とまちがえないでね。フルーツの「梨」が入るよ！', neighbors: ['nagano', 'saitama', 'tokyo', 'kanagawa', 'shizuoka'] },
  { code: 22, id: 'shizuoka', name: '静岡県', short: '静岡', kana: 'しずおかけん', capital: '静岡', pop: 355, region: 'chubu', icon: '🍵', specialty: 'お茶・富士山', trivia: '緑茶の生産量が日本一！富士山やうなぎの浜名湖もあるよ。', kanjiTip: '「岡」の字は岡山や福岡にも使われるよ。', neighbors: ['kanagawa', 'yamanashi', 'nagano', 'aichi'] },
  { code: 23, id: 'aichi', name: '愛知県', short: '愛知', kana: 'あいちけん', capital: '名古屋', pop: 748, region: 'chubu', icon: '🚗', specialty: '自動車工業・名古屋城', trivia: '自動車をつくる工業がさかんで、金のしゃちほこの名古屋城があるよ。', kanjiTip: '愛媛と「愛」が同じ！本州の真ん中が「愛知」。', neighbors: ['gifu', 'nagano', 'shizuoka', 'mie'] },
  { code: 25, id: 'shiga', name: '滋賀県', short: '滋賀', kana: 'しがけん', capital: '大津', pop: 141, region: 'kinki', icon: '🏞️', specialty: '琵琶湖・近江牛', trivia: '日本でいちばん大きい湖「琵琶湖」が県の約6分の1をしめているよ！', kanjiTip: '「滋」はさんずい＋ソ＋一＋幺幺。「佐賀」と読みが似ているよ。', neighbors: ['fukui', 'gifu', 'mie', 'kyoto'] },
  { code: 24, id: 'mie', name: '三重県', short: '三重', kana: 'みえけん', capital: '津', pop: 173, region: 'kinki', icon: '⛩️', specialty: '伊勢神宮・真珠', trivia: '伊勢神宮やリアス海岸の真珠養殖、鈴鹿サーキットが有名だよ。', kanjiTip: '県庁所在地の「津」は日本でいちばん短い名前！', neighbors: ['gifu', 'aichi', 'shiga', 'kyoto', 'nara', 'wakayama'] },
  { code: 26, id: 'kyoto', name: '京都府', short: '京都', kana: 'きょうとふ', capital: '京都', pop: 253, region: 'kinki', icon: '🏯', specialty: '金閣寺・清水寺', trivia: 'むかし1000年以上も日本の都だった場所。お寺や神社がたくさん！', kanjiTip: '「府」がつくのは京都府と大阪府の2つだけ。', neighbors: ['fukui', 'shiga', 'mie', 'nara', 'osaka', 'hyogo'] },
  { code: 29, id: 'nara', name: '奈良県', short: '奈良', kana: 'ならけん', capital: '奈良', pop: 130, region: 'kinki', icon: '🦌', specialty: '東大寺の大仏・しか', trivia: '世界最古の木造建築「法隆寺」や、奈良公園のしかが有名だよ。', kanjiTip: '「奈」は神奈川にも出てくるよ。', neighbors: ['kyoto', 'mie', 'wakayama', 'osaka'] },
  { code: 27, id: 'osaka', name: '大阪府', short: '大阪', kana: 'おおさかふ', capital: '大阪', pop: 878, region: 'kinki', icon: '🐙', specialty: 'たこやき・大阪城', trivia: '西日本の商業の中心地！「くいだおれの街」として有名だよ。', kanjiTip: '「阪」はこざとへんに「反」（「坂」ではないので注意！）。', neighbors: ['hyogo', 'kyoto', 'nara', 'wakayama'] },
  { code: 30, id: 'wakayama', name: '和歌山県', short: '和歌山', kana: 'わかやまけん', capital: '和歌山', pop: 89, region: 'kinki', icon: '🍊', specialty: 'みかん・うめ', trivia: 'みかんと梅の生産量が日本一！本州のいちばん南（潮岬）があるよ。', kanjiTip: '紀伊半島の下にあるのが和歌山県。', neighbors: ['osaka', 'nara', 'mie'] },
  { code: 28, id: 'hyogo', name: '兵庫県', short: '兵庫', kana: 'ひょうごけん', capital: '神戸', pop: 537, region: 'kinki', icon: '🏯', specialty: '姫路城・神戸牛', trivia: '北は日本海、南は瀬戸内海に面している！世界遺産の姫路城があるよ。', kanjiTip: '「兵」と「庫」。淡路島も兵庫県だよ。', neighbors: ['kyoto', 'osaka', 'tottori', 'okayama'] },
  { code: 31, id: 'tottori', name: '鳥取県', short: '鳥取', kana: 'とっとりけん', capital: '鳥取', pop: 54, region: 'chugoku', icon: '🐪', specialty: '鳥取砂丘・なし', trivia: '日本最大の砂丘「鳥取砂丘」や、二十世紀なしが有名だよ。', kanjiTip: '超注意！島根と左右まちがえやすい！右（東・近畿側）が「鳥取」。', neighbors: ['hyogo', 'okayama', 'hiroshima', 'shimane'] },
  { code: 32, id: 'shimane', name: '島根県', short: '島根', kana: 'しまねけん', capital: '松江', pop: 65, region: 'chugoku', icon: '⛩️', specialty: '出雲大社・しじみ', trivia: '神話のふるさと「出雲大社」や、世界遺産の石見銀山があるよ。', kanjiTip: '超注意！鳥取の左（西）が「島根」。「しまね」は左！', neighbors: ['tottori', 'hiroshima', 'yamaguchi'] },
  { code: 33, id: 'okayama', name: '岡山県', short: '岡山', kana: 'おかやまけん', capital: '岡山', pop: 185, region: 'chugoku', icon: '🍑', specialty: 'もも・マスカット', trivia: '晴れの日が多く「晴れの国」と呼ばれるよ。桃太郎伝説のふるさと！', kanjiTip: '瀬戸大橋で香川県とつながっているよ。', neighbors: ['hyogo', 'tottori', 'hiroshima'] },
  { code: 34, id: 'hiroshima', name: '広島県', short: '広島', kana: 'ひろしまけん', capital: '広島', pop: 274, region: 'chugoku', icon: '🦪', specialty: 'かき・厳島神社', trivia: 'かきの生産量が日本一！世界遺産の原爆ドームと厳島神社があるよ。', kanjiTip: '岡山の左（西）が広島県。', neighbors: ['okayama', 'tottori', 'shimane', 'yamaguchi'] },
  { code: 35, id: 'yamaguchi', name: '山口県', short: '山口', kana: 'やまぐちけん', capital: '山口', pop: 130, region: 'chugoku', icon: '🐡', specialty: 'ふぐ・秋吉台', trivia: '本州のいちばん西にあり、関門海峡をわたるとすぐ九州だよ。', kanjiTip: '本州の西のはしっこが「山口」。', neighbors: ['shimane', 'hiroshima', 'fukuoka'] },
  { code: 37, id: 'kagawa', name: '香川県', short: '香川', kana: 'かがわけん', capital: '高松', pop: 93, region: 'shikoku', icon: '🍜', specialty: 'さぬきうどん・オリーブ', trivia: '日本でいちばん面積が小さい県！さぬきうどんが大人気だよ。', kanjiTip: '四国の右上（北東）が香川県。', neighbors: ['ehime', 'tokushima'] },
  { code: 36, id: 'tokushima', name: '徳島県', short: '徳島', kana: 'とくしまけん', capital: '徳島', pop: 70, region: 'shikoku', icon: '🌀', specialty: '鳴門のうずしお・阿波おどり', trivia: 'ダイナミックな鳴門のうずしおや、夏の阿波おどりが有名だよ。', kanjiTip: '四国の右下（南東）が徳島県。', neighbors: ['kagawa', 'ehime', 'kochi'] },
  { code: 38, id: 'ehime', name: '愛媛県', short: '愛媛', kana: 'えひめけん', capital: '松山', pop: 129, region: 'shikoku', icon: '🍊', specialty: 'みかん・道後温泉', trivia: 'あたたかい瀬戸内海に面し、みかんや今治タオルが有名だよ。', kanjiTip: '「媛」は「女」へんに「爰」（「援」ではないので注意！）。四国の左上。', neighbors: ['kagawa', 'tokushima', 'kochi'] },
  { code: 39, id: 'kochi', name: '高知県', short: '高知', kana: 'こうちけん', capital: '高知', pop: 67, region: 'shikoku', icon: '🐟', specialty: 'かつお・四万十川', trivia: '太平洋に面して黒潮が流れ、かつおのたたきや清流・四万十川が有名！', kanjiTip: '四国の左下（南西）が高知県。', neighbors: ['ehime', 'tokushima'] },
  { code: 40, id: 'fukuoka', name: '福岡県', short: '福岡', kana: 'ふくおかけん', capital: '福岡', pop: 510, region: 'kyushu', icon: '🍜', specialty: '博多ラーメン・明太子', trivia: '九州でいちばん人口が多く、アジアへの玄関口として栄えているよ。', kanjiTip: '福島・福井とまちがえやすい！九州の北が「福岡」。', neighbors: ['yamaguchi', 'saga', 'oita', 'kumamoto'] },
  { code: 41, id: 'saga', name: '佐賀県', short: '佐賀', kana: 'さがけん', capital: '佐賀', pop: 79, region: 'kyushu', icon: '🏺', specialty: '有田焼・吉野ヶ里遺跡', trivia: '弥生時代の吉野ヶ里遺跡や、有明海ののり、有田焼が有名だよ。', kanjiTip: '「佐」はにんべんに左。滋賀とまちがえないでね！', neighbors: ['fukuoka', 'nagasaki'] },
  { code: 42, id: 'nagasaki', name: '長崎県', short: '長崎', kana: 'ながさきけん', capital: '長崎', pop: 127, region: 'kyushu', icon: '🍰', specialty: 'カステラ・ハウステンボス', trivia: '昔から外国との貿易がさかんで、島の数もとても多いよ。', kanjiTip: '九州のいちばん西が長崎県。', neighbors: ['saga'] },
  { code: 44, id: 'oita', name: '大分県', short: '大分', kana: 'おおいたけん', capital: '大分', pop: 110, region: 'kyushu', icon: '♨️', specialty: '別府温泉・かぼす', trivia: '温泉のわき出る量が日本一！「おんせん県」として有名だよ。', kanjiTip: '「おおぶん」ではなく「おおいた」と読むよ。', neighbors: ['fukuoka', 'kumamoto', 'miyazaki'] },
  { code: 43, id: 'kumamoto', name: '熊本県', short: '熊本', kana: 'くまもとけん', capital: '熊本', pop: 171, region: 'kyushu', icon: '🍅', specialty: 'すいか・トマト・阿蘇山', trivia: '巨大なカルデラをもつ阿蘇山や、すいか・トマトの生産量が日本一！', kanjiTip: '九州の真ん中にあるのが熊本県。', neighbors: ['fukuoka', 'oita', 'miyazaki', 'kagoshima'] },
  { code: 45, id: 'miyazaki', name: '宮崎県', short: '宮崎', kana: 'みやざきけん', capital: '宮崎', pop: 104, region: 'kyushu', icon: '🥭', specialty: 'マンゴー・ピーマン', trivia: 'あたたかい気候で太陽がいっぱい！マンゴーや地鶏が有名だよ。', kanjiTip: '「宮城」と似ているけど、南の九州にあるのが「宮崎」。', neighbors: ['oita', 'kumamoto', 'kagoshima'] },
  { code: 46, id: 'kagoshima', name: '鹿児島県', short: '鹿児島', kana: 'かごしまけん', capital: '鹿児島', pop: 155, region: 'kyushu', icon: '🌋', specialty: '桜島・さつまいも', trivia: '活火山の桜島や、世界遺産の屋久島があるよ。さつまいも日本一！', kanjiTip: '「鹿」と「児」の漢字に気をつけよう！', neighbors: ['kumamoto', 'miyazaki'] },
  { code: 47, id: 'okinawa', name: '沖縄県', short: '沖縄', kana: 'おきなわけん', capital: '那覇', pop: 147, region: 'kyushu', icon: '🌺', specialty: 'ゴーヤー・首里城', trivia: '日本のいちばん南にある県！青い海とサンゴ礁、独自の文化が魅力だよ。', kanjiTip: '「縄」の字は糸へんに「電」の上をとった形。', neighbors: [], labelOffset: { x: 0, y: 14 } }
];

const TERRAIN_FEATURES = [
  // ⛰️ 主な山脈・山地（小5社会・国土の地形）
  { id: 'hidaka', type: 'mountain', name: '日高山脈', kana: 'ひだかさんみゃく', refs: ['hokkaido'], dx: 18, dy: 28,
    desc: '北海道の中央から南へつづくけわしい山脈。豊かな自然がのこっているよ。' },
  { id: 'ou', type: 'mountain', name: '奥羽山脈', kana: 'おううさんみゃく', refs: ['iwate', 'akita'], dx: 0, dy: 5,
    desc: '東北地方の真ん中を南北に走る日本一長い山脈。日本海側と太平洋側の気候を分けるよ。' },
  { id: 'echigo', type: 'mountain', name: '越後山脈', kana: 'えちごさんみゃく', refs: ['niigata', 'fukushima', 'gunma'], dx: 0, dy: 4,
    desc: '新潟県と福島・群馬県のさかいにある山脈。冬は北西の季節風がぶつかり大雪がふるよ。' },
  { id: 'hida', type: 'mountain', name: '飛騨山脈(北アルプス)', kana: 'ひださんみゃく', refs: ['toyama', 'nagano', 'gifu'], dx: -4, dy: -10,
    desc: '3000m級の山々がつらなる「日本アルプス」の北側。立山や穂高岳が有名だよ。' },
  { id: 'kiso_akaishi', type: 'mountain', name: '木曽・赤石山脈', kana: 'きそ・あかいしさんみゃく', refs: ['nagano', 'yamanashi', 'shizuoka'], dx: -2, dy: 8,
    desc: '日本アルプスの中央（木曽山脈）と南（赤石山脈）。「日本の屋根」と呼ばれる高い山々だよ。' },
  { id: 'chugoku_m', type: 'mountain', name: '中国山地', kana: 'ちゅうごくさんち', refs: ['shimane', 'hiroshima'], dx: 5, dy: 0,
    desc: '中国地方の中央を東西に走るなだらかな山地。北の山陰と南の山陽で気候がちがうよ。' },
  { id: 'shikoku_m', type: 'mountain', name: '四国山地', kana: 'しこくさんち', refs: ['ehime', 'kochi'], dx: 5, dy: 0,
    desc: '四国の中央を東西に走る山地。南側（高知）は夏に雨が多く、北側（瀬戸内）は雨が少なめだよ。' },
  { id: 'kyushu_m', type: 'mountain', name: '九州山地', kana: 'きゅうしゅうさんち', refs: ['kumamoto', 'miyazaki'], dx: 0, dy: 0,
    desc: '九州の中央部を走る山地。近くには阿蘇山などの火山もあり、豊かな森が広がっているよ。' },

  // 〰️ 主な川（小5社会・国土の地形）
  { id: 'ishikari', type: 'river', name: '石狩川', kana: 'いしかりがわ', refs: ['hokkaido'], dx: -22, dy: -6,
    desc: '北海道でいちばん長く、全国3位の長さの川。下流には稲作がさかんな石狩平野が広がるよ。' },
  { id: 'kitakami', type: 'river', name: '北上川', kana: 'きたかみがわ', refs: ['iwate', 'miyagi'], dx: 12, dy: 0,
    desc: '東北地方でいちばん長い川。岩手県から宮城県を通って太平洋へそそぐよ。' },
  { id: 'mogami', type: 'river', name: '最上川', kana: 'もがみがわ', refs: ['yamagata'], dx: -8, dy: 2,
    desc: '山形県を流れて日本海へそそぐ川。下流の庄内平野はおいしいお米の産地だよ。' },
  { id: 'shinano', type: 'river', name: '信濃川', kana: 'しなのがわ', refs: ['niigata'], dx: -6, dy: 12,
    desc: '長さ367kmで日本一長い川！長野県（千曲川）から新潟県を通り、越後平野をつくっているよ。' },
  { id: 'tone', type: 'river', name: '利根川', kana: 'とねがわ', refs: ['ibaraki', 'chiba'], dx: -8, dy: -4,
    desc: '川に水が集まる面積（流域面積）が日本一！関東平野を流れ、首都圏の水がめになっているよ。' },
  { id: 'kiso_r', type: 'river', name: '木曽川', kana: 'きそがわ', refs: ['gifu', 'aichi'], dx: -4, dy: 12,
    desc: '長野県から岐阜・愛知・三重を流れる川。長良川・揖斐川とともに濃尾平野をつくったよ。' },
  { id: 'yoshino', type: 'river', name: '吉野川', kana: 'よしのがわ', refs: ['tokushima'], dx: 4, dy: -2,
    desc: '四国山地をぬけて徳島県を流れる川。「四国三郎」と呼ばれ、下流には徳島平野が広がるよ。' },
  { id: 'chikugo', type: 'river', name: '筑後川', kana: 'ちくごがわ', refs: ['fukuoka', 'saga'], dx: 0, dy: 6,
    desc: '九州でいちばん長い川。下流の筑紫平野は九州一の米どころとして知られているよ。' }
];

// =========================================================================
// 2. アプリ状態管理
// =========================================================================
let prefGeometry = {};
let mapLoaded = false;

let state = {
  mode: 'explore',
  textMode: 'kanji',
  soundOn: false,
  selectedPrefId: null,
  homePrefId: null,
  zoomRegion: 'all',
  layers: {
    labels: true,
    icons: false,
    terrain: false,
    heatmap: false
  },
  weakMap: {},
  quiz: {
    active: false,
    locked: false,
    questions: [],
    currentIndex: 0,
    correct: 0,
    wrong: 0,
    missedThisRound: [],
    hintUsed: false,
    timerSec: 0,
    timerId: null
  },
  battle: {
    originPrefId: null,
    pendingStartPrefId: null,
    pendingEquipPrefId: null,
    widgetFocus: 'equipped',
    conquered: [],
    equippedSkillId: null,
    level: 1,
    difficulty: 'normal',
    selectedTargetId: null,
    resetConfirm: false,
    inArena: false,
    enemyHp: 300,
    enemyMaxHp: 300,
    enemyAtkDmg: 18,
    playerHp: 150,
    playerMaxHp: 150,
    sp: 0,
    enemyAtkGauge: 0,
    stunMs: 0,
    buffTurns: 0,
    barrierCount: 0,
    counterActive: false,
    debuffMs: 0,
    slowMs: 0,
    combo: 0,
    loopId: null,
    promptQueue: [],
    currentPrompt: null,
    tokens: [],
    tokenIdx: 0,
    typedConfirmed: '',
    typedBuf: '',
    allowExtraN: false
  },
  board: {
    revealed: {},
    drawMode: false,
    penColor: '#ef4444',
    isFullscreen: false
  },
  blank: {
    brushColor: '#fef08a',
    painted: {}
  }
};

function loadSavedData() {
  try {
    const savedWeak = localStorage.getItem('japan_map_weak');
    if (savedWeak) {
      const parsedWeak = JSON.parse(savedWeak);
      if (parsedWeak && typeof parsedWeak === 'object' && !Array.isArray(parsedWeak)) {
        state.weakMap = parsedWeak;
      }
    }
    const savedHome = localStorage.getItem('japan_map_home');
    if (savedHome) state.homePrefId = savedHome;
    const savedBattle = localStorage.getItem('japan_map_battle_v1');
    if (savedBattle) {
      const b = JSON.parse(savedBattle);
      if (b && typeof b === 'object') {
        if (Array.isArray(b.conquered)) state.battle.conquered = b.conquered;
        if (b.originPrefId) state.battle.originPrefId = b.originPrefId;
        else if (state.battle.conquered.length > 0) state.battle.originPrefId = state.battle.conquered[0];
        if (b.equippedSkillId) state.battle.equippedSkillId = b.equippedSkillId;
        if ([1, 2, 3].includes(b.level)) state.battle.level = b.level;
        if (['easy', 'normal', 'hard'].includes(b.difficulty)) state.battle.difficulty = b.difficulty;
      }
    }
  } catch (e) {
    console.warn('Storage load skipped:', e);
  }
}

function saveData() {
  try {
    localStorage.setItem('japan_map_weak', JSON.stringify(state.weakMap));
    if (state.homePrefId) {
      localStorage.setItem('japan_map_home', state.homePrefId);
    }
    localStorage.setItem('japan_map_battle_v1', JSON.stringify({
      originPrefId: state.battle.originPrefId,
      conquered: state.battle.conquered,
      equippedSkillId: state.battle.equippedSkillId,
      level: state.battle.level,
      difficulty: state.battle.difficulty
    }));
  } catch (e) {
    console.warn('Storage save skipped:', e);
  }
}

// =========================================================================
// 3. 効果音・和風ゲームBGM（Tone.js内蔵）・透過PNGキャラ自動表示
// =========================================================================
let synth = null;
let bgmLeadSynth = null;
let bgmBassSynth = null;
let bgmTimerId = null;
let bgmCurrentTrack = null; // 'map' | 'battle'
let bgmStep = 0;
let lastSoundTime = 0;

function ensureSynths() {
  if (typeof Tone === 'undefined') return false;
  try {
    if (!synth) {
      synth = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.005, decay: 0.12, sustain: 0.1, release: 0.2 }
      }).toDestination();
      synth.volume.value = -8;
    }
    if (!bgmLeadSynth) {
      bgmLeadSynth = new Tone.Synth({
        oscillator: { type: 'square' },
        envelope: { attack: 0.01, decay: 0.15, sustain: 0.15, release: 0.15 }
      }).toDestination();
      bgmLeadSynth.volume.value = -21;
    }
    if (!bgmBassSynth) {
      bgmBassSynth = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.2, release: 0.2 }
      }).toDestination();
      bgmBassSynth.volume.value = -19;
    }
    return true;
  } catch (e) {
    return false;
  }
}

// 和風ヨナ抜き音階ベースの2種類のBGMパターン
const BGM_TRACKS = {
  // 落ち着いた冒険・日本地図マップ用BGM（ゆったり）
  map: {
    intervalMs: 260,
    lead: [
      'D5', null, 'E5', 'G5', 'A5', null, 'G5', 'E5',
      'D5', null, 'B4', 'D5', 'E5', null, null, null,
      'G5', null, 'A5', 'B5', 'A5', null, 'G5', 'E5',
      'D5', 'E5', 'G5', 'E5', 'D5', null, null, null
    ],
    bass: [
      'D3', null, null, null, 'A2', null, null, null,
      'B2', null, null, null, 'E3', null, 'A2', null,
      'G2', null, null, null, 'D3', null, null, null,
      'G2', null, 'A2', null, 'D3', null, null, null
    ]
  },
  // 熱い戦国・和風タイピングバトル用BGM（アップテンポ）
  battle: {
    intervalMs: 155,
    lead: [
      'E5', 'E5', 'G5', 'A5', 'B5', null, 'A5', 'G5',
      'E5', 'D5', 'E5', 'G5', 'A5', null, 'G5', null,
      'B5', 'B5', 'D6', 'B5', 'A5', 'G5', 'E5', 'G5',
      'A5', 'G5', 'E5', 'D5', 'E5', null, null, null
    ],
    bass: [
      'E2', 'E3', 'E2', 'E3', 'G2', 'G3', 'A2', 'A3',
      'E2', 'E3', 'D2', 'D3', 'A2', 'A3', 'B2', 'B3',
      'C3', 'C4', 'D3', 'D4', 'E3', 'E4', 'G2', 'G3',
      'A2', 'A3', 'B2', 'B3', 'E2', 'E3', 'E2', null
    ]
  }
};

function startBgmTrack(trackName) {
  if (!state.soundOn) return;
  if (bgmCurrentTrack === trackName && bgmTimerId) return;
  stopAllBgm();
  if (!ensureSynths()) return;

  const track = BGM_TRACKS[trackName];
  if (!track) return;
  bgmCurrentTrack = trackName;
  bgmStep = 0;

  bgmTimerId = setInterval(() => {
    if (!state.soundOn) {
      stopAllBgm();
      return;
    }
    try {
      const idx = bgmStep % track.lead.length;
      const lNote = track.lead[idx];
      const bNote = track.bass[idx];
      const now = Tone.now();
      if (lNote && bgmLeadSynth) bgmLeadSynth.triggerAttackRelease(lNote, '16n', now);
      if (bNote && bgmBassSynth) bgmBassSynth.triggerAttackRelease(bNote, '8n', now);
      bgmStep++;
    } catch (e) {}
  }, track.intervalMs);
}

function stopAllBgm() {
  if (bgmTimerId) {
    clearInterval(bgmTimerId);
    bgmTimerId = null;
  }
  bgmCurrentTrack = null;
}

function playBattleBgm() {
  startBgmTrack('battle');
}

function stopBattleBgm() {
  if (state.soundOn) {
    startBgmTrack('map');
  } else {
    stopAllBgm();
  }
}

function renderCharVisual(containerEl, prefId, fallbackEmoji, imgClass = 'w-full h-full object-contain p-1') {
  if (!containerEl) return;
  containerEl.innerHTML = '';
  const img = document.createElement('img');
  img.src = `images/${prefId}.png`;
  img.alt = prefId;
  img.className = imgClass;
  img.onerror = () => {
    containerEl.textContent = fallbackEmoji;
  };
  containerEl.appendChild(img);
}

function playSound(type) {
  if (!state.soundOn || !ensureSynths()) return;
  try {
    const nowMs = Date.now();
    // 同じタイミングでの二重発音を防止
    if (type === 'click' && nowMs - lastSoundTime < 45) return;
    lastSoundTime = nowMs;

    const now = Tone.now();
    if (type === 'click') {
      synth.triggerAttackRelease('G5', '64n', now);
    } else if (type === 'type') {
      synth.triggerAttackRelease('C6', '64n', now);
    } else if (type === 'toggle') {
      synth.triggerAttackRelease('E5', '32n', now);
    } else if (type === 'correct') {
      synth.triggerAttackRelease('E5', '16n', now);
      synth.triggerAttackRelease('G5', '8n', now + 0.07);
    } else if (type === 'wrong') {
      synth.triggerAttackRelease('C3', '16n', now);
      synth.triggerAttackRelease('B2', '8n', now + 0.09);
    } else if (type === 'skill') {
      synth.triggerAttackRelease('D5', '32n', now);
      synth.triggerAttackRelease('A5', '32n', now + 0.06);
      synth.triggerAttackRelease('D6', '8n', now + 0.12);
    } else if (type === 'heal') {
      synth.triggerAttackRelease('G5', '32n', now);
      synth.triggerAttackRelease('B5', '32n', now + 0.07);
      synth.triggerAttackRelease('D6', '8n', now + 0.14);
    } else if (type === 'fanfare') {
      synth.triggerAttackRelease(['C5', 'E5', 'G5'], '8n', now);
      synth.triggerAttackRelease(['E5', 'G5', 'C6'], '4n', now + 0.14);
    }
  } catch (e) {
    console.warn('Audio playback skipped:', e);
  }
}

// 画面上のすべてのボタン操作に自動でクリック音を付与（押し心地UP！）
document.addEventListener('click', (e) => {
  if (!state.soundOn) return;
  const target = e.target && e.target.closest ? e.target.closest('button, select, input[type="checkbox"]') : null;
  if (target) {
    playSound('click');
  }
}, true);

async function toggleSound() {
  state.soundOn = !state.soundOn;
  const btn = document.getElementById('btn-sound');
  const titleBtn = document.getElementById('title-btn-sound');
  if (state.soundOn) {
    try {
      if (typeof Tone !== 'undefined') await Tone.start();
    } catch (e) {}
    btn.textContent = '🔊';
    btn.classList.add('bg-amber-400', 'text-slate-950', 'border-amber-200');
    btn.classList.remove('bg-slate-800', 'text-slate-200', 'border-slate-600');
    if (titleBtn) {
      titleBtn.innerHTML = '<span>🔊</span><span>音：ON</span>';
      titleBtn.classList.add('bg-amber-400', 'text-slate-950', 'border-amber-200');
      titleBtn.classList.remove('bg-slate-800', 'text-white', 'border-slate-500');
    }
    playSound('correct');
    startBgmTrack(state.battle.inArena ? 'battle' : 'map');
    showToast('🔊 効果音・和風BGMをONにしました');
  } else {
    btn.textContent = '🔇';
    btn.classList.remove('bg-amber-400', 'text-slate-950', 'border-amber-200');
    btn.classList.add('bg-slate-800', 'text-slate-200', 'border-slate-600');
    if (titleBtn) {
      titleBtn.innerHTML = '<span>🔇</span><span>音：OFF</span>';
      titleBtn.classList.remove('bg-amber-400', 'text-slate-950', 'border-amber-200');
      titleBtn.classList.add('bg-slate-800', 'text-white', 'border-slate-500');
    }
    stopAllBgm();
    showToast('🔇 効果音・BGMをOFF（サイレント）にしました');
  }
}

// =========================================================================
// 4. 文字表示レベル切替
// =========================================================================
function cycleTextMode() {
  state.textMode = state.textMode === 'kanji' ? 'hiragana' : 'kanji';
  const label = state.textMode === 'kanji' ? '漢字' : 'ひらがな';
  document.getElementById('btn-text-mode').textContent = label;

  playSound('click');
  renderMap();
  if (state.selectedPrefId) showPrefDetail(state.selectedPrefId);
  if (state.quiz.active) updateQuizQuestionUI();
  showToast(`文字表示を「${label}」に切り替えました`);
}

function formatPrefName(pref, isShort = false) {
  if (state.textMode === 'hiragana') {
    if (isShort) {
      return pref.id === 'hokkaido' ? 'ほっかいどう' : pref.kana.replace(/(けん|ふ|と)$/, '');
    }
    return pref.kana;
  }
  return isShort ? pref.short : pref.name;
}

// =========================================================================
// 5. 本物の形の日本地図SVGの読み込み＆描画エンジン
// =========================================================================
async function loadRealJapanMap() {
  const urls = [
    'https://cdn.jsdelivr.net/gh/geolonia/japanese-prefectures@master/map-full.svg',
    'https://raw.githubusercontent.com/geolonia/japanese-prefectures/master/map-full.svg',
    'https://geolonia.github.io/japanese-prefectures/map-full.svg'
  ];

  let svgText = null;
  for (const url of urls) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        svgText = await res.text();
        break;
      }
    } catch (e) {
      console.warn('SVG fetch failed for', url, e);
    }
  }

  const loadingEl = document.getElementById('map-loading');
  if (!svgText) {
    loadingEl.innerHTML = '<div class="text-center p-4"><p class="text-sm font-bold text-rose-700">地図データの読み込みに失敗しました。</p><p class="text-xs text-slate-600 mt-1">インターネット接続を確認して再読み込みしてください。</p></div>';
    return;
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(svgText, 'image/svg+xml');
  const importedSvg = doc.querySelector('svg');
  if (!importedSvg) {
    loadingEl.innerHTML = '<div class="text-center p-4"><p class="text-sm font-bold text-rose-400">地図データの解析に失敗しました。</p></div>';
    return;
  }
  const prefLayer = document.getElementById('prefectures-layer');
  prefLayer.innerHTML = '';

  const vb = importedSvg.getAttribute('viewBox') || '0 0 1000 1000';
  document.getElementById('japan-map-svg').setAttribute('viewBox', vb);
  REGION_VIEWBOX.all = vb;
  const parts = vb.split(/\s+/).map(Number);
  if (parts.length === 4 && parts.every(n => !isNaN(n))) {
    mapPanZoom.vb = { x: parts[0], y: parts[1], w: parts[2], h: parts[3] };
  }

  const boundary = importedSvg.querySelector('.boundary-line');
  if (boundary) {
    const clonedBoundary = document.importNode(boundary, true);
    clonedBoundary.setAttribute('stroke', '#64748b');
    clonedBoundary.setAttribute('stroke-width', '2');
    clonedBoundary.setAttribute('stroke-dasharray', '6,4');
    clonedBoundary.setAttribute('fill', 'none');
    prefLayer.appendChild(clonedBoundary);
  }

  const prefGroups = importedSvg.querySelectorAll('.prefecture');
  prefGroups.forEach(origG => {
    const code = parseInt(origG.getAttribute('data-code'), 10);
    const pref = PREFECTURES.find(p => p.code === code);
    if (!pref) return;

    const g = document.importNode(origG, true);
    g.setAttribute('id', `pref-g-${pref.id}`);
    g.setAttribute('class', 'pref-group');
    g.setAttribute('data-id', pref.id);

    g.querySelectorAll('title').forEach(t => t.remove());
    g.querySelectorAll('path, polygon, rect, circle, polyline').forEach(shape => {
      shape.classList.add('pref-shape');
      shape.removeAttribute('style');
    });

    g.addEventListener('click', () => handlePrefClick(pref.id));
    prefLayer.appendChild(g);
  });

  loadingEl.classList.add('hidden');
  computePrefectureGeometries();
  computeRegionViewBoxes();

  mapLoaded = true;
  renderMap();
}

// 親<g>のtransformを正確に反映してルートSVG座標上の中心とBBoxを計算
function transformBBoxToRoot(svg, el, bbox) {
  try {
    const rootCTM = svg.getScreenCTM();
    const elCTM = el.getScreenCTM();
    if (rootCTM && elCTM) {
      const m = rootCTM.inverse().multiply(elCTM);
      const pts = [
        new DOMPoint(bbox.x, bbox.y).matrixTransform(m),
        new DOMPoint(bbox.x + bbox.width, bbox.y).matrixTransform(m),
        new DOMPoint(bbox.x, bbox.y + bbox.height).matrixTransform(m),
        new DOMPoint(bbox.x + bbox.width, bbox.y + bbox.height).matrixTransform(m)
      ];
      const minX = Math.min(...pts.map(p => p.x));
      const maxX = Math.max(...pts.map(p => p.x));
      const minY = Math.min(...pts.map(p => p.y));
      const maxY = Math.max(...pts.map(p => p.y));
      return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }
  } catch (e) {}
  return bbox;
}

function computePrefectureGeometries() {
  const svg = document.getElementById('japan-map-svg');
  PREFECTURES.forEach(p => {
    const g = document.getElementById(`pref-g-${p.id}`);
    if (!g) return;
    const shapes = g.querySelectorAll('.pref-shape');
    let bestBox = null;
    let maxArea = -1;

    shapes.forEach(s => {
      try {
        const rawB = s.getBBox();
        const rootB = transformBBoxToRoot(svg, s, rawB);
        const area = rootB.width * rootB.height;
        if (area > maxArea) {
          maxArea = area;
          bestBox = rootB;
        }
      } catch (e) {}
    });

    if (!bestBox) {
      try {
        bestBox = transformBBoxToRoot(svg, g, g.getBBox());
      } catch (e) {
        bestBox = { x: 500, y: 500, width: 20, height: 20 };
      }
    }
    const offset = p.labelOffset || { x: 0, y: 0 };
    prefGeometry[p.id] = {
      cx: bestBox.x + bestBox.width / 2 + offset.x,
      cy: bestBox.y + bestBox.height / 2 + offset.y,
      w: bestBox.width,
      h: bestBox.height,
      bbox: bestBox
    };
  });

  // 東京は離島の影響で中心が南の海にずれるため、本州側（埼玉・神奈川の間）に補正
  if (prefGeometry.tokyo && prefGeometry.saitama && prefGeometry.kanagawa) {
    prefGeometry.tokyo.cx = prefGeometry.saitama.cx * 0.52 + prefGeometry.kanagawa.cx * 0.48;
    prefGeometry.tokyo.cy = prefGeometry.saitama.cy * 0.44 + prefGeometry.kanagawa.cy * 0.56;
  }
}

function computeRegionViewBoxes() {
  const regionDefs = {
    hokkaido_tohoku: p => p.region === 'hokkaido' || p.region === 'tohoku',
    kanto: p => p.region === 'kanto',
    chubu: p => p.region === 'chubu',
    kinki: p => p.region === 'kinki',
    chugoku_shikoku: p => p.region === 'chugoku' || p.region === 'shikoku',
    kyushu: p => p.region === 'kyushu' && p.id !== 'okinawa',
    okinawa: p => p.id === 'okinawa',
    kyushu_okinawa: p => p.region === 'kyushu'
  };

  Object.entries(regionDefs).forEach(([key, filterFn]) => {
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    PREFECTURES.filter(filterFn).forEach(p => {
      const geom = prefGeometry[p.id];
      if (!geom || !geom.bbox) return;
      const b = geom.bbox;
      minX = Math.min(minX, b.x);
      minY = Math.min(minY, b.y);
      maxX = Math.max(maxX, b.x + b.width);
      maxY = Math.max(maxY, b.y + b.height);
    });
    if (minX < Infinity) {
      const pad = key === 'okinawa' ? 40 : (key === 'kyushu_okinawa' ? 45 : 35);
      const x = Math.max(0, Math.floor(minX - pad));
      const y = Math.max(0, Math.floor(minY - pad));
      const w = Math.min(1000 - x, Math.ceil(maxX - minX + pad * 2));
      const h = Math.min(1000 - y, Math.ceil(maxY - minY + pad * 2));
      REGION_VIEWBOX[key] = `${x} ${y} ${w} ${h}`;
    }
  });
}

function getPrefFillColor(p) {
  if (state.mode === 'blank') {
    return state.blank.painted[p.id] || '#ffffff';
  }
  if (state.mode === 'battle') {
    if (state.battle.conquered.length === 0) {
      return state.battle.pendingStartPrefId === p.id ? '#fbbf24' : '#3b5578';
    }
    if (state.battle.conquered.includes(p.id)) return '#0ea5e9';
    const attackable = getBattleAttackableIds();
    if (attackable.includes(p.id)) {
      return state.battle.selectedTargetId === p.id ? '#f59e0b' : '#fbbf24';
    }
    return '#334155';
  }
  if (state.mode === 'quiz' && state.quiz.active) {
    return REGION_COLORS[p.region];
  }
  if (state.mode === 'explore' && state.layers.heatmap) {
    const misses = state.weakMap[p.id] || 0;
    if (misses >= 3) return 'url(#weak-high-pattern)';
    if (misses >= 1) return '#fcd34d';
    return '#f8fafc';
  }
  return REGION_COLORS[p.region];
}

function renderMap() {
  if (!mapLoaded) return;

  const labelsLayer = document.getElementById('labels-layer');
  const iconsLayer = document.getElementById('icons-layer');
  const terrainLayer = document.getElementById('terrain-layer');
  const homeLayer = document.getElementById('home-badge-layer');
  const seaBg = document.getElementById('svg-sea-bg');
  const seaGrid = document.getElementById('svg-sea-grid');
  const compassDeco = document.getElementById('sea-compass-deco');
  const prefLayer = document.getElementById('prefectures-layer');

  const blankOptSeaEl = document.getElementById('blank-opt-sea');
  const blankOptLabelsEl = document.getElementById('blank-opt-labels');
  const whiteSea = state.mode === 'blank' && !!(blankOptSeaEl && blankOptSeaEl.checked);
  const isBattleMode = state.mode === 'battle';
  if (whiteSea) {
    seaBg.setAttribute('fill', '#ffffff');
    if (seaGrid) seaGrid.setAttribute('opacity', '0');
    document.getElementById('map-wrapper').style.backgroundColor = '#ffffff';
    if (prefLayer) prefLayer.removeAttribute('filter');
    if (compassDeco) compassDeco.style.opacity = '0';
  } else if (isBattleMode) {
    seaBg.setAttribute('fill', 'url(#battle-sea-grad)');
    if (seaGrid) {
      seaGrid.setAttribute('fill', 'url(#sea-grid-dark)');
      seaGrid.setAttribute('opacity', '1');
    }
    document.getElementById('map-wrapper').style.backgroundColor = '#0a162c';
    if (prefLayer) prefLayer.setAttribute('filter', 'url(#island-shadow)');
    if (compassDeco) compassDeco.style.opacity = '0.22';
  } else {
    seaBg.setAttribute('fill', 'url(#adventure-sea-grad)');
    if (seaGrid) {
      seaGrid.setAttribute('fill', 'url(#sea-grid-light)');
      seaGrid.setAttribute('opacity', '1');
    }
    document.getElementById('map-wrapper').style.backgroundColor = '#5cc4f5';
    if (prefLayer) prefLayer.setAttribute('filter', 'url(#island-shadow)');
    if (compassDeco) compassDeco.style.opacity = '0.18';
  }

  labelsLayer.innerHTML = '';
  iconsLayer.innerHTML = '';
  homeLayer.innerHTML = '';

  const svgNS = 'http://www.w3.org/2000/svg';
  const isZoomed = state.zoomRegion !== 'all';
  const battleAttackable = state.mode === 'battle' ? getBattleAttackableIds() : [];

  PREFECTURES.forEach(p => {
    const g = document.getElementById(`pref-g-${p.id}`);
    const geom = prefGeometry[p.id];
    if (!g || !geom) return;

    const fill = getPrefFillColor(p);
    const isSelected = (state.mode === 'explore' && state.selectedPrefId === p.id) ||
                       (state.mode === 'battle' && state.battle.selectedTargetId === p.id);
    const isAttackable = state.mode === 'battle' && battleAttackable.includes(p.id);
    const isConquered = state.mode === 'battle' && state.battle.conquered.includes(p.id);

    let strokeColor = '#ffffff';
    let strokeWidth = '1.1';
    if (state.mode === 'blank') {
      strokeColor = '#334155';
      strokeWidth = '1.3';
    } else if (isBattleMode) {
      if (state.battle.conquered.length === 0) {
        strokeColor = state.battle.pendingStartPrefId === p.id ? '#fef08a' : '#93c5fd';
        strokeWidth = state.battle.pendingStartPrefId === p.id ? '2.8' : '1.2';
      } else if (isSelected) { strokeColor = '#fef08a'; strokeWidth = '3.0'; }
      else if (isAttackable) { strokeColor = '#fef08a'; strokeWidth = '2.0'; }
      else if (isConquered) { strokeColor = '#bae6fd'; strokeWidth = '1.5'; }
      else { strokeColor = '#64748b'; strokeWidth = '1.0'; }
    } else if (isSelected) {
      strokeColor = '#0284c7';
      strokeWidth = '2.8';
    }

    g.classList.toggle('pref-attackable', isAttackable);

    g.querySelectorAll('.pref-shape').forEach(shape => {
      shape.setAttribute('fill', fill);
      shape.setAttribute('stroke', strokeColor);
      shape.setAttribute('stroke-width', strokeWidth);
    });

    if (isSelected && g.parentNode) {
      g.parentNode.appendChild(g);
    }

    const { cx, cy } = geom;

    let showLabel = false;
    if (state.mode === 'explore') showLabel = state.layers.labels;
    else if (state.mode === 'quiz') showLabel = !state.quiz.active;
    else if (state.mode === 'battle') showLabel = true;
    else if (state.mode === 'board') showLabel = !!state.board.revealed[p.id];
    else if (state.mode === 'blank') showLabel = !!(blankOptLabelsEl && blankOptLabelsEl.checked);

    if (showLabel) {
      const text = document.createElementNS(svgNS, 'text');
      text.setAttribute('x', cx);
      text.setAttribute('y', (state.mode === 'explore' && state.layers.icons) ? cy + 10 : cy);

      const isDarkBg = (state.mode === 'explore' && state.layers.heatmap && (state.weakMap[p.id] || 0) >= 3) ||
                       (isBattleMode && !isAttackable);
      text.setAttribute('class', isDarkBg ? 'pref-label pref-label-dark' : 'pref-label');

      const labelStr = formatPrefName(p, true);
      let fontSize = isZoomed ? 10 : 12.5;
      if (p.id === 'hokkaido') fontSize = isZoomed ? 16 : 20;
      else if (labelStr.length >= 4) fontSize = isZoomed ? 8.5 : 10;
      text.setAttribute('font-size', fontSize);
      text.setAttribute('fill', isDarkBg ? '#f8fafc' : '#0f172a');
      text.textContent = labelStr;
      labelsLayer.appendChild(text);
    }

    if (state.mode === 'explore' && state.layers.icons) {
      const iconText = document.createElementNS(svgNS, 'text');
      iconText.setAttribute('x', cx);
      iconText.setAttribute('y', showLabel ? cy - 8 : cy);
      iconText.setAttribute('font-size', p.id === 'hokkaido' ? '28' : (isZoomed ? '14' : '18'));
      iconText.setAttribute('class', 'pref-icon');
      iconText.textContent = p.icon;
      iconsLayer.appendChild(iconText);
    }

    if (state.homePrefId === p.id && state.mode !== 'blank') {
      const homeText = document.createElementNS(svgNS, 'text');
      homeText.setAttribute('x', cx + (p.id === 'hokkaido' ? 35 : 14));
      homeText.setAttribute('y', cy - (p.id === 'hokkaido' ? 20 : 10));
      homeText.setAttribute('font-size', isZoomed ? '13' : '17');
      homeText.setAttribute('text-anchor', 'middle');
      homeText.textContent = '🏠';
      homeLayer.appendChild(homeText);
    }
  });

  iconsLayer.classList.toggle('hidden', !(state.mode === 'explore' && state.layers.icons));
  terrainLayer.classList.toggle('hidden', !(state.mode === 'explore' && state.layers.terrain));

  if (terrainLayer.innerHTML === '') {
    TERRAIN_FEATURES.forEach(f => {
      const coords = f.refs.map(id => prefGeometry[id]).filter(Boolean);
      if (coords.length === 0) return;
      const fx = coords.reduce((sum, c) => sum + c.cx, 0) / coords.length + (f.dx || 0);
      const fy = coords.reduce((sum, c) => sum + c.cy, 0) / coords.length + (f.dy || 0);

      const tg = document.createElementNS(svgNS, 'g');
      tg.setAttribute('id', `terrain-map-item-${f.id}`);
      tg.setAttribute('class', 'terrain-map-item');
      const pill = document.createElementNS(svgNS, 'rect');
      const shortName = f.name.replace(/\(.*\)/, '');
      const pillW = shortName.length * 10.5 + 22;
      pill.setAttribute('x', fx - pillW / 2);
      pill.setAttribute('y', fy - 10);
      pill.setAttribute('width', pillW);
      pill.setAttribute('height', 20);
      pill.setAttribute('rx', 10);
      pill.setAttribute('fill', f.type === 'mountain' ? 'rgba(120, 53, 15, 0.9)' : 'rgba(3, 105, 161, 0.9)');
      pill.setAttribute('stroke', 'rgba(255,255,255,0.65)');
      pill.setAttribute('stroke-width', '0.8');

      const txt = document.createElementNS(svgNS, 'text');
      txt.setAttribute('x', fx);
      txt.setAttribute('y', fy + 0.5);
      txt.setAttribute('fill', '#ffffff');
      txt.setAttribute('font-size', '10.5');
      txt.setAttribute('font-weight', 'bold');
      txt.setAttribute('text-anchor', 'middle');
      txt.setAttribute('dominant-baseline', 'central');
      txt.textContent = (f.type === 'mountain' ? '⛰️' : '〰️') + shortName;

      tg.appendChild(pill);
      tg.appendChild(txt);
      terrainLayer.appendChild(tg);
    });
  }

  document.getElementById('legend-regions').classList.toggle('hidden', (state.mode === 'explore' && state.layers.heatmap) || state.mode === 'battle');
  document.getElementById('legend-heatmap').classList.toggle('hidden', !(state.mode === 'explore' && state.layers.heatmap));
  document.getElementById('legend-battle').classList.toggle('hidden', state.mode !== 'battle');

  const isTenkaUnified = state.mode === 'battle' && state.battle.conquered.length >= 47;
  const tenkaOutlineLayer = document.getElementById('tenka-outline-layer');
  if (tenkaOutlineLayer) {
    tenkaOutlineLayer.classList.toggle('hidden', !isTenkaUnified);
    if (isTenkaUnified && tenkaOutlineLayer.children.length === 0 && prefLayer) {
      // 日本列島全体のシェイプを複製し、塗りなし・薄い金色の発光ラインを作成
      prefLayer.querySelectorAll('.pref-group').forEach(g => {
        const cloneG = g.cloneNode(true);
        cloneG.removeAttribute('id');
        cloneG.removeAttribute('class');
        cloneG.querySelectorAll('.pref-shape').forEach(s => {
          s.removeAttribute('class');
          s.setAttribute('fill', 'none');
          s.setAttribute('stroke', '#fef08a');
          s.setAttribute('stroke-width', '2.0');
          s.setAttribute('stroke-linejoin', 'round');
        });
        tenkaOutlineLayer.appendChild(cloneG);
      });
    }
  }
}

// =========================================================================
// 6. 都道府県クリック時の処理
// =========================================================================
function handlePrefClick(prefId) {
  if (mapPanZoom.justDragged) return;
  if (state.mode === 'explore') {
    playSound('click');
    state.selectedPrefId = prefId;
    showPrefDetail(prefId);
    renderMap();
  } else if (state.mode === 'quiz') {
    if (!state.quiz.active) {
      showToast('右の「クイズをスタート！」を押してね！');
      return;
    }
    checkQuizAnswer(prefId);
  } else if (state.mode === 'battle') {
    handleBattleMapClick(prefId);
  } else if (state.mode === 'board') {
    if (state.board.drawMode) return;
    playSound('click');
    state.board.revealed[prefId] = !state.board.revealed[prefId];
    renderMap();
  } else if (state.mode === 'blank') {
    playSound('click');
    state.blank.painted[prefId] = state.blank.brushColor;
    renderMap();
  }
}

// =========================================================================
// 7. たんけんモード機能
// =========================================================================
function showPrefDetail(prefId) {
  const p = PREFECTURES.find(item => item.id === prefId);
  if (!p) return;

  document.getElementById('pref-detail-empty').classList.add('hidden');
  document.getElementById('pref-detail-content').classList.remove('hidden');

  document.getElementById('detail-region-badge').textContent = REGION_NAMES[p.region];
  document.getElementById('detail-pop-badge').textContent = `👥 人口 約${p.pop}万人`;
  document.getElementById('detail-name').textContent = state.textMode === 'hiragana' ? p.kana : p.name;
  document.getElementById('detail-kana').textContent = state.textMode === 'hiragana' ? '' : p.kana;
  document.getElementById('detail-icon').textContent = p.icon;
  document.getElementById('detail-capital').textContent = p.capital;
  document.getElementById('detail-specialty').textContent = p.specialty;
  document.getElementById('detail-trivia').textContent = p.trivia;
  document.getElementById('detail-kanji-tip').textContent = p.kanjiTip;

  const homeBtn = document.getElementById('btn-set-home');
  if (state.homePrefId === p.id) {
    homeBtn.innerHTML = '<span>🏠</span> 自分の県に登録中！';
    homeBtn.classList.add('bg-emerald-600', 'text-white');
    homeBtn.classList.remove('bg-emerald-50', 'text-emerald-800');
  } else {
    homeBtn.innerHTML = '<span>🏠</span> この県を「自分の県」にする';
    homeBtn.classList.remove('bg-emerald-600', 'text-white');
    homeBtn.classList.add('bg-emerald-50', 'text-emerald-800');
  }
}

function setAsHomePref() {
  if (!state.selectedPrefId) return;
  state.homePrefId = state.selectedPrefId;
  saveData();
  showPrefDetail(state.selectedPrefId);
  renderMap();
  const p = PREFECTURES.find(item => item.id === state.selectedPrefId);
  showToast(`🏠 ${p.name}を「自分の県」に登録しました！`);
}

function updateExploreGuideCards() {
  const heatmapGuide = document.getElementById('explore-heatmap-guide');
  if (heatmapGuide) {
    heatmapGuide.classList.toggle('hidden', !state.layers.heatmap);
  }
  const terrainGuide = document.getElementById('explore-terrain-guide');
  if (terrainGuide) {
    terrainGuide.classList.toggle('hidden', !state.layers.terrain);
    if (state.layers.terrain) renderExploreTerrainLists();
  }
}

function toggleExploreTerrainGroup(groupKey) {
  playSound('click');
  const listEl = document.getElementById(`terrain-list-${groupKey}`);
  const arrowEl = document.getElementById(`terrain-arrow-${groupKey}`);
  if (!listEl) return;
  const isHidden = listEl.classList.toggle('hidden');
  if (arrowEl) {
    arrowEl.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
  }
}

function toggleExploreTerrainItem(itemId) {
  playSound('click');
  const descEl = document.getElementById(`terrain-item-desc-${itemId}`);
  const arrowEl = document.getElementById(`terrain-item-arrow-${itemId}`);
  if (!descEl) return;
  const isHidden = descEl.classList.toggle('hidden');
  if (arrowEl) {
    arrowEl.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
  }

  // 地図上の該当する山脈・川ラベルを滑らかに拡大＆最前面へ
  const mapItem = document.getElementById(`terrain-map-item-${itemId}`);
  if (mapItem) {
    mapItem.classList.toggle('terrain-map-item-active', !isHidden);
    if (!isHidden && mapItem.parentNode) {
      mapItem.parentNode.appendChild(mapItem);
    }
  }
}

function renderExploreTerrainLists() {
  const mList = document.getElementById('terrain-list-mountains');
  const rList = document.getElementById('terrain-list-rivers');
  if (!mList || !rList || mList.children.length > 0) return;

  TERRAIN_FEATURES.forEach(f => {
    const targetList = f.type === 'mountain' ? mList : rList;
    const item = document.createElement('div');
    item.className = 'rounded-lg bg-slate-900/80 border border-slate-700/80 overflow-hidden';
    item.innerHTML = `
      <button type="button" onclick="toggleExploreTerrainItem('${f.id}')" class="w-full px-2.5 py-1.5 flex items-center justify-between gap-2 text-left hover:bg-white/5 transition focus:outline-none">
        <span class="text-xs font-extrabold text-white">${f.type === 'mountain' ? '⛰️' : '〰️'} ${f.name} <span class="text-[10px] font-normal text-slate-400">(${f.kana})</span></span>
        <span id="terrain-item-arrow-${f.id}" class="text-[9px] text-slate-400 transition-transform duration-200 shrink-0">▼</span>
      </button>
      <div id="terrain-item-desc-${f.id}" class="hidden px-2.5 pb-2 pt-1 text-[11px] text-slate-200 leading-relaxed border-t border-slate-700/60 bg-black/30">
        ${f.desc}
      </div>
    `;
    targetList.appendChild(item);
  });
}

function toggleLayer(layerKey) {
  playSound('click');
  state.layers[layerKey] = !state.layers[layerKey];
  const btn = document.getElementById(`layer-btn-${layerKey}`);
  const isOn = state.layers[layerKey];
  btn.querySelector('.status-dot').textContent = isOn ? 'ON' : 'OFF';
  btn.classList.toggle('bg-sky-500/25', isOn);
  btn.classList.toggle('border-sky-400', isOn);
  btn.classList.toggle('text-sky-200', isOn);
  btn.classList.toggle('bg-slate-800/80', !isOn);
  btn.classList.toggle('border-slate-600', !isOn);
  btn.classList.toggle('text-slate-300', !isOn);
  updateExploreGuideCards();
  renderMap();
}

// =========================================================================
// 8. クイズモード機能
// =========================================================================
function getQuizPool(scope) {
  if (scope === 'all' || scope === 'all47') return [...PREFECTURES];
  if (scope === 'hokkaido_tohoku') return PREFECTURES.filter(p => p.region === 'hokkaido' || p.region === 'tohoku');
  if (scope === 'chugoku_shikoku') return PREFECTURES.filter(p => p.region === 'chugoku' || p.region === 'shikoku');
  if (scope === 'tricky') return PREFECTURES.filter(p => TRICKY_IDS.includes(p.id));
  if (scope === 'weak') {
    const weakIds = Object.keys(state.weakMap).filter(id => state.weakMap[id] > 0);
    return PREFECTURES.filter(p => weakIds.includes(p.id));
  }
  if (scope === 'home_neighbors') {
    if (!state.homePrefId) return [];
    const home = PREFECTURES.find(p => p.id === state.homePrefId);
    const ids = [home.id, ...home.neighbors];
    return PREFECTURES.filter(p => ids.includes(p.id));
  }
  return PREFECTURES.filter(p => p.region === scope);
}

function startQuiz() {
  const scope = document.getElementById('quiz-scope').value;
  let pool = getQuizPool(scope);

  if (scope === 'home_neighbors' && pool.length === 0) {
    showToast('先に「たんけん」で自分の県を登録してね！');
    return;
  }
  if (scope === 'weak' && pool.length === 0) {
    showToast('まだにがてな県はありません！まずは全国や地方に挑戦しよう！');
    return;
  }

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  if (scope === 'all') pool = pool.slice(0, 10);

  if (scope === 'kyushu') {
    zoomToRegion('all');
    applyViewBoxFromString(REGION_VIEWBOX.kyushu_okinawa);
  } else if (REGION_VIEWBOX[scope]) {
    zoomToRegion(scope);
  } else {
    zoomToRegion('all');
  }

  state.quiz = {
    active: true,
    locked: false,
    questions: pool,
    currentIndex: 0,
    correct: 0,
    wrong: 0,
    missedThisRound: [],
    hintUsed: false,
    timerSec: 0,
    timerId: null
  };

  document.getElementById('quiz-setup-card').classList.add('hidden');
  document.getElementById('quiz-result-card').classList.add('hidden');
  document.getElementById('quiz-playing-card').classList.remove('hidden');
  document.getElementById('quiz-banner').classList.remove('hidden');
  document.getElementById('quiz-hint-bar').classList.add('hidden');

  const allowHint = document.getElementById('quiz-opt-hint').checked;
  document.getElementById('btn-quiz-hint').classList.toggle('hidden', !allowHint);

  const noTimer = document.getElementById('quiz-opt-no-timer').checked;
  const timerBox = document.getElementById('quiz-timer-box');
  timerBox.classList.toggle('hidden', noTimer);
  if (!noTimer) {
    document.getElementById('quiz-timer-val').textContent = '0';
    state.quiz.timerId = setInterval(() => {
      state.quiz.timerSec++;
      document.getElementById('quiz-timer-val').textContent = state.quiz.timerSec;
    }, 1000);
  }

  updateQuizStatsUI();
  updateQuizQuestionUI();
  renderMap();
}

function updateQuizQuestionUI() {
  const q = state.quiz.questions[state.quiz.currentIndex];
  if (!q) return;
  document.getElementById('quiz-progress-badge').textContent = `${state.quiz.currentIndex + 1} / ${state.quiz.questions.length}`;
  document.getElementById('quiz-question-text').textContent = formatPrefName(q, false);
  document.getElementById('quiz-hint-bar').classList.add('hidden');
  state.quiz.hintUsed = false;
}

function updateQuizStatsUI() {
  document.getElementById('quiz-stat-correct').textContent = state.quiz.correct;
  document.getElementById('quiz-stat-wrong').textContent = state.quiz.wrong;
}

function showQuizHint() {
  const q = state.quiz.questions[state.quiz.currentIndex];
  if (!q) return;
  playSound('click');
  const hintBar = document.getElementById('quiz-hint-bar');
  const hintContent = document.getElementById('quiz-hint-content');
  hintContent.textContent = `【ヒント】${REGION_NAMES[q.region]}にあるよ！ 有名なもの：${q.icon} ${q.specialty}（県庁所在地：${q.capital}）`;
  hintBar.classList.remove('hidden');
  state.quiz.hintUsed = true;
}

function checkQuizAnswer(clickedId) {
  if (state.quiz.locked) return;
  const target = state.quiz.questions[state.quiz.currentIndex];
  if (!target) return;
  const clickedPref = PREFECTURES.find(p => p.id === clickedId);
  if (!clickedPref) return;
  const targetEl = document.getElementById(`pref-g-${clickedId}`);

  if (clickedId === target.id) {
    state.quiz.locked = true;
    playSound('correct');
    state.quiz.correct++;
    if (state.weakMap[target.id] && state.weakMap[target.id] > 0) {
      state.weakMap[target.id]--;
      if (state.weakMap[target.id] === 0) delete state.weakMap[target.id];
      saveData();
      updateWeakSummaryUI();
    }

    if (targetEl) targetEl.classList.add('animate-correct');
    showQuizFeedback(true, `⭕ せいかい！ ${target.short}`);
    updateQuizStatsUI();

    setTimeout(() => {
      state.quiz.locked = false;
      if (!state.quiz.active) return;
      state.quiz.currentIndex++;
      if (state.quiz.currentIndex >= state.quiz.questions.length) {
        finishQuiz();
      } else {
        updateQuizQuestionUI();
      }
    }, 650);
  } else {
    playSound('wrong');
    state.quiz.wrong++;
    state.weakMap[target.id] = (state.weakMap[target.id] || 0) + 1;
    if (!state.quiz.missedThisRound.includes(target.id)) {
      state.quiz.missedThisRound.push(target.id);
    }
    saveData();
    updateWeakSummaryUI();
    updateQuizStatsUI();

    if (targetEl) {
      targetEl.classList.add('animate-wrong');
      setTimeout(() => targetEl.classList.remove('animate-wrong'), 350);
    }
    showQuizFeedback(false, `❌ そこは ${clickedPref.short} だよ！`);
  }
}

function skipQuizQuestion() {
  if (state.quiz.locked) return;
  const target = state.quiz.questions[state.quiz.currentIndex];
  if (!target) return;
  state.quiz.locked = true;
  state.weakMap[target.id] = (state.weakMap[target.id] || 0) + 1;
  if (!state.quiz.missedThisRound.includes(target.id)) {
    state.quiz.missedThisRound.push(target.id);
  }
  saveData();
  updateWeakSummaryUI();

  showQuizFeedback(false, `答えはここ！（${target.short}）`);
  document.querySelectorAll(`#pref-g-${target.id} .pref-shape`).forEach(shape => {
    shape.setAttribute('fill', '#f59e0b');
    shape.setAttribute('stroke', '#b45309');
    shape.setAttribute('stroke-width', '3');
  });
  setTimeout(() => {
    state.quiz.locked = false;
    if (!state.quiz.active) return;
    renderMap();
    state.quiz.currentIndex++;
    if (state.quiz.currentIndex >= state.quiz.questions.length) {
      finishQuiz();
    } else {
      updateQuizQuestionUI();
    }
  }, 950);
}

function showQuizFeedback(isCorrect, text) {
  const overlay = document.getElementById('quiz-feedback-overlay');
  const badge = document.getElementById('quiz-feedback-badge');
  badge.textContent = text;
  badge.className = `px-6 py-3 rounded-2xl shadow-xl text-white font-extrabold text-xl sm:text-2xl ${isCorrect ? 'bg-emerald-500/95' : 'bg-rose-500/95'}`;
  overlay.classList.remove('hidden');
  setTimeout(() => overlay.classList.add('hidden'), 600);
}

function finishQuiz() {
  if (state.quiz.timerId) clearInterval(state.quiz.timerId);
  state.quiz.active = false;
  playSound('fanfare');

  document.getElementById('quiz-playing-card').classList.add('hidden');
  document.getElementById('quiz-banner').classList.add('hidden');
  document.getElementById('quiz-hint-bar').classList.add('hidden');
  document.getElementById('quiz-result-card').classList.remove('hidden');

  const total = state.quiz.questions.length;
  const perfect = state.quiz.wrong === 0 && state.quiz.correct === total;
  document.getElementById('result-emoji').textContent = perfect ? '🏆' : '🎉';
  document.getElementById('result-title').textContent = perfect ? 'パーフェクト！すごい！' : 'おつかれさま！よくがんばったね！';
  document.getElementById('result-summary').textContent = `${total}問中 ${state.quiz.correct}問せいかい（ミス ${state.quiz.wrong}回）`;

  const missedBox = document.getElementById('result-missed-box');
  const missedList = document.getElementById('result-missed-list');
  if (state.quiz.missedThisRound.length > 0) {
    missedBox.classList.remove('hidden');
    missedList.innerHTML = state.quiz.missedThisRound.map(id => {
      const p = PREFECTURES.find(item => item.id === id);
      return `<span class="px-2 py-0.5 rounded-md bg-white border border-rose-200 text-rose-800 font-bold">${p.name}</span>`;
    }).join('');
  } else {
    missedBox.classList.add('hidden');
  }

  renderMap();
}

function stopQuiz() {
  if (state.quiz.timerId) clearInterval(state.quiz.timerId);
  state.quiz.active = false;
  resetQuizUI();
  renderMap();
}

function resetQuizUI() {
  document.getElementById('quiz-setup-card').classList.remove('hidden');
  document.getElementById('quiz-playing-card').classList.add('hidden');
  document.getElementById('quiz-result-card').classList.add('hidden');
  document.getElementById('quiz-banner').classList.add('hidden');
  document.getElementById('quiz-hint-bar').classList.add('hidden');
}

function updateWeakSummaryUI() {
  const entries = Object.entries(state.weakMap).filter(([id, v]) => v > 0 && PREFECTURES.some(p => p.id === id));
  const el = document.getElementById('weak-summary-text');
  if (entries.length === 0) {
    el.textContent = 'まだ間違いの記録はありません。';
  } else {
    const names = entries
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([id, count]) => `${PREFECTURES.find(p => p.id === id).short}(${count}回)`);
    el.innerHTML = `にがてな県が <strong>${entries.length}県</strong> あります：${names.join('、')}${entries.length > 5 ? ' など' : ''}`;
  }
}

function clearWeakData() {
  state.weakMap = {};
  saveData();
  updateWeakSummaryUI();
  renderMap();
  showToast('🔥 にがて記録をリセットしました');
}

// =========================================================================
// 9. 電子黒板モード（ペン書き込み・最大化・一括表示）
// =========================================================================
function boardRevealAll(show) {
  playSound('click');
  PREFECTURES.forEach(p => { state.board.revealed[p.id] = show; });
  renderMap();
}

function toggleDrawMode() {
  state.board.drawMode = !state.board.drawMode;
  const btn = document.getElementById('btn-draw-toggle');
  const colors = document.getElementById('pen-colors');
  const canvas = document.getElementById('draw-canvas');

  if (state.board.drawMode) {
    btn.textContent = '✏️ ペン: ON';
    btn.classList.add('bg-amber-400', 'text-slate-950');
    btn.classList.remove('bg-slate-800', 'text-slate-100');
    colors.classList.remove('hidden');
    canvas.classList.remove('pointer-events-none');
    resizeDrawCanvas();
  } else {
    btn.textContent = '✏️ ペン: OFF';
    btn.classList.remove('bg-amber-400', 'text-slate-950');
    btn.classList.add('bg-slate-800', 'text-slate-100');
    colors.classList.add('hidden');
    canvas.classList.add('pointer-events-none');
  }
}

function setPenColor(color) {
  state.board.penColor = color;
  playSound('click');
}

function clearDrawing() {
  const canvas = document.getElementById('draw-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  playSound('click');
}

function toggleBoardFullscreen() {
  state.board.isFullscreen = !state.board.isFullscreen;
  const sidePanel = document.getElementById('side-panel');
  const mapWrapper = document.getElementById('map-wrapper');
  const btn = document.getElementById('btn-board-full');

  if (state.board.isFullscreen) {
    sidePanel.classList.add('hidden');
    mapWrapper.classList.remove('lg:pr-[435px]', 'xl:pr-[465px]');
    btn.textContent = '⛶ もどす';
  } else {
    sidePanel.classList.remove('hidden');
    mapWrapper.classList.add('lg:pr-[435px]', 'xl:pr-[465px]');
    btn.textContent = '⛶ 最大化';
  }
  setTimeout(resizeDrawCanvas, 320);
}

function resizeDrawCanvas() {
  const canvas = document.getElementById('draw-canvas');
  const wrap = document.getElementById('map-wrapper');
  if (!canvas || !wrap) return;
  const rect = wrap.getBoundingClientRect();
  if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
    canvas.width = Math.floor(rect.width);
    canvas.height = Math.floor(rect.height);
  }
}

function initDrawCanvas() {
  const canvas = document.getElementById('draw-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let drawing = false;

  const getPos = (e) => {
    const rect = canvas.getBoundingClientRect();
    const t = e.touches ? e.touches[0] : e;
    return { x: t.clientX - rect.left, y: t.clientY - rect.top };
  };

  const start = (e) => {
    if (!state.board.drawMode) return;
    drawing = true;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };
  const move = (e) => {
    if (!drawing || !state.board.drawMode) return;
    e.preventDefault();
    const pos = getPos(e);
    ctx.strokeStyle = state.board.penColor;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };
  const end = () => { drawing = false; };

  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', end);
  window.addEventListener('resize', resizeDrawCanvas);
}

// =========================================================================
// 10. 白地図メーカー（塗りつぶし・PNG書き出し）
// =========================================================================
function setBlankBrush(color) {
  state.blank.brushColor = color;
  playSound('click');
  document.querySelectorAll('.blank-brush').forEach(btn => {
    const active = btn.getAttribute('data-color') === color;
    btn.classList.toggle('ring-2', active);
    btn.classList.toggle('ring-amber-400', active);
  });
}

function resetBlankColors() {
  state.blank.painted = {};
  playSound('click');
  renderMap();
  showToast('📄 白地図の色をすべて白に戻しました');
}

function downloadBlankMapPNG() {
  const svg = document.getElementById('japan-map-svg');
  if (!svg) return;
  try {
    const clone = svg.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '1200');
    clone.setAttribute('height', '1200');

    // 白地図PNGには不要なレイヤー（山脈・川・特産アイコン・天下統一枠・自宅マーク）を確実に削除
    ['terrain-layer', 'icons-layer', 'tenka-outline-layer', 'home-badge-layer'].forEach(id => {
      const el = clone.querySelector(`#${id}`);
      if (el) el.remove();
    });

    // 印刷コスト削減のため、保存時のみ海をごく薄い水色（白設定時は真っ白）にし、グリッドと影も外す
    const whiteSea = !!(document.getElementById('blank-opt-sea') && document.getElementById('blank-opt-sea').checked);
    const seaFill = whiteSea ? '#ffffff' : '#edf6fc';
    const seaBg = clone.querySelector('#svg-sea-bg');
    if (seaBg) seaBg.setAttribute('fill', seaFill);
    const seaGrid = clone.querySelector('#svg-sea-grid');
    if (seaGrid) seaGrid.remove();
    const prefLayer = clone.querySelector('#prefectures-layer');
    if (prefLayer) prefLayer.removeAttribute('filter');

    const svgData = new XMLSerializer().serializeToString(clone);
    const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 1200;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = seaFill;
      ctx.fillRect(0, 0, 1200, 1200);
      ctx.drawImage(img, 0, 0, 1200, 1200);
      URL.revokeObjectURL(url);

      const link = document.createElement('a');
      link.download = `japan_blank_map_${state.zoomRegion}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      playSound('fanfare');
      showToast('⬇️ 印刷用白地図（PNG）を保存しました！');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showToast('⚠️ 画像の書き出しに失敗しました');
    };
    img.src = url;
  } catch (e) {
    console.error(e);
    showToast('⚠️ 画像の書き出し中にエラーが発生しました');
  }
}

// =========================================================================
// 11. 先生用：授業スタートURL発行モーダル
// =========================================================================
function openTeacherModal() {
  playSound('click');
  updateGeneratedURL();
  document.getElementById('teacher-modal').classList.remove('hidden');
}

function closeTeacherModal() {
  playSound('click');
  document.getElementById('teacher-modal').classList.add('hidden');
}

function updateGeneratedURL() {
  const mode = document.getElementById('url-gen-mode').value;
  const scope = document.getElementById('url-gen-scope').value;
  const text = document.getElementById('url-gen-text').value;
  const base = window.location.href.split('?')[0];
  const params = new URLSearchParams({ mode, scope, text });
  document.getElementById('generated-url-input').value = `${base}?${params.toString()}`;
}

function copyGeneratedURL() {
  const input = document.getElementById('generated-url-input');
  if (!input) return;
  input.select();
  try {
    navigator.clipboard.writeText(input.value).then(() => {
      playSound('correct');
      showToast('📋 授業用URLをコピーしました！');
    }).catch(() => {
      document.execCommand('copy');
      playSound('correct');
      showToast('📋 授業用URLをコピーしました！');
    });
  } catch (e) {
    document.execCommand('copy');
    showToast('📋 授業用URLをコピーしました！');
  }
}

// =========================================================================
// 12. タイトル画面＆学習モード切替・地図ズーム操作
// =========================================================================
function updateTitleScreenStats() {
  const countEl = document.getElementById('title-conquest-count');
  if (countEl) countEl.textContent = `${state.battle.conquered.length} / 47`;

  const homeEl = document.getElementById('title-home-pref');
  if (homeEl) {
    const homeId = state.battle.originPrefId || state.homePrefId;
    const p = PREFECTURES.find(item => item.id === homeId);
    homeEl.textContent = p ? p.name : 'まだ未登録';
  }
}

function openTitleScreen() {
  playSound('click');
  if (state.quiz.active) stopQuiz();
  if (state.battle.inArena) closeBattleArena(false);
  updateTitleScreenStats();
  document.getElementById('title-screen').classList.remove('hidden');
}

function enterGameMode(mode) {
  playSound('click');
  document.getElementById('title-screen').classList.add('hidden');
  switchMode(mode);
}

function switchMode(mode) {
  if (state.quiz.active && mode !== 'quiz') stopQuiz();
  if (state.battle.inArena && mode !== 'battle') closeBattleArena(false);
  if (state.board.drawMode && mode !== 'board') toggleDrawMode();
  if (state.board.isFullscreen && mode !== 'board') toggleBoardFullscreen();

  state.mode = mode;

  // ヘッダータブのアクティブ表示切替
  ['explore', 'quiz', 'battle', 'board', 'blank'].forEach(m => {
    const tab = document.getElementById(`tab-${m}`);
    if (!tab) return;
    const active = m === mode;
    tab.className = `mode-tab px-3 py-1 rounded-xl text-xs sm:text-sm font-extrabold transition flex items-center gap-1 whitespace-nowrap ${
      active
        ? 'bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 shadow'
        : 'text-slate-300 hover:text-white hover:bg-white/10'
    }`;
  });

  const isBattle = mode === 'battle';
  const sidePanel = document.getElementById('side-panel');
  const mapWrapper = document.getElementById('map-wrapper');

  if (isBattle) {
    sidePanel.classList.add('hidden');
    mapWrapper.classList.remove('lg:pr-[435px]', 'xl:pr-[465px]');
    document.getElementById('battle-hud-left').classList.remove('hidden');
    document.getElementById('battle-hud-right').classList.remove('hidden');
    document.getElementById('battle-ratio-widget').classList.remove('hidden');
    initBattlePanelUI();
  } else {
    if (!state.board.isFullscreen) {
      sidePanel.classList.remove('hidden');
      mapWrapper.classList.add('lg:pr-[435px]', 'xl:pr-[465px]');
    }
    document.getElementById('battle-hud-left').classList.add('hidden');
    document.getElementById('battle-hud-right').classList.add('hidden');
    document.getElementById('battle-ratio-widget').classList.add('hidden');
    const selectBanner = document.getElementById('battle-select-banner');
    if (selectBanner) selectBanner.classList.add('hidden');
    const tenkaBanner = document.getElementById('battle-tenka-banner');
    if (tenkaBanner) tenkaBanner.classList.add('hidden');

    ['explore', 'quiz', 'board', 'blank'].forEach(m => {
      const panel = document.getElementById(`panel-${m}`);
      if (panel) panel.classList.toggle('hidden', m !== mode);
    });
  }

  document.getElementById('board-tools').classList.toggle('hidden', mode !== 'board');
  document.getElementById('quiz-banner').classList.toggle('hidden', !(mode === 'quiz' && state.quiz.active));

  renderMap();
  setTimeout(resizeDrawCanvas, 150);
}

function applyViewBox(x, y, w, h) {
  const minSize = 110;
  const maxSize = 1150;
  const clampedW = Math.max(minSize, Math.min(maxSize, w));
  const clampedH = Math.max(minSize, Math.min(maxSize, h));
  const clampedX = Math.max(-250, Math.min(1150 - clampedW, x));
  const clampedY = Math.max(-250, Math.min(1150 - clampedH, y));

  mapPanZoom.vb = { x: clampedX, y: clampedY, w: clampedW, h: clampedH };
  const svg = document.getElementById('japan-map-svg');
  if (svg) {
    svg.setAttribute('viewBox', `${clampedX.toFixed(1)} ${clampedY.toFixed(1)} ${clampedW.toFixed(1)} ${clampedH.toFixed(1)}`);
  }
}

function applyViewBoxFromString(vbStr) {
  if (!vbStr) return;
  const parts = vbStr.split(/\s+/).map(Number);
  if (parts.length === 4 && parts.every(n => !isNaN(n))) {
    applyViewBox(parts[0], parts[1], parts[2], parts[3]);
  }
}

function adjustMapZoom(factor, centerClientX = null, centerClientY = null) {
  const svg = document.getElementById('japan-map-svg');
  if (!svg) return;
  const { x, y, w, h } = mapPanZoom.vb;
  const newW = Math.max(110, Math.min(1150, w * factor));
  const newH = Math.max(110, Math.min(1150, h * factor));

  let rx = 0.5;
  let ry = 0.5;
  if (centerClientX !== null && centerClientY !== null) {
    const rect = svg.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      rx = Math.max(0, Math.min(1, (centerClientX - rect.left) / rect.width));
      ry = Math.max(0, Math.min(1, (centerClientY - rect.top) / rect.height));
    }
  }

  const newX = x + (w - newW) * rx;
  const newY = y + (h - newH) * ry;
  applyViewBox(newX, newY, newW, newH);
}

function initMapPanZoom() {
  const wrap = document.getElementById('map-wrapper');
  const svg = document.getElementById('japan-map-svg');
  if (!wrap || !svg) return;

  // マウスホイール・トラックパッドのスクロールで拡大・縮小
  wrap.addEventListener('wheel', (e) => {
    if (state.board.drawMode) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 0.88 : 1.14;
    adjustMapZoom(factor, e.clientX, e.clientY);
  }, { passive: false });

  // マウスドラッグで地図を自由に移動
  wrap.addEventListener('mousedown', (e) => {
    if (e.button !== 0 || state.board.drawMode) return;
    mapPanZoom.isDragging = true;
    mapPanZoom.dragMoved = false;
    mapPanZoom.startClientX = e.clientX;
    mapPanZoom.startClientY = e.clientY;
    mapPanZoom.startVb = { ...mapPanZoom.vb };
    wrap.style.cursor = 'grabbing';
  });

  window.addEventListener('mousemove', (e) => {
    if (!mapPanZoom.isDragging || !mapPanZoom.startVb) return;
    const dx = e.clientX - mapPanZoom.startClientX;
    const dy = e.clientY - mapPanZoom.startClientY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      mapPanZoom.dragMoved = true;
    }
    if (!mapPanZoom.dragMoved) return;

    const rect = svg.getBoundingClientRect();
    const scale = Math.max(mapPanZoom.startVb.w / Math.max(1, rect.width), mapPanZoom.startVb.h / Math.max(1, rect.height));
    applyViewBox(
      mapPanZoom.startVb.x - dx * scale,
      mapPanZoom.startVb.y - dy * scale,
      mapPanZoom.startVb.w,
      mapPanZoom.startVb.h
    );
  });

  window.addEventListener('mouseup', () => {
    if (!mapPanZoom.isDragging) return;
    mapPanZoom.isDragging = false;
    wrap.style.cursor = '';
    if (mapPanZoom.dragMoved) {
      mapPanZoom.justDragged = true;
      setTimeout(() => { mapPanZoom.justDragged = false; }, 60);
    }
  });

  // タッチ操作（1本指で移動・2本指ピンチで拡大縮小）
  wrap.addEventListener('touchstart', (e) => {
    if (state.board.drawMode) return;
    if (e.touches.length === 1) {
      mapPanZoom.isDragging = true;
      mapPanZoom.dragMoved = false;
      mapPanZoom.startClientX = e.touches[0].clientX;
      mapPanZoom.startClientY = e.touches[0].clientY;
      mapPanZoom.startVb = { ...mapPanZoom.vb };
      mapPanZoom.pinchDist = null;
    } else if (e.touches.length === 2) {
      mapPanZoom.isDragging = false;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      mapPanZoom.pinchDist = Math.hypot(dx, dy);
    }
  }, { passive: true });

  wrap.addEventListener('touchmove', (e) => {
    if (state.board.drawMode) return;
    if (e.touches.length === 1 && mapPanZoom.isDragging && mapPanZoom.startVb) {
      const dx = e.touches[0].clientX - mapPanZoom.startClientX;
      const dy = e.touches[0].clientY - mapPanZoom.startClientY;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
        mapPanZoom.dragMoved = true;
        e.preventDefault();
        const rect = svg.getBoundingClientRect();
        const scale = Math.max(mapPanZoom.startVb.w / Math.max(1, rect.width), mapPanZoom.startVb.h / Math.max(1, rect.height));
        applyViewBox(
          mapPanZoom.startVb.x - dx * scale,
          mapPanZoom.startVb.y - dy * scale,
          mapPanZoom.startVb.w,
          mapPanZoom.startVb.h
        );
      }
    } else if (e.touches.length === 2 && mapPanZoom.pinchDist) {
      e.preventDefault();
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      if (dist > 10) {
        const cx = (e.touches[0].clientX + e.touches[1].clientX) / 2;
        const cy = (e.touches[0].clientY + e.touches[1].clientY) / 2;
        adjustMapZoom(mapPanZoom.pinchDist / dist, cx, cy);
        mapPanZoom.pinchDist = dist;
      }
    }
  }, { passive: false });

  wrap.addEventListener('touchend', () => {
    if (mapPanZoom.dragMoved) {
      mapPanZoom.justDragged = true;
      setTimeout(() => { mapPanZoom.justDragged = false; }, 80);
    }
    mapPanZoom.isDragging = false;
    mapPanZoom.pinchDist = null;
  });
}

function zoomToRegion(regionKey) {
  state.zoomRegion = regionKey;
  if (REGION_VIEWBOX[regionKey]) {
    applyViewBoxFromString(REGION_VIEWBOX[regionKey]);
  }
  document.querySelectorAll('.zoom-btn').forEach(btn => {
    const active = btn.getAttribute('data-region') === regionKey;
    btn.className = `zoom-btn px-2.5 py-1 rounded-xl text-xs font-extrabold whitespace-nowrap ${
      active
        ? 'bg-amber-400 text-slate-950 shadow'
        : 'bg-slate-800/80 text-slate-200 hover:bg-slate-700 border border-slate-600/80'
    }`;
  });
  renderMap();
}

let toastTimer = null;
function showToast(msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  container.innerHTML = `<div class="toast-enter px-4 py-2.5 rounded-2xl bg-slate-900/95 border-2 border-amber-400/70 text-amber-100 text-xs sm:text-sm font-extrabold shadow-2xl whitespace-nowrap">${msg}</div>`;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { container.innerHTML = ''; }, 2800);
}

// URLパラメータ（先生用スタートURL）適用
function applyUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const mode = params.get('mode');
  const scope = params.get('scope');
  const text = params.get('text');

  if (text && ['hiragana', 'kanji', 'furigana'].includes(text)) {
    state.textMode = text === 'hiragana' ? 'hiragana' : 'kanji';
    document.getElementById('btn-text-mode').textContent = state.textMode === 'kanji' ? '漢字' : 'ひらがな';
  }

  if (mode && ['explore', 'quiz', 'battle', 'board', 'blank'].includes(mode)) {
    document.getElementById('title-screen').classList.add('hidden');
    switchMode(mode);
    if (scope) {
      if (mode === 'quiz') {
        document.getElementById('quiz-scope').value = scope;
        setTimeout(() => startQuiz(), 500);
      } else if (REGION_VIEWBOX[scope]) {
        zoomToRegion(scope);
      }
    }
  }
}

// =========================================================================
// 13. アプリ起動初期化
// =========================================================================
window.onload = async function () {
  try {
    loadSavedData();
    updateWeakSummaryUI();
    updateTitleScreenStats();
    initDrawCanvas();
    initMapPanZoom();
    switchMode('explore');
    await loadRealJapanMap();
    applyUrlParams();
  } catch (err) {
    console.warn('Init error handled:', err);
  }
};
