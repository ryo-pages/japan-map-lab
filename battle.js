// battle.js (v2 - トグル式割合メーター・警戒Lv.1〜10対応)
// =========================================================================
// 1. 陣取りタイピングバトル用データ（全47県・海路リンク・必殺技）
// =========================================================================
const BATTLE_SEA_LINKS = [
  ['okayama', 'kagawa'],
  ['hyogo', 'tokushima'],
  ['hiroshima', 'ehime'],
  ['ehime', 'oita'],
  ['kagoshima', 'okinawa'],
  ['wakayama', 'tokushima']
];

const SKILL_TYPE_INFO = {
  damage:  { label: '⚔️ 大ダメージ', badgeClass: 'bg-rose-100 text-rose-800',       desc: '敵に自軍の攻撃力に応じた大ダメージを与える！' },
  stun:    { label: '⏳ 足止め',     badgeClass: 'bg-cyan-100 text-cyan-800',       desc: '敵の攻撃ゲージを0にして7秒間動きを止める！' },
  heal:    { label: '💚 回復',       badgeClass: 'bg-emerald-100 text-emerald-800', desc: '自軍の体力を最大HPの45%回復する！' },
  buff:    { label: '🔥 強化',       badgeClass: 'bg-orange-100 text-orange-800',   desc: '次の3問、タイピングの攻撃力が1.5倍になる！' },
  barrier: { label: '🛡️ 鉄壁バリア', badgeClass: 'bg-sky-100 text-sky-800',         desc: '敵の攻撃を1回完全に防ぐ！（最大2回まで貯められる）' },
  counter: { label: '⚡ カウンター', badgeClass: 'bg-amber-100 text-amber-800',     desc: '次の敵の攻撃を無効化して跳ね返す！' },
  debuff:  { label: '🌪️ 弱体化',     badgeClass: 'bg-purple-100 text-purple-800',   desc: '15秒間、敵の攻撃力を半分にする！' },
  slow:    { label: '⏱️ スロー',     badgeClass: 'bg-teal-100 text-teal-800',       desc: '15秒間、敵の攻撃ゲージの速さを半分にする！' }
};

const BATTLE_DATA = {
  hokkaido:  { boss: 'クラーク博士', bossKana: 'くらーくはかせ', bossIcon: '🎓', skillName: '少年よ大志を抱け', skillType: 'buff',   capKana: 'さっぽろ', officeType: 'do',   s1: ['じゃがいも', 'じゃがいも'], s2: ['さっぽろ雪まつり', 'さっぽろゆきまつり'], s3: ['知床', 'しれとこ'] },
  aomori:    { boss: '太宰治', bossKana: 'だざいおさむ', bossIcon: '✒️', skillName: '走れメロス・ねぶた炎舞', skillType: 'damage', capKana: 'あおもり', s1: ['りんご', 'りんご'], s2: ['ねぶた祭', 'ねぶたまつり'], s3: ['十和田湖', 'とわだこ'] },
  iwate:     { boss: '宮沢賢治', bossKana: 'みやざわけんじ', bossIcon: '🌌', skillName: '銀河鉄道の夜', skillType: 'stun',   capKana: 'もりおか', s1: ['わんこそば', 'わんこそば'], s2: ['平泉', 'ひらいずみ'], s3: ['中尊寺', 'ちゅうそんじ'] },
  miyagi:    { boss: '伊達政宗', bossKana: 'だてまさむね', bossIcon: '🌙', skillName: '独眼竜の眼光', skillType: 'debuff',   capKana: 'せんだい', s1: ['牛たん', 'ぎゅうたん'], s2: ['松島', 'まつしま'], s3: ['七夕まつり', 'たなばたまつり'] },
  akita:     { boss: '小野小町', bossKana: 'おののこまち', bossIcon: '🌸', skillName: '百人一首・雅な舞', skillType: 'slow',   capKana: 'あきた',   s1: ['あきたこまち', 'あきたこまち'], s2: ['なまはげ', 'なまはげ'], s3: ['田沢湖', 'たざわこ'] },
  yamagata:  { boss: '松尾芭蕉', bossKana: 'まつおばしょう', bossIcon: '🖌️', skillName: 'おくのほそ道・最上川', skillType: 'slow', capKana: 'やまがた', s1: ['さくらんぼ', 'さくらんぼ'], s2: ['最上川', 'もがみがわ'], s3: ['蔵王温泉', 'ざおうおんせん'] },
  fukushima: { boss: '野口英世', bossKana: 'のぐちひでよ', bossIcon: '🔬', skillName: '不屈の医学パワー', skillType: 'heal',   capKana: 'ふくしま', s1: ['もも', 'もも'], s2: ['赤べこ', 'あかべこ'], s3: ['猪苗代湖', 'いなわしろこ'] },
  ibaraki:   { boss: '徳川光圀', bossKana: 'とくがわみつくに', bossIcon: '印', skillName: '水戸黄門の印籠', skillType: 'stun',   capKana: 'みと',     s1: ['納豆', 'なっとう'], s2: ['メロン', 'めろん'], s3: ['偕楽園', 'かいらくえん'] },
  tochigi:   { boss: '那須与一', bossKana: 'なすのよいち', bossIcon: '🏹', skillName: '扇の的・必中矢', skillType: 'damage', capKana: 'うつのみや', s1: ['いちご', 'いちご'], s2: ['日光東照宮', 'にっこうとうしょうぐう'], s3: ['宇都宮ぎょうざ', 'うつのみやぎょうざ'] },
  gunma:     { boss: '小松姫', bossKana: 'こまつひめ', bossIcon: '♨️', skillName: '沼田城の守り・湯けむり', skillType: 'barrier',   capKana: 'まえばし', s1: ['草津温泉', 'くさつおんせん'], s2: ['こんにゃく', 'こんにゃく'], s3: ['富岡製糸場', 'とみおかせいしじょう'] },
  saitama:   { boss: '渋沢栄一', bossKana: 'しぶさわえいいち', bossIcon: '💰', skillName: '近代日本の知恵', skillType: 'buff',   capKana: 'さいたま', s1: ['草加せんべい', 'そうかせんべい'], s2: ['深谷ねぎ', 'ふかやねぎ'], s3: ['川越', 'かわごえ'] },
  chiba:     { boss: '伊能忠敬', bossKana: 'いのうただたか', bossIcon: '🧭', skillName: '日本地図の測量術', skillType: 'stun',   capKana: 'ちば',     s1: ['らっかせい', 'らっかせい'], s2: ['成田空港', 'なりたくうこう'], s3: ['房総半島', 'ぼうそうはんとう'] },
  tokyo:     { boss: '徳川家康', bossKana: 'とくがわいえやす', bossIcon: '🗼', skillName: '江戸幕府の太平', skillType: 'barrier',   capKana: 'とうきょう', officeType: 'to', s1: ['東京タワー', 'とうきょうたわー'], s2: ['スカイツリー', 'すかいつりー'], s3: ['浅草', 'あさくさ'] },
  kanagawa:  { boss: '北条政子', bossKana: 'ほうじょうまさこ', bossIcon: '⛩️', skillName: '尼将軍の大演説', skillType: 'debuff', capKana: 'よこはま', s1: ['横浜港', 'よこはまこう'], s2: ['鎌倉大仏', 'かまくらだいぶつ'], s3: ['箱根温泉', 'はこねおんせん'] },
  niigata:   { boss: '上杉謙信', bossKana: 'うえすぎけんしん', bossIcon: '🐉', skillName: '越後の龍・車懸り', skillType: 'counter', capKana: 'にいがた', s1: ['コシヒカリ', 'こしひかり'], s2: ['信濃川', 'しなのがわ'], s3: ['佐渡島', 'さどがしま'] },
  toyama:    { boss: '大伴家持', bossKana: 'おおとものやかもち', bossIcon: '🌷', skillName: '万葉集・立山の詠歌', skillType: 'slow',   capKana: 'とやま',   s1: ['チューリップ', 'ちゅーりっぷ'], s2: ['ホタルイカ', 'ほたるいか'], s3: ['立山連峰', 'たてやまれんぽう'] },
  ishikawa:  { boss: '前田利家', bossKana: 'まえだとしいえ', bossIcon: '✨', skillName: '加賀百万石の槍', skillType: 'damage', capKana: 'かなざわ', s1: ['金箔', 'きんぱく'], s2: ['兼六園', 'けんろくえん'], s3: ['能登半島', 'のとはんとう'] },
  fukui:     { boss: '杉田玄白', bossKana: 'すぎたげんぱく', bossIcon: '📖', skillName: '解体新書のひらめき', skillType: 'debuff', capKana: 'ふくい',   s1: ['恐竜化石', 'きょうりゅうかせき'], s2: ['めがね', 'めがね'], s3: ['東尋坊', 'とうじんぼう'] },
  yamanashi: { boss: '武田信玄', bossKana: 'たけだしんげん', bossIcon: '🐯', skillName: '風林火山の猛攻', skillType: 'damage', capKana: 'こうふ',   s1: ['ぶどう', 'ぶどう'], s2: ['富士山', 'ふじさん'], s3: ['河口湖', 'かわぐちこ'] },
  nagano:    { boss: '真田幸村', bossKana: 'さなだゆきむら', bossIcon: '⚔️', skillName: '六文銭・赤備えの奇策', skillType: 'counter',   capKana: 'ながの',   s1: ['レタス', 'れたす'], s2: ['信州そば', 'しんしゅうそば'], s3: ['松本城', 'まつもとじょう'] },
  gifu:      { boss: '明智光秀', bossKana: 'あけちみつひで', bossIcon: '💠', skillName: '水色桔梗・電撃の策', skillType: 'counter', capKana: 'ぎふ',     s1: ['白川郷', 'しらかわごう'], s2: ['さるぼぼ', 'さるぼぼ'], s3: ['飛騨高山', 'ひだたかやま'] },
  shizuoka:  { boss: '井伊直虎', bossKana: 'いいなおとら', bossIcon: '🍵', skillName: '女城主の緑茶エール', skillType: 'heal',   capKana: 'しずおか', s1: ['お茶', 'おちゃ'], s2: ['富士山', 'ふじさん'], s3: ['浜名湖', 'はまなこ'] },
  aichi:     { boss: '織田信長', bossKana: 'おだのぶなが', bossIcon: '🔥', skillName: '天下布武', skillType: 'damage', capKana: 'なごや',   s1: ['名古屋城', 'なごやじょう'], s2: ['自動車工業', 'じどうしゃこうぎょう'], s3: ['しゃちほこ', 'しゃちほこ'] },
  mie:       { boss: '服部半蔵', bossKana: 'はっとりはんぞう', bossIcon: '🥷', skillName: '伊賀忍法・影縫い', skillType: 'stun',   capKana: 'つ',       s1: ['伊勢神宮', 'いせじんぐう'], s2: ['真珠', 'しんじゅ'], s3: ['鈴鹿サーキット', 'すずかさーきっと'] },
  shiga:     { boss: '石田三成', bossKana: 'いしだみつなり', bossIcon: '🏞️', skillName: '大一大万大吉', skillType: 'barrier',   capKana: 'おおつ',   s1: ['琵琶湖', 'びわこ'], s2: ['近江牛', 'おうみぎゅう'], s3: ['彦根城', 'ひこねじょう'] },
  kyoto:     { boss: '紫式部', bossKana: 'むらさきしきぶ', bossIcon: '🌸', skillName: '源氏物語・黄金の筆', skillType: 'slow', capKana: 'きょうと', officeType: 'fu', s1: ['金閣寺', 'きんかくじ'], s2: ['清水寺', 'きよみずでら'], s3: ['嵐山', 'あらしやま'] },
  osaka:     { boss: '豊臣秀吉', bossKana: 'とよとみひでよし', bossIcon: '🏯', skillName: '太閤の千成瓢箪', skillType: 'buff', capKana: 'おおさか', officeType: 'fu', s1: ['たこやき', 'たこやき'], s2: ['大阪城', 'おおさかじょう'], s3: ['通天閣', 'つうてんかく'] },
  hyogo:     { boss: '平清盛', bossKana: 'たいらのきよもり', bossIcon: '☀️', skillName: '日宋貿易・太陽の扇', skillType: 'counter',   capKana: 'こうべ',   s1: ['姫路城', 'ひめじじょう'], s2: ['神戸牛', 'こうべぎゅう'], s3: ['淡路島', 'あわじしま'] },
  nara:      { boss: '聖徳太子', bossKana: 'しょうとくたいし', bossIcon: '🦌', skillName: '十七条の和の力', skillType: 'barrier',   capKana: 'なら',     s1: ['東大寺', 'とうだいじ'], s2: ['法隆寺', 'ほうりゅうじ'], s3: ['奈良公園', 'ならこうえん'] },
  wakayama:  { boss: '徳川吉宗', bossKana: 'とくがわよしむね', bossIcon: '🍊', skillName: '紀州みかんチャージ', skillType: 'heal',   capKana: 'わかやま', s1: ['みかん', 'みかん'], s2: ['うめぼし', 'うめぼし'], s3: ['熊野古道', 'くまのこどう'] },
  tottori:   { boss: '大国主命', bossKana: 'おおくにぬしのみこと', bossIcon: '🐇', skillName: '因幡の白うさぎ・砂丘風', skillType: 'debuff',   capKana: 'とっとり', s1: ['鳥取砂丘', 'とっとりさきゅう'], s2: ['なし', 'なし'], s3: ['大山', 'だいせん'] },
  shimane:   { boss: '出雲阿国', bossKana: 'いずものおくに', bossIcon: '⛩️', skillName: 'かぶき踊り・縁結びの舞', skillType: 'heal',   capKana: 'まつえ',   s1: ['出雲大社', 'いずもたいしゃ'], s2: ['しじみ', 'しじみ'], s3: ['石見銀山', 'いわみぎんざん'] },
  okayama:   { boss: '桃太郎', bossKana: 'ももたろう', bossIcon: '🍑', skillName: '鬼退治・日本一の斬撃', skillType: 'damage', capKana: 'おかやま', s1: ['もも', 'もも'], s2: ['マスカット', 'ますかっと'], s3: ['瀬戸大橋', 'せとおおはし'] },
  hiroshima: { boss: '毛利元就', bossKana: 'もうりもとなり', bossIcon: '🏹', skillName: '三本の矢・連撃', skillType: 'counter', capKana: 'ひろしま', s1: ['かき', 'かき'], s2: ['厳島神社', 'いつくしまじんじゃ'], s3: ['お好み焼き', 'おこのみやき'] },
  yamaguchi: { boss: '金子みすゞ', bossKana: 'かねこみすず', bossIcon: '🌟', skillName: 'みんなちがってみんないい', skillType: 'heal',   capKana: 'やまぐち', s1: ['ふぐ', 'ふぐ'], s2: ['秋吉台', 'あきよしだい'], s3: ['関門海峡', 'かんもんかいきょう'] },
  tokushima: { boss: '源義経', bossKana: 'みなもとのよしつね', bossIcon: '🌀', skillName: '八艘飛び・鳴門のうずしお', skillType: 'slow',   capKana: 'とくしま', s1: ['うずしお', 'うずしお'], s2: ['阿波おどり', 'あわおどり'], s3: ['すだち', 'すだち'] },
  kagawa:    { boss: '平賀源内', bossKana: 'ひらがげんない', bossIcon: '⚡', skillName: 'エレキテル電撃', skillType: 'stun',   capKana: 'たかまつ', s1: ['さぬきうどん', 'さぬきうどん'], s2: ['オリーブ', 'おりーぶ'], s3: ['瀬戸内海', 'せとないかい'] },
  ehime:     { boss: '正岡子規', bossKana: 'まさおかしき', bossIcon: '⚾', skillName: '俳句＆野球エール', skillType: 'buff',   capKana: 'まつやま', s1: ['みかん', 'みかん'], s2: ['道後温泉', 'どうごおんせん'], s3: ['今治タオル', 'いまばりたおる'] },
  kochi:     { boss: '坂本龍馬', bossKana: 'さかもとりょうま', bossIcon: '🐟', skillName: '土佐のカツオパワー', skillType: 'buff',   capKana: 'こうち',   s1: ['かつお', 'かつお'], s2: ['四万十川', 'しまんとがわ'], s3: ['桂浜', 'かつらはま'] },
  fukuoka:   { boss: '菅原道真', bossKana: 'すがわらのみちざね', bossIcon: '🌸', skillName: '飛梅・学問の神の雷撃', skillType: 'debuff', capKana: 'ふくおか', s1: ['博多ラーメン', 'はかたらーめん'], s2: ['明太子', 'めんたいこ'], s3: ['太宰府天満宮', 'だざいふてんまんぐう'] },
  saga:      { boss: '卑弥呼', bossKana: 'ひみこ', bossIcon: '🏺', skillName: '邪馬台国の銅鏡封印', skillType: 'stun',   capKana: 'さが',     s1: ['有田焼', 'ありたやき'], s2: ['吉野ヶ里遺跡', 'よしのがりいせき'], s3: ['有明海', 'ありあけかい'] },
  nagasaki:  { boss: '天草四郎', bossKana: 'あまくさしろう', bossIcon: '✝️', skillName: '島原の光・希望の旗', skillType: 'debuff',   capKana: 'ながさき', s1: ['カステラ', 'かすてら'], s2: ['ハウステンボス', 'はうすてんぼす'], s3: ['グラバー園', 'ぐらばーえん'] },
  kumamoto:  { boss: '加藤清正', bossKana: 'かとうきよまさ', bossIcon: '🐯', skillName: '熊本城・虎退治の槍', skillType: 'barrier', capKana: 'くまもと', s1: ['すいか', 'すいか'], s2: ['阿蘇山', 'あそさん'], s3: ['熊本城', 'くまもとじょう'] },
  oita:      { boss: 'ザビエル', bossKana: 'ざびえる', bossIcon: '♨️', skillName: '別府の湯けむり・伝来の光', skillType: 'heal',   capKana: 'おおいた', s1: ['別府温泉', 'べっぷおんせん'], s2: ['かぼす', 'かぼす'], s3: ['湯布院', 'ゆふいん'] },
  miyazaki:  { boss: '天照大御神', bossKana: 'あまてらすおおみかみ', bossIcon: '☀️', skillName: '天岩戸・太陽の輝き', skillType: 'barrier',   capKana: 'みやざき', s1: ['マンゴー', 'まんごー'], s2: ['高千穂峡', 'たかちほきょう'], s3: ['ピーマン', 'ぴーまん'] },
  kagoshima: { boss: '西郷隆盛', bossKana: 'さいごうたかもり', bossIcon: '🌋', skillName: '桜島マグマ・敬天愛人', skillType: 'buff', capKana: 'かごしま', s1: ['桜島', 'さくらじま'], s2: ['さつまいも', 'さつまいも'], s3: ['屋久島', 'やくしま'] },
  okinawa:   { boss: '尚巴志', bossKana: 'しょうはし', bossIcon: '🌺', skillName: '琉球王の首里城ブレス', skillType: 'counter', capKana: 'なは',     s1: ['ゴーヤー', 'ごーやー'], s2: ['首里城', 'しゅりじょう'], s3: ['美ら海水族館', 'ちゅらうみすいぞくかん'] }
};

// =========================================================================
// 2. 自軍・敵ボスのステータス計算（警戒Lv.1〜Lv.10・攻撃力強化版）
// =========================================================================
function getPlayerArmyStats() {
  const totalPop = state.battle.conquered.reduce((sum, id) => {
    const p = PREFECTURES.find(item => item.id === id);
    return sum + (p ? p.pop : 0);
  }, 0);
  // 攻撃力の上昇はゆるやか（最大約1.8倍）に抑え、その分HPと必殺技の回転率を大きく伸ばす
  const atkMult = Math.round((1 + Math.sqrt(totalPop) * 0.0072) * 100) / 100;
  const maxHp = 160 + Math.round(Math.sqrt(totalPop) * 3.8);
  const spBonus = Math.round(Math.min(18, Math.sqrt(totalPop) * 0.16));
  return { totalPop, atkMult, maxHp, spBonus };
}

// 敵の強さ（難易度）設定
const BATTLE_DIFFICULTY = {
  easy:   { label: '🌱 やさしい', hint: 'ローマ字に慣れたい子向け', hpMult: 0.7,  atkMult: 0.5,  speedMult: 0.6 },
  normal: { label: '🔥 ふつう',   hint: '小学生おすすめ',           hpMult: 0.9,  atkMult: 0.75, speedMult: 0.8 },
  hard:   { label: '💀 げきむず', hint: 'タイピング達人・大人向け', hpMult: 1.0,  atkMult: 1.0,  speedMult: 1.0 }
};

function getBattleDifficultyConfig() {
  return BATTLE_DIFFICULTY[state.battle.difficulty] || BATTLE_DIFFICULTY.normal;
}

// 人口と制圧数（警戒レベル Lv.1〜Lv.10）と難易度に応じて敵ボスの体力・攻撃力・強さランクを計算
function getBattleBossStats(prefId, level = 1) {
  const p = PREFECTURES.find(item => item.id === prefId);
  const pop = p ? p.pop : 100;
  const lvMult = level === 1 ? 1.0 : (level === 2 ? 1.2 : 1.4);
  const diff = getBattleDifficultyConfig();

  // スタート時（1〜5県制圧）を警戒Lv.1とし、5県制圧ごとに1段階アップ（46県制圧で最大Lv.10）
  const conqCount = Math.max(0, state.battle.conquered.length - 1);
  const alertLevel = Math.min(10, Math.floor(conqCount / 5) + 1);
  const alertHpMult = 1 + (alertLevel - 1) * 0.06;
  const alertAtkMult = 1 + (alertLevel - 1) * 0.10;

  const baseHp = 300 + pop * 0.55;
  const maxHp = Math.max(100, Math.round((baseHp * lvMult * alertHpMult * diff.hpMult) / 10) * 10);

  const baseAtk = 22 + Math.sqrt(pop) * 1.05;
  const atkDmg = Math.max(8, Math.round(baseAtk * alertAtkMult * diff.atkMult));

  let rank = 1;
  if (pop >= 900) rank = 5;
  else if (pop >= 500) rank = 4;
  else if (pop >= 200) rank = 3;
  else if (pop >= 100) rank = 2;
  const stars = '★'.repeat(rank) + '☆'.repeat(5 - rank);

  return { pop, maxHp, atkDmg, rank, stars, alertLevel };
}

// =========================================================================
// 3. 陣取り領土判定・HUD初期化・割合メーター・武将選択モーダル
// =========================================================================
function getBattleNeighbors(prefId) {
  const p = PREFECTURES.find(item => item.id === prefId);
  const set = new Set(p ? p.neighbors : []);
  BATTLE_SEA_LINKS.forEach(([a, b]) => {
    if (a === prefId) set.add(b);
    if (b === prefId) set.add(a);
  });
  return Array.from(set);
}

function getBattleAttackableIds() {
  if (state.battle.conquered.length === 0) return [];
  const set = new Set();
  state.battle.conquered.forEach(cid => {
    getBattleNeighbors(cid).forEach(nid => {
      if (!state.battle.conquered.includes(nid)) set.add(nid);
    });
  });
  return Array.from(set);
}

function toggleBattleSection(bodyId, arrowId) {
  playSound('click');
  const body = document.getElementById(bodyId);
  const arrow = document.getElementById(arrowId);
  if (!body) return;
  const isHidden = body.classList.toggle('hidden');
  if (arrow) {
    arrow.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(180deg)';
  }
}

function toggleBattleRatioPanel() {
  toggleBattleSection('battle-ratio-body', 'ratio-toggle-arrow');
}

function updateBattleRatioWidget() {
  const base = 47;
  const compared = state.battle.conquered.length;
  const ratio = compared / base;
  const pct = ratio * 100;
  const wari = ratio * 10;

  const pctStr = compared === 0 ? '0' : (compared === base ? '100' : pct.toFixed(1));
  const decStr = compared === 0 ? '0' : (compared === base ? '1' : ratio.toFixed(3));

  const baseEl = document.getElementById('ratio-base-val');
  const compEl = document.getElementById('ratio-compared-val');
  const pctEl = document.getElementById('ratio-percent-val');
  const wariEl = document.getElementById('ratio-wari-badge');
  const summaryEl = document.getElementById('ratio-summary-badge');
  const formulaEl = document.getElementById('ratio-formula-text');

  if (baseEl) baseEl.textContent = String(base);
  if (compEl) compEl.textContent = String(compared);
  if (pctEl) pctEl.textContent = `${pctStr}%`;
  if (wariEl) wariEl.textContent = `約 ${wari.toFixed(1)} 割`;
  if (summaryEl) summaryEl.textContent = `${pctStr}%（約 ${wari.toFixed(1)} 割）`;
  if (formulaEl) formulaEl.textContent = `${compared} ÷ ${base} ＝ ${decStr}（${pctStr}%）`;
}

function initBattlePanelUI() {
  const count = state.battle.conquered.length;
  const army = getPlayerArmyStats();
  const selectBanner = document.getElementById('battle-select-banner');
  if (selectBanner) {
    selectBanner.classList.toggle('hidden', count > 0 || state.mode !== 'battle');
  }
  const tenkaBanner = document.getElementById('battle-tenka-banner');
  if (tenkaBanner) {
    tenkaBanner.classList.toggle('hidden', count < 47 || state.mode !== 'battle');
  }

  document.getElementById('battle-conquest-badge').textContent = `${count} / 47 制圧`;
  document.getElementById('battle-conquest-bar').style.width = `${Math.round((count / 47) * 100)}%`;
  document.getElementById('army-total-pop').textContent = `${army.totalPop.toLocaleString()}万人`;
  document.getElementById('army-atk-mult').textContent = `${army.atkMult.toFixed(2)}倍`;
  document.getElementById('army-max-hp').textContent = String(army.maxHp);

  const guideEl = document.getElementById('battle-guide-msg');
  if (count === 0) {
    guideEl.textContent = 'まずは地図からスタートする「自分の都道府県」をタップしよう！';
  } else if (count >= 47) {
    guideEl.textContent = '👑 日本全国 完全統一おめでとう！どの県とも自由に再戦できるよ！';
  } else {
    guideEl.textContent = '領土を広げて「総兵力（人口）」を増やすと攻撃力＆HPがUP！まずは倒せそうな県から攻めよう！';
  }

  updateBattleRatioWidget();
  updateMyPrefWidget();
  updateBattleSkillUI();
  updateBattleDifficultyButtons();
  updateBattleLevelButtons();
  updateBattleTargetPreview();
}

// 左上HUD内に常時表示する「本拠地＆そうび中キャラクター」ウィジェット更新
function updateMyPrefWidget() {
  const widget = document.getElementById('battle-my-pref-widget');
  if (!widget) return;

  const originId = state.battle.originPrefId || (state.battle.conquered.length > 0 ? state.battle.conquered[0] : null);
  if (!originId || state.battle.conquered.length === 0) {
    widget.classList.add('hidden');
    return;
  }

  const eqId = (state.battle.equippedSkillId && state.battle.conquered.includes(state.battle.equippedSkillId))
    ? state.battle.equippedSkillId
    : originId;

  const isSame = originId === eqId;
  if (isSame) state.battle.widgetFocus = 'equipped';

  const focusMode = state.battle.widgetFocus === 'origin' ? 'origin' : 'equipped';
  const mainId = focusMode === 'origin' ? originId : eqId;
  const mainP = PREFECTURES.find(item => item.id === mainId);
  const mainBd = BATTLE_DATA[mainId];
  if (!mainP || !mainBd) {
    widget.classList.add('hidden');
    return;
  }

  widget.classList.remove('hidden');

  const stage = document.getElementById('my-pref-chars-stage');
  stage.innerHTML = '';

  if (isSame) {
    const wrap = document.createElement('div');
    wrap.className = 'relative -mt-14 w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center text-8xl drop-shadow-[0_12px_20px_rgba(0,0,0,0.88)] overflow-visible transition-transform duration-300 hover:scale-105';
    renderCharVisual(wrap, originId, mainBd.bossIcon, 'w-full h-full object-contain scale-[1.15]');
    stage.appendChild(wrap);
  } else {
    const eqBd = BATTLE_DATA[eqId];
    const origBd = BATTLE_DATA[originId];

    const makeCharSlot = (prefId, bd, slotRole, isBig) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.title = isBig ? 'タップでもう一方のキャラを大きく表示' : 'タップでこのキャラを大きく表示';
      btn.onclick = () => toggleMyPrefWidgetFocus(slotRole);
      btn.className = `relative flex flex-col items-center justify-end overflow-visible transition-all duration-300 focus:outline-none ${
        isBig
          ? 'z-20 -mt-16 scale-100 cursor-pointer hover:scale-105'
          : 'z-10 mb-1 opacity-85 hover:opacity-100 hover:scale-[1.15] cursor-pointer'
      }`;

      const imgWrap = document.createElement('div');
      imgWrap.className = isBig
        ? 'w-56 h-56 sm:w-64 sm:h-64 flex items-center justify-center text-8xl drop-shadow-[0_14px_22px_rgba(0,0,0,0.92)] overflow-visible transition-all duration-300'
        : 'w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center text-4xl drop-shadow-[0_6px_10px_rgba(0,0,0,0.85)] overflow-visible transition-all duration-300';
      renderCharVisual(imgWrap, prefId, bd.bossIcon, isBig ? 'w-full h-full object-contain scale-[1.15]' : 'w-full h-full object-contain');

      btn.appendChild(imgWrap);
      return btn;
    };

    stage.appendChild(makeCharSlot(originId, origBd, 'origin', focusMode === 'origin'));
    stage.appendChild(makeCharSlot(eqId, eqBd, 'equipped', focusMode === 'equipped'));
  }

  const roleBadge = document.getElementById('my-pref-role-badge');
  const swapHint = document.getElementById('my-pref-swap-hint');
  const skillLabel = document.getElementById('my-pref-skill-label');

  if (isSame) {
    roleBadge.textContent = '🏠 本拠地 ＆ ⚡ そうび中';
    roleBadge.className = 'px-2.5 py-0.5 rounded-full bg-sky-500/35 border border-sky-300/70 text-sky-200 text-[11px] font-extrabold';
    swapHint.classList.add('hidden');
    skillLabel.textContent = '💥 必殺技';
  } else if (focusMode === 'equipped') {
    roleBadge.textContent = '⚡ そうび中の相棒';
    roleBadge.className = 'px-2.5 py-0.5 rounded-full bg-amber-400/25 border border-amber-300/80 text-amber-200 text-[11px] font-extrabold';
    swapHint.classList.remove('hidden');
    skillLabel.textContent = '💥 そうび技';
  } else {
    roleBadge.textContent = '🏠 自分の本拠地';
    roleBadge.className = 'px-2.5 py-0.5 rounded-full bg-sky-500/35 border border-sky-300/70 text-sky-200 text-[11px] font-extrabold';
    swapHint.classList.remove('hidden');
    skillLabel.textContent = '💥 本拠地技';
  }

  document.getElementById('my-pref-region-tag').textContent = REGION_NAMES[mainP.region] || '';
  document.getElementById('my-pref-name').textContent = mainP.name;
  document.getElementById('my-pref-char-name').textContent = mainBd.boss;
  document.getElementById('my-pref-skill-mini').textContent = mainBd.skillName;
}

function toggleMyPrefWidgetFocus(clickedRole) {
  playSound('click');
  if (clickedRole && clickedRole !== state.battle.widgetFocus) {
    state.battle.widgetFocus = clickedRole;
  } else {
    state.battle.widgetFocus = state.battle.widgetFocus === 'equipped' ? 'origin' : 'equipped';
  }
  updateMyPrefWidget();
}

function openBattleOriginModal(prefId) {
  const p = PREFECTURES.find(item => item.id === prefId);
  const bd = BATTLE_DATA[prefId];
  if (!p || !bd) return;

  state.battle.pendingStartPrefId = prefId;
  renderMap();

  const tInfo = SKILL_TYPE_INFO[bd.skillType];
  renderCharVisual(document.getElementById('origin-modal-char-img'), prefId, bd.bossIcon, 'w-full h-full object-contain scale-110');
  document.getElementById('origin-modal-region').textContent = `${REGION_NAMES[p.region]} ／ 県庁所在地：${p.capital} ／ 人口 約${p.pop}万人`;
  document.getElementById('origin-modal-pref-name').textContent = p.name;
  document.getElementById('origin-modal-boss-name').textContent = bd.boss;
  const typeEl = document.getElementById('origin-modal-skill-type');
  typeEl.textContent = tInfo.label;
  typeEl.className = `text-[10px] font-bold px-2 py-0.5 rounded-full ${tInfo.badgeClass}`;
  document.getElementById('origin-modal-skill-name').textContent = `${bd.bossIcon} ${bd.skillName}`;
  document.getElementById('origin-modal-skill-desc').textContent = tInfo.desc;

  document.getElementById('battle-origin-modal').classList.remove('hidden');
}

function closeBattleOriginModal() {
  state.battle.pendingStartPrefId = null;
  document.getElementById('battle-origin-modal').classList.add('hidden');
  renderMap();
}

function confirmBattleOrigin() {
  const prefId = state.battle.pendingStartPrefId;
  if (!prefId) return;
  const p = PREFECTURES.find(item => item.id === prefId);

  state.battle.originPrefId = prefId;
  state.battle.conquered = [prefId];
  state.battle.equippedSkillId = prefId;
  state.battle.selectedTargetId = null;
  state.battle.pendingStartPrefId = null;
  state.homePrefId = prefId;

  saveData();
  document.getElementById('battle-origin-modal').classList.add('hidden');
  playSound('fanfare');
  initBattlePanelUI();
  renderMap();
  updateTitleScreenStats();
  showToast(`🚩 ${p.name}から日本統一スタート！黄色く光るおとなりの県に攻め込もう！`);
}

function handleBattleMapClick(prefId) {
  const p = PREFECTURES.find(item => item.id === prefId);
  if (!p) return;

  if (state.battle.conquered.length === 0) {
    playSound('click');
    openBattleOriginModal(prefId);
    return;
  }

  const attackable = getBattleAttackableIds();
  const allCleared = state.battle.conquered.length >= 47;

  if (allCleared || attackable.includes(prefId)) {
    playSound('click');
    state.battle.selectedTargetId = prefId;
    updateBattleTargetPreview();
    renderMap();
  } else if (state.battle.conquered.includes(prefId)) {
    playSound('click');
    showToast(`✅ ${p.name}はすでにあなたの領土です！黄色い県をタップして攻め込もう！`);
  } else {
    playSound('wrong');
    showToast(`🔒 ${p.name}はまだ遠いよ！黄色く光るおとなりの県から攻めよう！`);
  }
}

function updateBattleTargetPreview() {
  const box = document.getElementById('battle-target-preview');
  const emptyBox = document.getElementById('battle-target-empty');
  const targetId = state.battle.selectedTargetId;

  if (state.battle.conquered.length === 0) {
    box.classList.add('hidden');
    if (emptyBox) emptyBox.classList.add('hidden');
    return;
  }

  if (!targetId) {
    box.classList.add('hidden');
    if (emptyBox) emptyBox.classList.remove('hidden');
    return;
  }

  const p = PREFECTURES.find(item => item.id === targetId);
  const bd = BATTLE_DATA[targetId];
  if (!p || !bd) return;

  if (emptyBox) emptyBox.classList.add('hidden');
  box.classList.remove('hidden');

  const stats = getBattleBossStats(targetId, state.battle.level);
  const army = getPlayerArmyStats();
  const tInfo = SKILL_TYPE_INFO[bd.skillType];

  document.getElementById('preview-boss-stars').textContent = stats.stars;
  renderCharVisual(document.getElementById('preview-boss-icon'), targetId, bd.bossIcon, 'w-full h-full object-contain scale-[1.15] drop-shadow-[0_6px_10px_rgba(0,0,0,0.8)]');
  document.getElementById('preview-pref-name').textContent = `${p.name}（${p.capital}）`;
  document.getElementById('preview-boss-name').textContent = `BOSS：${bd.boss}`;
  document.getElementById('preview-boss-stats').textContent = `👥 人口 約${stats.pop}万人 ／ ❤️ HP ${stats.maxHp} ／ ⚔️攻撃 ${stats.atkDmg} ／ 🛡️警戒Lv.${stats.alertLevel}`;
  document.getElementById('preview-boss-skill-tag').textContent = `🎁 撃破報酬：「${bd.skillName}」（${tInfo.label}）`;

  const dangerEl = document.getElementById('preview-danger-badge');
  const powerRatio = (army.atkMult * army.maxHp) / (stats.maxHp * 0.34);
  if (powerRatio < 0.72) {
    dangerEl.textContent = '💀 危険！まだ強敵すぎるかも…周りの県を制圧して総兵力を増やそう！';
    dangerEl.className = 'text-xs font-extrabold px-3 py-1.5 rounded-xl border text-center bg-rose-950/90 border-rose-400 text-rose-200';
  } else if (powerRatio < 1.05) {
    dangerEl.textContent = '🔥 強敵！必殺技とコンボを駆使して挑め！';
    dangerEl.className = 'text-xs font-extrabold px-3 py-1.5 rounded-xl border text-center bg-amber-950/90 border-amber-400 text-amber-200';
  } else {
    dangerEl.textContent = '✨ 勝機あり！自軍の兵力なら十分に戦えるぞ！';
    dangerEl.className = 'text-xs font-extrabold px-3 py-1.5 rounded-xl border text-center bg-emerald-950/90 border-emerald-400 text-emerald-200';
  }
}

function setBattleDifficulty(diffKey) {
  if (!BATTLE_DIFFICULTY[diffKey]) return;
  state.battle.difficulty = diffKey;
  saveData();
  playSound('click');
  updateBattleDifficultyButtons();
  updateBattleTargetPreview();
  showToast(`🛡️ 敵の強さを「${BATTLE_DIFFICULTY[diffKey].label}」に変更しました！`);
}

function updateBattleDifficultyButtons() {
  const cur = state.battle.difficulty || 'normal';
  const cfg = getBattleDifficultyConfig();
  const hintEl = document.getElementById('battle-diff-hint');
  if (hintEl) hintEl.textContent = cfg.hint;

  const styles = {
    easy:   'bg-gradient-to-b from-emerald-400 to-emerald-500 border-emerald-200 text-slate-950 shadow-lg',
    normal: 'bg-gradient-to-b from-amber-400 to-amber-500 border-amber-200 text-slate-950 shadow-lg',
    hard:   'bg-gradient-to-b from-rose-500 to-red-600 border-rose-200 text-white shadow-lg'
  };

  ['easy', 'normal', 'hard'].forEach(key => {
    const btn = document.getElementById(`btn-bdiff-${key}`);
    if (!btn) return;
    const active = cur === key;
    btn.className = `bdiff-btn game-btn-3d py-1 px-1 rounded-xl border-2 text-center transition ${
      active ? styles[key] : 'bg-slate-800/85 border-slate-600 text-slate-200 hover:bg-slate-700'
    }`;
  });
}

function setBattleLevel(lv, inArena = false) {
  state.battle.level = lv;
  saveData();
  playSound('click');
  updateBattleLevelButtons();
  updateBattleTargetPreview();

  if (inArena && state.battle.inArena && state.battle.selectedTargetId) {
    state.battle.promptQueue = buildBattlePrompts(state.battle.selectedTargetId, lv);
    nextBattlePrompt();
    showToast(`⌨️ タイピングレベルを Lv.${lv} に切り替えました！`);
  }
}

function updateBattleLevelButtons() {
  const descs = {
    1: 'Lv.1（単語）：県名・県庁所在地・特産品・名所・偉人・おとなりの県の単語で攻撃！',
    2: 'Lv.2（短文）：「けんちょうしょざいちはまえばししだ」などの短い文章で攻撃！',
    3: 'Lv.3（長文）：「ぐんまけんのけんちょうしょざいちはまえばししだ」などの長い文章で攻撃！'
  };
  const descEl = document.getElementById('battle-level-desc');
  if (descEl) descEl.textContent = descs[state.battle.level];

  [1, 2, 3].forEach(lv => {
    const active = state.battle.level === lv;
    const btn = document.getElementById(`btn-blv-${lv}`);
    if (btn) {
      btn.className = `blv-btn game-btn-3d py-1 px-1 rounded-xl border-2 text-center transition ${
        active
          ? 'bg-gradient-to-b from-amber-400 to-amber-500 border-amber-200 text-slate-950 shadow-lg'
          : 'bg-slate-800/85 border-slate-600 text-slate-200 hover:bg-slate-700'
      }`;
    }
    const arenaBtn = document.getElementById(`arena-lv-${lv}`);
    if (arenaBtn) {
      arenaBtn.className = `px-2 py-1 rounded-md transition ${
        active ? 'bg-amber-400 text-slate-950 font-extrabold' : 'text-amber-200/80 hover:text-white'
      }`;
    }
  });
}

function updateBattleSkillUI() {
  const conquered = state.battle.conquered;
  document.getElementById('battle-skill-count').textContent = `${conquered.length} / 47 解放`;

  const iconEl = document.getElementById('eq-skill-icon');
  if (conquered.length === 0) {
    if (iconEl) iconEl.textContent = '⚡';
    document.getElementById('eq-skill-name').textContent = '未選択';
    const badge = document.getElementById('eq-skill-type-badge');
    badge.textContent = '---';
    badge.className = 'text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-700 text-slate-300 shrink-0';
    document.getElementById('eq-skill-owner').textContent = '自分の都道府県を選ぶと必殺技が使えるよ！';
    document.getElementById('eq-skill-desc').textContent = '';
    return;
  }

  if (!conquered.includes(state.battle.equippedSkillId)) {
    state.battle.equippedSkillId = conquered[0];
  }

  const eqId = state.battle.equippedSkillId;
  const p = PREFECTURES.find(item => item.id === eqId);
  const bd = BATTLE_DATA[eqId];
  if (p && bd) {
    const tInfo = SKILL_TYPE_INFO[bd.skillType];
    renderCharVisual(iconEl, eqId, bd.bossIcon, 'w-full h-full object-contain p-0.5');
    document.getElementById('eq-skill-name').textContent = bd.skillName;
    const badge = document.getElementById('eq-skill-type-badge');
    badge.textContent = tInfo.label;
    badge.className = `text-[11px] font-bold px-2.5 py-0.5 rounded-full shrink-0 ${tInfo.badgeClass}`;
    document.getElementById('eq-skill-owner').textContent = `${p.name}・${bd.boss} の技`;
    document.getElementById('eq-skill-desc').textContent = tInfo.desc;
  }
}

let skillModalFilter = 'all';

function openBattleSkillModal() {
  playSound('click');
  skillModalFilter = 'all';
  renderBattleSkillModal();
  document.getElementById('battle-skill-modal').classList.remove('hidden');
}

function closeBattleSkillModal() {
  playSound('click');
  document.getElementById('battle-skill-modal').classList.add('hidden');
}

function setSkillModalFilter(filterKey) {
  playSound('click');
  skillModalFilter = filterKey;
  renderBattleSkillModal();
}

function renderBattleSkillModal() {
  const conquered = state.battle.conquered;
  const eqId = state.battle.equippedSkillId;
  const progressEl = document.getElementById('skill-modal-progress');
  if (progressEl) progressEl.textContent = `${conquered.length} / 47 解放`;

  ['all', 'unlocked', 'damage', 'stun', 'heal', 'buff', 'barrier', 'counter', 'debuff', 'slow'].forEach(key => {
    const btn = document.getElementById(`skill-filter-${key}`);
    if (!btn) return;
    const active = skillModalFilter === key;
    btn.className = `skill-filter-btn px-3 py-1 rounded-xl text-xs font-extrabold transition border ${
      active
        ? 'bg-amber-400 text-slate-950 border-amber-200 shadow'
        : 'bg-slate-800/80 text-slate-300 border-slate-600 hover:bg-slate-700'
    }`;
  });

  const grid = document.getElementById('battle-skill-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const sortedPrefs = [...PREFECTURES].sort((a, b) => a.code - b.code);
  const filteredPrefs = sortedPrefs.filter(p => {
    const unlocked = conquered.includes(p.id);
    const bd = BATTLE_DATA[p.id];
    if (skillModalFilter === 'unlocked') return unlocked;
    if (['damage', 'stun', 'heal', 'buff', 'barrier', 'counter', 'debuff', 'slow'].includes(skillModalFilter)) {
      return unlocked && bd && bd.skillType === skillModalFilter;
    }
    return true;
  });

  if (filteredPrefs.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-12 text-center space-y-2">
        <div class="text-4xl">🔍</div>
        <p class="text-sm font-extrabold text-amber-200">該当する仲間がまだいません</p>
        <p class="text-xs text-slate-400 font-bold">ほかの都道府県を制圧して仲間を増やそう！</p>
      </div>
    `;
    return;
  }

  filteredPrefs.forEach(p => {
    const bd = BATTLE_DATA[p.id];
    if (!bd) return;
    const unlocked = conquered.includes(p.id);
    const isEquipped = unlocked && eqId === p.id;
    const card = document.createElement('button');
    card.type = 'button';

    if (unlocked) {
      const tInfo = SKILL_TYPE_INFO[bd.skillType];
      card.className = `group relative overflow-visible text-left rounded-2xl p-3 pt-2 border-2 transition flex flex-col items-center gap-1.5 ${
        isEquipped
          ? 'bg-gradient-to-b from-amber-900/80 via-amber-950/95 to-slate-950 border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.45)]'
          : 'bg-gradient-to-b from-slate-800/95 to-slate-950 border-slate-600 hover:border-amber-400 hover:-translate-y-1'
      }`;
      card.onclick = () => {
        openBattleSkillConfirmModal(p.id);
      };

      card.innerHTML = `
        <div class="w-full flex items-center justify-between gap-1 relative z-20">
          <span class="text-xs sm:text-sm font-extrabold text-sky-200 truncate">${p.name}</span>
          ${isEquipped ? '<span class="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold shrink-0 shadow">そうび中</span>' : ''}
        </div>
        <div class="skill-card-char relative z-10 -mt-7 w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center text-6xl overflow-visible drop-shadow-[0_8px_14px_rgba(0,0,0,0.85)] transition-transform duration-200 group-hover:scale-110"></div>
        <div class="w-full text-center space-y-1 -mt-2 relative z-20">
          <div class="text-sm font-extrabold text-amber-200 truncate">${bd.boss}</div>
          <div class="text-xs font-extrabold text-white bg-black/55 rounded-lg px-2 py-1 border border-amber-500/40 truncate">${bd.skillName}</div>
          <span class="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full ${tInfo.badgeClass}">${tInfo.label}</span>
        </div>
      `;
      const charBox = card.querySelector('.skill-card-char');
      renderCharVisual(charBox, p.id, bd.bossIcon, 'w-full h-full object-contain scale-110');
    } else {
      card.className = 'relative text-left rounded-2xl p-3 pt-2 border-2 border-slate-700/80 bg-slate-900/80 opacity-85 hover:opacity-100 transition flex flex-col items-center gap-2 cursor-not-allowed';
      card.onclick = () => {
        playSound('wrong');
        showToast(`🔒 ${p.name}を制圧すると仲間にできるよ！`);
      };

      card.innerHTML = `
        <div class="w-full flex items-center justify-between gap-1">
          <span class="text-xs sm:text-sm font-extrabold text-slate-200 truncate">${p.name}</span>
          <span class="text-[10px] text-slate-500 font-extrabold shrink-0">🔒</span>
        </div>
        <div class="w-24 h-24 sm:w-28 sm:h-28 my-1 rounded-2xl bg-slate-800/90 border-2 border-slate-700 flex items-center justify-center shadow-inner">
          <span class="text-5xl font-extrabold text-slate-500">？</span>
        </div>
        <div class="w-full text-center space-y-1">
          <div class="text-sm font-extrabold text-slate-500">？</div>
          <div class="text-xs font-bold text-slate-500 bg-slate-950/60 rounded-lg px-2 py-1 border border-slate-800">？？？</div>
          <span class="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-500">未解放</span>
        </div>
      `;
    }

    grid.appendChild(card);
  });
}

function openBattleSkillConfirmModal(prefId) {
  const p = PREFECTURES.find(item => item.id === prefId);
  const bd = BATTLE_DATA[prefId];
  if (!p || !bd) return;

  playSound('click');
  state.battle.pendingEquipPrefId = prefId;

  const tInfo = SKILL_TYPE_INFO[bd.skillType];
  renderCharVisual(document.getElementById('skill-confirm-char-img'), prefId, bd.bossIcon, 'w-full h-full object-contain scale-[1.15]');
  document.getElementById('skill-confirm-region').textContent = `${REGION_NAMES[p.region]} ／ 県庁所在地：${p.capital} ／ 人口 約${p.pop}万人`;
  document.getElementById('skill-confirm-pref-name').textContent = p.name;
  document.getElementById('skill-confirm-boss-name').textContent = bd.boss;
  const typeEl = document.getElementById('skill-confirm-type');
  typeEl.textContent = tInfo.label;
  typeEl.className = `text-[11px] font-bold px-2.5 py-0.5 rounded-full ${tInfo.badgeClass}`;
  document.getElementById('skill-confirm-skill-name').textContent = `${bd.bossIcon} ${bd.skillName}`;
  document.getElementById('skill-confirm-skill-desc').textContent = tInfo.desc;

  document.getElementById('battle-skill-confirm-modal').classList.remove('hidden');
}

function closeBattleSkillConfirmModal() {
  playSound('click');
  state.battle.pendingEquipPrefId = null;
  document.getElementById('battle-skill-confirm-modal').classList.add('hidden');
}

function confirmEquipBattleSkill() {
  const prefId = state.battle.pendingEquipPrefId;
  if (!prefId) return;
  state.battle.pendingEquipPrefId = null;
  state.battle.widgetFocus = 'equipped';
  document.getElementById('battle-skill-confirm-modal').classList.add('hidden');
  document.getElementById('battle-skill-modal').classList.add('hidden');
  equipBattleSkill(prefId);
}

function equipBattleSkill(prefId) {
  if (!prefId) return;
  state.battle.equippedSkillId = prefId;
  state.battle.widgetFocus = 'equipped';
  saveData();
  playSound('fanfare');
  updateBattleSkillUI();
  updateMyPrefWidget();
  const bd = BATTLE_DATA[prefId];
  if (bd) showToast(`💥 相棒を「${bd.boss}（${bd.skillName}）」にそうびしました！`);
}

function resetBattleProgress() {
  const btn = document.getElementById('btn-battle-reset');
  if (!state.battle.resetConfirm) {
    state.battle.resetConfirm = true;
    btn.textContent = '⚠️ もう一度押すと本当にリセットします';
    btn.classList.add('text-rose-400');
    setTimeout(() => {
      state.battle.resetConfirm = false;
      if (btn) {
        btn.textContent = '🔄 陣取りを最初からやり直す';
        btn.classList.remove('text-rose-400');
      }
    }, 4000);
    return;
  }

  state.battle.resetConfirm = false;
  state.battle.originPrefId = null;
  state.battle.pendingStartPrefId = null;
  state.battle.conquered = [];
  state.battle.equippedSkillId = null;
  state.battle.selectedTargetId = null;
  saveData();
  btn.textContent = '🔄 陣取りを最初からやり直す';
  btn.classList.remove('text-rose-400');
  initBattlePanelUI();
  renderMap();
  updateTitleScreenStats();
  showToast('🔄 陣取りをリセットしました！最初の都道府県を選び直そう！');
}

// =========================================================================
// 4. タイピングお題生成（全国2,000問超）＆ローマ字柔軟判定エンジン
// =========================================================================
function numToKana(n) {
  const digits = ['', 'いち', 'に', 'さん', 'よん', 'ご', 'ろく', 'なな', 'はち', 'きゅう'];
  const tens = ['', 'じゅう', 'にじゅう', 'さんじゅう', 'よんじゅう', 'ごじゅう', 'ろくじゅう', 'ななじゅう', 'はちじゅう', 'きゅうじゅう'];
  const hundreds = ['', 'ひゃく', 'にひゃく', 'さんびゃく', 'よんひゃく', 'ごひゃく', 'ろっぴゃく', 'ななひゃく', 'はっぴゃく', 'きゅうひゃく'];
  const thousands = ['', 'せん', 'にせん', 'さんぜん', 'よんせん', 'ごせん', 'ろくせん', 'ななせん', 'はっせん', 'きゅうせん'];
  if (n <= 0) return 'ぜろ';
  const th = Math.floor(n / 1000) % 10;
  const hu = Math.floor(n / 100) % 10;
  const te = Math.floor(n / 10) % 10;
  const on = n % 10;
  return `${thousands[th]}${hundreds[hu]}${tens[te]}${digits[on]}`;
}

function buildBattlePrompts(prefId, level) {
  const p = PREFECTURES.find(item => item.id === prefId);
  const bd = BATTLE_DATA[prefId];
  if (!p || !bd) return [];

  const officeKanji = bd.officeType === 'do' ? '道庁所在地' : (bd.officeType === 'to' ? '都庁所在地' : (bd.officeType === 'fu' ? '府庁所在地' : '県庁所在地'));
  const officeKana = bd.officeType === 'do' ? 'どうちょうしょざいち' : (bd.officeType === 'to' ? 'とちょうしょざいち' : (bd.officeType === 'fu' ? 'ふちょうしょざいち' : 'けんちょうしょざいち'));
  const capSuffixKanji = p.id === 'tokyo' ? '' : '市';
  const capSuffixKana = p.id === 'tokyo' ? '' : 'し';
  const capFullKanji = `${p.capital}${capSuffixKanji}`;
  const capFullKana = `${bd.capKana}${capSuffixKana}`;
  const regKanji = REGION_NAMES[p.region] || '日本';
  const regKana = REGION_KANA[p.region] || 'にほん';
  const popKana = numToKana(p.pop);

  const neighborPrefs = getBattleNeighbors(prefId)
    .map(nid => PREFECTURES.find(item => item.id === nid))
    .filter(Boolean)
    .slice(0, 4);

  const prompts = [];

  if (level === 1) {
    prompts.push({ display: p.name, kana: p.kana, tag: '📍 都道府県名' });
    prompts.push({ display: capFullKanji, kana: capFullKana, tag: `🏢 ${officeKanji}` });
    prompts.push({ display: bd.s1[0], kana: bd.s1[1], tag: '✨ 名物・特産' });
    prompts.push({ display: bd.s2[0], kana: bd.s2[1], tag: '✨ 名物・名所' });
    prompts.push({ display: bd.s3[0], kana: bd.s3[1], tag: '✨ 名物・名所' });
    prompts.push({ display: bd.boss, kana: bd.bossKana, tag: '🏯 ゆかりの人物' });
    prompts.push({ display: regKanji, kana: regKana, tag: '🗺️ 地方' });
    prompts.push({ display: p.capital, kana: bd.capKana, tag: `🏢 ${officeKanji}（市なし）` });
    prompts.push({ display: p.short, kana: p.id === 'hokkaido' ? 'ほっかいどう' : p.kana.replace(/(けん|ふ|と)$/, ''), tag: '🏷️ 略称' });
    prompts.push({ display: `${p.pop}万人`, kana: `${popKana}まんにん`, tag: '👥 人口（およそ）' });
    neighborPrefs.forEach(np => {
      prompts.push({ display: np.name, kana: np.kana, tag: '🧭 おとなりの県' });
    });
  } else if (level === 2) {
    prompts.push({ display: `${officeKanji}は${capFullKanji}だ`, kana: `${officeKana}は${capFullKana}だ` });
    prompts.push({ display: `${bd.s1[0]}が有名だ`, kana: `${bd.s1[1]}がゆうめいだ` });
    prompts.push({ display: `${bd.s2[0]}が人気だ`, kana: `${bd.s2[1]}がにんきだ` });
    prompts.push({ display: `${bd.s3[0]}を見に行こう`, kana: `${bd.s3[1]}をみにいこう` });
    prompts.push({ display: `ゆかりの人物は${bd.boss}だ`, kana: `ゆかりのじんぶつは${bd.bossKana}だ` });
    prompts.push({ display: `${regKanji}にあるよ`, kana: `${regKana}にあるよ` });
    prompts.push({ display: `${bd.s1[0]}と${bd.s2[0]}が名物だ`, kana: `${bd.s1[1]}と${bd.s2[1]}がめいぶつだ` });
    prompts.push({ display: `${capFullKanji}に行ってみたい`, kana: `${capFullKana}にいってみたい` });
    prompts.push({ display: `${bd.boss}とタイピング勝負だ`, kana: `${bd.bossKana}とたいぴんぐしょうぶだ` });
    prompts.push({ display: `人口は約${p.pop}万人だ`, kana: `じんこうはやく${popKana}まんにんだ` });
    prompts.push({ display: `${bd.s2[0]}と${bd.s3[0]}も知ってるよ`, kana: `${bd.s2[1]}と${bd.s3[1]}もしってるよ` });
    neighborPrefs.slice(0, 3).forEach(np => {
      prompts.push({ display: `おとなりの県は${np.name}だ`, kana: `おとなりのけんは${np.kana}だ` });
    });
  } else {
    prompts.push({ display: `${p.name}の${officeKanji}は${capFullKanji}だ`, kana: `${p.kana}の${officeKana}は${capFullKana}だ` });
    prompts.push({ display: `${p.name}は${bd.s1[0]}や${bd.s2[0]}が有名だ`, kana: `${p.kana}は${bd.s1[1]}や${bd.s2[1]}がゆうめいだ` });
    prompts.push({ display: `${p.name}の${bd.s3[0]}はたくさんの人が訪れる`, kana: `${p.kana}の${bd.s3[1]}はたくさんのひとがおとずれる` });
    prompts.push({ display: `${p.name}ゆかりの偉人は${bd.boss}として知られる`, kana: `${p.kana}ゆかりのいじんは${bd.bossKana}としてしられる` });
    prompts.push({ display: `${p.name}は${regKanji}にあり${capFullKanji}が中心だ`, kana: `${p.kana}は${regKana}にあり${capFullKana}がちゅうしんだ` });
    prompts.push({ display: `${p.name}に行ったら${bd.s1[0]}をぜひ味わいたい`, kana: `${p.kana}にいったら${bd.s1[1]}をぜひあじわいたい` });
    prompts.push({ display: `${p.name}の人口はおよそ${p.pop}万人ほどいるよ`, kana: `${p.kana}のじんこうはおよそ${popKana}まんにんほどいるよ` });
    prompts.push({ display: `${regKanji}の${p.name}で${bd.s2[0]}を調べてみよう`, kana: `${regKana}の${p.kana}で${bd.s2[1]}をしらべてみよう` });
    prompts.push({ display: `${p.name}の名物${bd.s1[0]}と${bd.s3[0]}を覚えたぞ`, kana: `${p.kana}のめいぶつ${bd.s1[1]}と${bd.s3[1]}をおぼえたぞ` });
    prompts.push({ display: `${p.name}の代表${bd.boss}にタイピングで勝利しよう`, kana: `${p.kana}のだいひょう${bd.bossKana}にたいぴんぐでしょうりしよう` });
    neighborPrefs.slice(0, 3).forEach(np => {
      prompts.push({ display: `${p.name}のおとなりには${np.name}があるよ`, kana: `${p.kana}のおとなりには${np.kana}があるよ` });
    });
  }

  for (let i = prompts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [prompts[i], prompts[j]] = [prompts[j], prompts[i]];
  }
  return prompts;
}

const ROMAJI_TABLE = {
  'あ':['a'],'い':['i'],'う':['u'],'え':['e'],'お':['o'],
  'か':['ka','ca'],'き':['ki'],'く':['ku','cu'],'け':['ke'],'こ':['ko','co'],
  'さ':['sa'],'し':['shi','si','ci'],'す':['su'],'せ':['se'],'そ':['so'],
  'た':['ta'],'ち':['chi','ti'],'つ':['tsu','tu'],'て':['te'],'と':['to'],
  'な':['na'],'に':['ni'],'ぬ':['nu'],'ね':['ne'],'の':['no'],
  'は':['ha'],'ひ':['hi'],'ふ':['fu','hu'],'へ':['he'],'ほ':['ho'],
  'ま':['ma'],'み':['mi'],'む':['mu'],'め':['me'],'も':['mo'],
  'や':['ya'],'ゆ':['yu'],'よ':['yo'],
  'ら':['ra'],'り':['ri'],'る':['ru'],'れ':['re'],'ろ':['ro'],
  'わ':['wa'],'を':['wo'],'ん':['nn','n'],
  'が':['ga'],'ぎ':['gi'],'ぐ':['gu'],'げ':['ge'],'ご':['go'],
  'ざ':['za'],'じ':['ji','zi'],'ず':['zu'],'ぜ':['ze'],'ぞ':['zo'],
  'だ':['da'],'ぢ':['di','ji'],'づ':['du','zu'],'で':['de'],'ど':['do'],
  'ば':['ba'],'び':['bi'],'ぶ':['bu'],'べ':['be'],'ぼ':['bo'],
  'ぱ':['pa'],'ぴ':['pi'],'ぷ':['pu'],'ぺ':['pe'],'ぽ':['po'],
  'きゃ':['kya'],'きゅ':['kyu'],'きょ':['kyo'],
  'しゃ':['sha','sya'],'しゅ':['shu','syu'],'しょ':['sho','syo'],'しぇ':['she','sye'],
  'ちゃ':['cha','tya','cya'],'ちゅ':['chu','tyu','cyu'],'ちょ':['cho','tyo','cyo'],'ちぇ':['che','tye'],
  'にゃ':['nya'],'にゅ':['nyu'],'にょ':['nyo'],
  'ひゃ':['hya'],'ひゅ':['hyu'],'ひょ':['hyo'],
  'みゃ':['mya'],'みゅ':['myu'],'みょ':['myo'],
  'りゃ':['rya'],'りゅ':['ryu'],'りょ':['ryo'],
  'ぎゃ':['gya'],'ぎゅ':['gyu'],'ぎょ':['gyo'],
  'じゃ':['ja','zya','jya'],'じゅ':['ju','zyu','jyu'],'じょ':['jo','zyo','jyo'],'じぇ':['je','zye'],
  'びゃ':['bya'],'びゅ':['byu'],'びょ':['byo'],
  'ぴゃ':['pya'],'ぴゅ':['pyu'],'ぴょ':['pyo'],
  'ふぁ':['fa'],'ふぃ':['fi'],'ふぇ':['fe'],'ふぉ':['fo'],
  'てぃ':['ti','thi'],'でぃ':['di','dhi'],
  'ぁ':['xa','la'],'ぃ':['xi','li'],'ぅ':['xu','lu'],'ぇ':['xe','le'],'ぉ':['xo','lo'],
  'ゃ':['xya','lya'],'ゅ':['xyu','lyu'],'ょ':['xyo','lyo'],
  'っ':['xtu','ltu','xtsu'],'ー':['-']
};

function tokenizeKana(kanaStr) {
  const tokens = [];
  let i = 0;
  while (i < kanaStr.length) {
    const ch = kanaStr[i];
    const next = kanaStr[i + 1] || '';

    if (ch === 'っ' && next) {
      const two = kanaStr.slice(i + 1, i + 3);
      const nextEntry = ROMAJI_TABLE[two] ? two : next;
      const nextOptions = ROMAJI_TABLE[nextEntry];
      if (nextOptions) {
        const opts = [];
        nextOptions.forEach(r => {
          if (/^[bcdfghjklmnpqrstvwxyz]/.test(r)) {
            opts.push(r[0] + r);
          }
        });
        opts.push('xtu' + nextOptions[0], 'ltu' + nextOptions[0]);
        tokens.push({ kana: 'っ' + nextEntry, options: opts });
        i += 1 + nextEntry.length;
        continue;
      }
    }

    const two = kanaStr.slice(i, i + 2);
    if (two.length === 2 && ROMAJI_TABLE[two]) {
      tokens.push({ kana: two, options: [...ROMAJI_TABLE[two]] });
      i += 2;
      continue;
    }

    if (ch === 'ん') {
      const needDouble = !next || /^[あいうえおやゆよなにぬねのん]/.test(next);
      tokens.push({ kana: 'ん', options: needDouble ? ['nn'] : ['n', 'nn'] });
      i += 1;
      continue;
    }

    if (ROMAJI_TABLE[ch]) {
      tokens.push({ kana: ch, options: [...ROMAJI_TABLE[ch]] });
    } else {
      tokens.push({ kana: ch, options: [ch] });
    }
    i += 1;
  }
  return tokens;
}

// =========================================================================
// 5. 必殺技エフェクト3パターン（HTML5 Canvas）＆バトル実行エンジン
// =========================================================================
const BattleFX = {
  canvas: null,
  ctx: null,
  particles: [],
  slashes: [],
  rings: [],
  rafId: null,
  ensureInit() {
    if (!this.canvas) {
      this.canvas = document.getElementById('battle-fx-canvas');
      if (this.canvas) this.ctx = this.canvas.getContext('2d');
    }
    if (this.canvas) {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      this.canvas.width = Math.max(300, Math.floor(rect.width));
      this.canvas.height = Math.max(200, Math.floor(rect.height));
    }
  },
  play(type) {
    this.ensureInit();
    if (!this.ctx) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const enemyX = w * 0.78, enemyY = h * 0.34;
    const playerX = w * 0.22, playerY = h * 0.72;

    if (type === 'damage') {
      this.slashes.push({ x1: enemyX - 95, y1: enemyY - 75, x2: enemyX + 95, y2: enemyY + 75, life: 1, color: '#fef08a' });
      this.slashes.push({ x1: enemyX + 85, y1: enemyY - 70, x2: enemyX - 85, y2: enemyY + 70, life: 1, color: '#fb7185' });
      for (let i = 0; i < 42; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.5 + Math.random() * 6.5;
        this.particles.push({
          x: enemyX, y: enemyY,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd - 1.5,
          r: 3 + Math.random() * 6,
          color: ['#fef08a', '#fb923c', '#f43f5e', '#ffffff'][i % 4],
          life: 1, decay: 0.024 + Math.random() * 0.02
        });
      }
    } else if (type === 'stun') {
      this.rings.push({ x: enemyX, y: enemyY, r: 16, maxR: 92, color: '#38bdf8', life: 1, hex: true });
      this.rings.push({ x: enemyX, y: enemyY, r: 8, maxR: 64, color: '#e0f2fe', life: 1, hex: true });
      this.slashes.push({ x1: enemyX, y1: 0, x2: enemyX - 18, y2: enemyY - 20, life: 1, color: '#67e8f9' });
      this.slashes.push({ x1: enemyX - 18, y1: enemyY - 20, x2: enemyX + 14, y2: enemyY + 28, life: 1, color: '#ffffff' });
      for (let i = 0; i < 34; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.5 + Math.random() * 4.2;
        this.particles.push({
          x: enemyX, y: enemyY,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          r: 2.5 + Math.random() * 4.5,
          color: ['#67e8f9', '#38bdf8', '#ffffff'][i % 3],
          life: 1, decay: 0.02 + Math.random() * 0.015
        });
      }
    } else if (type === 'barrier') {
      this.rings.push({ x: playerX, y: playerY, r: 18, maxR: 96, color: '#38bdf8', life: 1, hex: true });
      this.rings.push({ x: playerX, y: playerY, r: 10, maxR: 70, color: '#bae6fd', life: 1, hex: true });
      for (let i = 0; i < 32; i++) {
        const ang = (Math.PI * 2 / 32) * i;
        this.particles.push({
          x: playerX + Math.cos(ang) * 45, y: playerY + Math.sin(ang) * 45,
          vx: Math.cos(ang) * 1.8, vy: Math.sin(ang) * 1.8,
          r: 3 + Math.random() * 3.5,
          color: ['#38bdf8', '#7dd3fc', '#ffffff'][i % 3],
          life: 1, decay: 0.02 + Math.random() * 0.015
        });
      }
    } else if (type === 'counter') {
      this.rings.push({ x: playerX, y: playerY, r: 12, maxR: 92, color: '#fbbf24', life: 1, hex: false });
      this.slashes.push({ x1: playerX - 40, y1: playerY + 30, x2: enemyX, y2: enemyY, life: 1, color: '#fde047' });
      for (let i = 0; i < 36; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 2.0 + Math.random() * 5.0;
        this.particles.push({
          x: playerX, y: playerY,
          vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
          r: 2.5 + Math.random() * 4.5,
          color: ['#fde047', '#f59e0b', '#ffffff'][i % 3],
          life: 1, decay: 0.022 + Math.random() * 0.015
        });
      }
    } else if (type === 'debuff') {
      this.rings.push({ x: enemyX, y: enemyY, r: 95, maxR: 18, color: '#a855f7', life: 1, hex: true });
      this.rings.push({ x: enemyX, y: enemyY, r: 68, maxR: 12, color: '#e879f9', life: 1, hex: false });
      for (let i = 0; i < 36; i++) {
        this.particles.push({
          x: enemyX + (Math.random() - 0.5) * 95,
          y: enemyY - 45 + Math.random() * 25,
          vx: (Math.random() - 0.5) * 1.4,
          vy: 1.8 + Math.random() * 3.2,
          r: 2.5 + Math.random() * 4.5,
          color: ['#c084fc', '#a855f7', '#e879f9', '#ffffff'][i % 4],
          life: 1, decay: 0.018 + Math.random() * 0.015
        });
      }
    } else if (type === 'buff') {
      this.rings.push({ x: playerX, y: playerY, r: 12, maxR: 92, color: '#fb923c', life: 1, hex: false });
      this.rings.push({ x: playerX, y: playerY, r: 6, maxR: 64, color: '#fde047', life: 1, hex: false });
      for (let i = 0; i < 36; i++) {
        this.particles.push({
          x: playerX + (Math.random() - 0.5) * 90,
          y: playerY + 35 + Math.random() * 20,
          vx: (Math.random() - 0.5) * 1.6,
          vy: -(2.6 + Math.random() * 4.2),
          r: 3 + Math.random() * 4.5,
          color: ['#fb923c', '#f97316', '#fde047', '#ffffff'][i % 4],
          life: 1, decay: 0.02 + Math.random() * 0.015
        });
      }
    } else if (type === 'slow') {
      this.rings.push({ x: enemyX, y: enemyY, r: 16, maxR: 96, color: '#2dd4bf', life: 1, hex: false });
      this.rings.push({ x: enemyX, y: enemyY, r: 8, maxR: 66, color: '#99f6e4', life: 1, hex: true });
      for (let i = 0; i < 30; i++) {
        const ang = (Math.PI * 2 / 30) * i;
        this.particles.push({
          x: enemyX + Math.cos(ang) * 52, y: enemyY + Math.sin(ang) * 52,
          vx: -Math.cos(ang) * 0.9, vy: -Math.sin(ang) * 0.9,
          r: 2.5 + Math.random() * 3.5,
          color: ['#2dd4bf', '#5eead4', '#ffffff'][i % 3],
          life: 1, decay: 0.016 + Math.random() * 0.01
        });
      }
    } else {
      this.rings.push({ x: playerX, y: playerY, r: 14, maxR: 88, color: '#34d399', life: 1, hex: false });
      this.rings.push({ x: playerX, y: playerY, r: 6, maxR: 60, color: '#fde047', life: 1, hex: false });
      for (let i = 0; i < 36; i++) {
        this.particles.push({
          x: playerX + (Math.random() - 0.5) * 90,
          y: playerY + 35 + Math.random() * 20,
          vx: (Math.random() - 0.5) * 1.4,
          vy: -(2.2 + Math.random() * 3.8),
          r: 2.5 + Math.random() * 4.5,
          color: ['#34d399', '#6ee7b7', '#fde047', '#ffffff'][i % 4],
          life: 1, decay: 0.018 + Math.random() * 0.015
        });
      }
    }

    if (!this.rafId) this.loop();
  },
  loop() {
    const ctx = this.ctx;
    if (!ctx) return;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.slashes = this.slashes.filter(s => {
      s.life -= 0.06;
      if (s.life <= 0) return false;
      ctx.save();
      ctx.globalAlpha = s.life;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 6 * s.life;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
      ctx.restore();
      return true;
    });

    this.rings = this.rings.filter(rg => {
      rg.life -= 0.028;
      rg.r += (rg.maxR - rg.r) * 0.14;
      if (rg.life <= 0) return false;
      ctx.save();
      ctx.globalAlpha = rg.life;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 4;
      ctx.beginPath();
      if (rg.hex) {
        for (let k = 0; k < 6; k++) {
          const a = (Math.PI / 3) * k - Math.PI / 6;
          const px = rg.x + Math.cos(a) * rg.r;
          const py = rg.y + Math.sin(a) * rg.r;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      } else {
        ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      }
      ctx.stroke();
      ctx.restore();
      return true;
    });

    this.particles = this.particles.filter(pt => {
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.life -= pt.decay;
      if (pt.life <= 0) return false;
      ctx.save();
      ctx.globalAlpha = pt.life;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r * pt.life, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return true;
    });

    if (this.particles.length > 0 || this.slashes.length > 0 || this.rings.length > 0) {
      this.rafId = requestAnimationFrame(() => this.loop());
    } else {
      this.rafId = null;
    }
  }
};

function spawnDamagePopup(target, text, colorClass) {
  const layer = document.getElementById('battle-popup-layer');
  if (!layer) return;
  const el = document.createElement('div');
  el.className = `battle-dmg-popup text-2xl sm:text-3xl ${colorClass}`;
  el.textContent = text;
  el.style.left = target === 'enemy' ? '76%' : '25%';
  el.style.top = target === 'enemy' ? '26%' : '62%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), 950);
}

function triggerArenaAnim(elId, animClass) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.classList.remove(animClass);
  void el.offsetWidth;
  el.classList.add(animClass);
  setTimeout(() => el.classList.remove(animClass), 400);
}

function startBattleMatch() {
  if (document.activeElement && typeof document.activeElement.blur === 'function') {
    document.activeElement.blur();
  }
  const targetId = state.battle.selectedTargetId;
  if (!targetId) return;
  const p = PREFECTURES.find(item => item.id === targetId);
  const bd = BATTLE_DATA[targetId];
  if (!p || !bd) return;

  const bossStats = getBattleBossStats(targetId, state.battle.level);
  const army = getPlayerArmyStats();

  if (state.battle.loopId) clearInterval(state.battle.loopId);

  state.battle.inArena = true;
  state.battle.enemyMaxHp = bossStats.maxHp;
  state.battle.enemyHp = bossStats.maxHp;
  state.battle.enemyAtkDmg = bossStats.atkDmg;
  state.battle.playerMaxHp = army.maxHp;
  state.battle.playerHp = army.maxHp;
  state.battle.sp = 0;
  state.battle.enemyAtkGauge = 0;
  state.battle.stunMs = 0;
  state.battle.buffTurns = 0;
  state.battle.barrierCount = 0;
  state.battle.counterActive = false;
  state.battle.debuffMs = 0;
  state.battle.slowMs = 0;
  state.battle.combo = 0;
  state.battle.promptQueue = buildBattlePrompts(targetId, state.battle.level);

  document.getElementById('arena-pref-title').textContent = `${p.name} の戦い`;
  document.getElementById('arena-boss-name').textContent = bd.boss;
  document.getElementById('arena-boss-pop').textContent = `👥 人口 約${bossStats.pop}万人　${bossStats.stars}　🛡️警戒Lv.${bossStats.alertLevel}`;
  renderCharVisual(document.getElementById('arena-boss-icon'), targetId, bd.bossIcon, 'w-full h-full object-contain scale-110');

  const eqId = state.battle.equippedSkillId || state.battle.originPrefId || state.battle.conquered[0];
  const eqData = BATTLE_DATA[eqId] || bd;
  renderCharVisual(document.getElementById('arena-ally-icon'), eqId, eqData.bossIcon, 'w-full h-full object-contain scale-110');
  document.getElementById('arena-ally-tag').textContent = `相棒：${eqData.boss}`;
  document.getElementById('arena-skill-label').textContent = `💥 ${eqData.skillName}`;
  document.getElementById('arena-player-power').textContent = `👥 総兵力 ${army.totalPop.toLocaleString()}万人　⚔️ 攻撃 ${army.atkMult.toFixed(2)}倍`;
  document.getElementById('arena-log').textContent = `${bd.boss}があらわれた！タイピングで攻撃しよう！`;

  document.getElementById('arena-result-overlay').classList.add('hidden');
  document.getElementById('arena-special-overlay').classList.add('hidden');
  document.getElementById('battle-arena-modal').classList.remove('hidden');

  updateBattleLevelButtons();
  nextBattlePrompt();
  updateArenaHUD();
  playBattleBgm();

  state.battle.loopId = setInterval(() => {
    if (!state.battle.inArena) return;
    if (state.battle.debuffMs > 0) {
      state.battle.debuffMs = Math.max(0, state.battle.debuffMs - 100);
    }
    if (state.battle.slowMs > 0) {
      state.battle.slowMs = Math.max(0, state.battle.slowMs - 100);
    }
    if (state.battle.stunMs > 0) {
      state.battle.stunMs = Math.max(0, state.battle.stunMs - 100);
      updateArenaHUD();
      return;
    }
    const baseSpeed = state.battle.level === 1 ? 1.15 : (state.battle.level === 2 ? 0.95 : 0.8);
    const slowMult = state.battle.slowMs > 0 ? 0.5 : 1.0;
    const speed = baseSpeed * getBattleDifficultyConfig().speedMult * slowMult;
    state.battle.enemyAtkGauge += speed;
    if (state.battle.enemyAtkGauge >= 100) {
      state.battle.enemyAtkGauge = 0;
      const rawDmg = state.battle.enemyAtkDmg;
      const dmg = state.battle.debuffMs > 0 ? Math.max(5, Math.round(rawDmg * 0.5)) : rawDmg;

      if (state.battle.counterActive) {
        state.battle.counterActive = false;
        const curArmy = getPlayerArmyStats();
        const counterDmg = Math.min(Math.round(85 * curArmy.atkMult), Math.max(Math.round(50 * curArmy.atkMult), Math.round(rawDmg * 1.0)));
        state.battle.enemyHp = Math.max(0, state.battle.enemyHp - counterDmg);
        playSound('fanfare');
        BattleFX.play('counter');
        triggerArenaAnim('arena-player-sprite', 'animate-lunge-player');
        triggerArenaAnim('arena-enemy-sprite', 'animate-battle-hit');
        spawnDamagePopup('enemy', `反撃 -${counterDmg}!`, 'text-amber-300');
        document.getElementById('arena-log').textContent = `⚡ カウンター炸裂！${bd.boss}の攻撃を跳ね返し ${counterDmg} ダメージ！`;
        updateArenaHUD();
        if (state.battle.enemyHp <= 0) {
          finishBattleMatch(true);
          return;
        }
      } else if (state.battle.barrierCount > 0) {
        state.battle.barrierCount--;
        playSound('correct');
        BattleFX.play('barrier');
        triggerArenaAnim('arena-enemy-sprite', 'animate-lunge-enemy');
        spawnDamagePopup('player', '🛡️ GUARD!', 'text-sky-300');
        document.getElementById('arena-log').textContent = `🛡️ 鉄壁バリアで ${bd.boss} の攻撃を完全に防いだ！（残り${state.battle.barrierCount}回）`;
      } else {
        state.battle.playerHp = Math.max(0, state.battle.playerHp - dmg);
        state.battle.combo = 0;
        playSound('wrong');
        triggerArenaAnim('arena-enemy-sprite', 'animate-lunge-enemy');
        triggerArenaAnim('battle-arena-card', 'animate-arena-shake');
        spawnDamagePopup('player', `-${dmg}`, 'text-rose-400');
        document.getElementById('arena-log').textContent = state.battle.debuffMs > 0
          ? `🌪️ 弱体化で半減！${bd.boss}の攻撃で ${dmg} のダメージ！`
          : `💥 ${bd.boss}の攻撃！${dmg}のダメージを受けた！`;
        if (state.battle.playerHp <= 0) {
          finishBattleMatch(false);
          return;
        }
      }
    }
    updateArenaHUD();
  }, 100);
}

function nextBattlePrompt() {
  if (state.battle.promptQueue.length === 0) {
    state.battle.promptQueue = buildBattlePrompts(state.battle.selectedTargetId, state.battle.level);
  }
  const next = state.battle.promptQueue.shift();
  state.battle.currentPrompt = next;
  state.battle.tokens = tokenizeKana(next.kana);
  state.battle.tokenIdx = 0;
  state.battle.typedConfirmed = '';
  state.battle.typedBuf = '';
  state.battle.allowExtraN = false;
  renderBattleTypingUI();
}

function renderBattleTypingUI() {
  const pr = state.battle.currentPrompt;
  if (!pr) return;
  const tagEl = document.getElementById('arena-word-tag');
  if (tagEl) {
    if (pr.tag) {
      tagEl.textContent = pr.tag;
      tagEl.classList.remove('hidden');
    } else {
      tagEl.classList.add('hidden');
    }
  }
  document.getElementById('arena-word-display').textContent = pr.display;
  document.getElementById('arena-kana-display').textContent = pr.kana;

  const curTok = state.battle.tokens[state.battle.tokenIdx];
  let matchedOpt = curTok ? (curTok.options.find(o => o.startsWith(state.battle.typedBuf)) || curTok.options[0]) : '';
  const remainingCur = curTok ? matchedOpt.slice(state.battle.typedBuf.length) : '';
  const remainingRest = state.battle.tokens.slice(state.battle.tokenIdx + 1).map(t => t.options[0]).join('');

  const typedAll = state.battle.typedConfirmed + state.battle.typedBuf;
  const nextChar = (remainingCur + remainingRest)[0] || '';
  const restAfterNext = (remainingCur + remainingRest).slice(1);

  document.getElementById('arena-romaji-display').innerHTML =
    `<span class="text-emerald-400">${typedAll}</span>` +
    (nextChar ? `<span class="text-amber-300 underline decoration-2">${nextChar}</span>` : '') +
    `<span class="text-slate-400">${restAfterNext}</span>`;
}

function handleBattleKeyInput(ch) {
  if (!state.battle.inArena) return;
  const key = ch.toLowerCase();
  if (!/^[a-z0-9\-]$/.test(key)) return;

  const curTok = state.battle.tokens[state.battle.tokenIdx];
  if (!curTok) return;

  if (state.battle.allowExtraN && state.battle.typedBuf === '' && key === 'n') {
    const startsCur = curTok.options.some(o => o.startsWith('n'));
    if (!startsCur) {
      state.battle.allowExtraN = false;
      state.battle.typedConfirmed += 'n';
      playSound('type');
      renderBattleTypingUI();
      return;
    }
  }
  state.battle.allowExtraN = false;

  const candidate = state.battle.typedBuf + key;
  const exact = curTok.options.find(o => o === candidate);
  const prefix = curTok.options.find(o => o.startsWith(candidate));

  if (exact) {
    playSound('type');
    state.battle.typedConfirmed += exact;
    state.battle.typedBuf = '';
    state.battle.allowExtraN = (curTok.kana === 'ん' && exact === 'n');
    state.battle.tokenIdx++;

    if (state.battle.tokenIdx >= state.battle.tokens.length) {
      state.battle.combo++;
      const army = getPlayerArmyStats();
      const lvBase = state.battle.level === 1 ? 36 : (state.battle.level === 2 ? 58 : 82);
      const comboBonus = 1 + Math.min(state.battle.combo, 10) * 0.05;
      const buffMult = state.battle.buffTurns > 0 ? 1.5 : 1.0;
      const dmg = Math.round(lvBase * army.atkMult * comboBonus * buffMult);

      if (state.battle.buffTurns > 0) state.battle.buffTurns--;

      state.battle.enemyHp = Math.max(0, state.battle.enemyHp - dmg);
      // 5問クリアでちょうど100%になるように1問あたり+20%
      state.battle.sp = Math.min(100, state.battle.sp + 20);

      playSound('correct');
      triggerArenaAnim('arena-player-sprite', 'animate-lunge-player');
      triggerArenaAnim('arena-enemy-sprite', 'animate-battle-hit');
      spawnDamagePopup('enemy', `-${dmg}!`, 'text-amber-300');
      document.getElementById('arena-log').textContent = `⚔️ ナイスタイピング！敵に ${dmg} ダメージ！`;

      updateArenaHUD();
      if (state.battle.enemyHp <= 0) {
        finishBattleMatch(true);
        return;
      }
      nextBattlePrompt();
    } else {
      renderBattleTypingUI();
    }
  } else if (prefix) {
    playSound('type');
    state.battle.typedBuf = candidate;
    renderBattleTypingUI();
  } else {
    playSound('wrong');
    state.battle.combo = 0;
    triggerArenaAnim('arena-typing-area', 'animate-wrong');
    updateArenaHUD();
  }
}

function triggerSpecialSkill() {
  if (!state.battle.inArena || state.battle.sp < 100) return;

  const eqId = state.battle.equippedSkillId || state.battle.originPrefId || state.battle.conquered[0];
  const eqData = BATTLE_DATA[eqId];
  if (!eqData) return;

  state.battle.sp = 0;
  const army = getPlayerArmyStats();

  const ov = document.getElementById('arena-special-overlay');
  renderCharVisual(document.getElementById('arena-special-icon'), eqId, eqData.bossIcon, 'h-24 w-24 object-contain');
  document.getElementById('arena-special-title').textContent = `${eqData.skillName}！`;

  let effText = '';
  if (eqData.skillType === 'damage') {
    const spDmg = Math.round(70 * army.atkMult);
    state.battle.enemyHp = Math.max(0, state.battle.enemyHp - spDmg);
    effText = `⚔️ 敵に ${spDmg} の大ダメージ！`;
    triggerArenaAnim('battle-arena-card', 'animate-arena-shake');
    spawnDamagePopup('enemy', `-${spDmg}!!`, 'text-rose-400');
  } else if (eqData.skillType === 'stun') {
    state.battle.enemyAtkGauge = 0;
    state.battle.stunMs = 7000;
    effText = '⏳ 敵の攻撃ゲージを0にして7秒間封印！';
    spawnDamagePopup('enemy', '封印!!', 'text-cyan-300');
  } else if (eqData.skillType === 'buff') {
    state.battle.buffTurns = 3;
    effText = '🔥 パワーアップ！次の3問は攻撃力1.5倍！';
    spawnDamagePopup('player', '🔥 攻撃1.5倍!', 'text-orange-300');
  } else if (eqData.skillType === 'barrier') {
    state.battle.barrierCount = Math.min(2, state.battle.barrierCount + 1);
    effText = `🛡️ 鉄壁バリア展開！敵の攻撃を防ぐ（現在 ${state.battle.barrierCount} 回分／最大2回）`;
    spawnDamagePopup('player', `🛡️ バリア×${state.battle.barrierCount}`, 'text-sky-300');
  } else if (eqData.skillType === 'counter') {
    state.battle.counterActive = true;
    effText = '⚡ カウンター待機！次の敵の攻撃を無効化して倍返し！';
    spawnDamagePopup('player', '⚡ 反撃待機!', 'text-amber-300');
  } else if (eqData.skillType === 'debuff') {
    state.battle.debuffMs = 15000;
    effText = '🌪️ 15秒間、敵の攻撃力を半分にした！';
    spawnDamagePopup('enemy', '🌪️ 攻撃半減!', 'text-purple-300');
  } else if (eqData.skillType === 'slow') {
    state.battle.slowMs = 15000;
    effText = '⏱️ 15秒間、敵の攻撃スピードを半分にした！';
    spawnDamagePopup('enemy', '⏱️ スロー!', 'text-teal-300');
  } else {
    const healAmt = Math.round(state.battle.playerMaxHp * 0.45);
    state.battle.playerHp = Math.min(state.battle.playerMaxHp, state.battle.playerHp + healAmt);
    effText = `💚 体力が ${healAmt} 回復した！`;
    spawnDamagePopup('player', `+${healAmt}`, 'text-emerald-300');
  }

  document.getElementById('arena-special-effect').textContent = effText;
  document.getElementById('arena-log').textContent = `💥 必殺技「${eqData.skillName}」発動！ ${effText}`;

  playSound(eqData.skillType === 'heal' || eqData.skillType === 'barrier' ? 'heal' : 'skill');
  BattleFX.play(eqData.skillType);

  ov.classList.remove('hidden');
  ov.classList.add('animate-special-cutin');
  setTimeout(() => {
    ov.classList.add('hidden');
    ov.classList.remove('animate-special-cutin');
  }, 1250);

  updateArenaHUD();
  if (state.battle.enemyHp <= 0) {
    setTimeout(() => finishBattleMatch(true), 600);
  }
}

function updateArenaHUD() {
  const ePct = Math.max(0, Math.round((state.battle.enemyHp / state.battle.enemyMaxHp) * 100));
  const pPct = Math.max(0, Math.round((state.battle.playerHp / state.battle.playerMaxHp) * 100));
  const spPct = Math.min(100, Math.round(state.battle.sp));

  document.getElementById('arena-enemy-hp-text').textContent = `${state.battle.enemyHp} / ${state.battle.enemyMaxHp}`;
  document.getElementById('arena-enemy-hp-bar').style.width = `${ePct}%`;
  document.getElementById('arena-enemy-atk-bar').style.width = `${Math.min(100, Math.round(state.battle.enemyAtkGauge))}%`;

  const stunBadge = document.getElementById('arena-stun-badge');
  const atkLabel = document.getElementById('arena-enemy-atk-label');
  if (state.battle.stunMs > 0) {
    stunBadge.classList.remove('hidden');
    atkLabel.textContent = `封印中 (${(state.battle.stunMs / 1000).toFixed(1)}秒)`;
  } else {
    stunBadge.classList.add('hidden');
    atkLabel.textContent = state.battle.enemyAtkGauge > 75 ? '攻撃直前!!' : 'チャージ中...';
  }

  document.getElementById('arena-player-hp-text').textContent = `${state.battle.playerHp} / ${state.battle.playerMaxHp}`;
  document.getElementById('arena-player-hp-bar').style.width = `${pPct}%`;
  document.getElementById('arena-combo-badge').textContent = `${state.battle.combo} COMBO`;
  const buffBadge = document.getElementById('arena-buff-badge');
  if (buffBadge) {
    buffBadge.classList.toggle('hidden', state.battle.buffTurns <= 0);
    if (state.battle.buffTurns > 0) buffBadge.textContent = `🔥 1.5倍(残${state.battle.buffTurns})`;
  }
  const barrierBadge = document.getElementById('arena-barrier-badge');
  if (barrierBadge) {
    barrierBadge.classList.toggle('hidden', state.battle.barrierCount <= 0);
    if (state.battle.barrierCount > 0) barrierBadge.textContent = `🛡️ バリア×${state.battle.barrierCount}`;
  }
  const counterBadge = document.getElementById('arena-counter-badge');
  if (counterBadge) {
    counterBadge.classList.toggle('hidden', !state.battle.counterActive);
  }
  const debuffBadge = document.getElementById('arena-debuff-badge');
  if (debuffBadge) {
    debuffBadge.classList.toggle('hidden', state.battle.debuffMs <= 0);
    if (state.battle.debuffMs > 0) debuffBadge.textContent = `🌪️ 弱体 ${(state.battle.debuffMs / 1000).toFixed(0)}秒`;
  }
  const slowBadge = document.getElementById('arena-slow-badge');
  if (slowBadge) {
    slowBadge.classList.toggle('hidden', state.battle.slowMs <= 0);
    if (state.battle.slowMs > 0) slowBadge.textContent = `⏱️ スロー ${(state.battle.slowMs / 1000).toFixed(0)}秒`;
  }

  document.getElementById('arena-sp-text').textContent = `${spPct}%`;
  document.getElementById('arena-sp-bar').style.width = `${spPct}%`;

  const spBtn = document.getElementById('btn-trigger-skill');
  const spBanner = document.getElementById('arena-sp-ready-banner');
  const spBannerText = document.getElementById('arena-sp-ready-text');
  const typingArea = document.getElementById('arena-typing-area');
  const eqId = state.battle.equippedSkillId || state.battle.originPrefId || state.battle.conquered[0];
  const eqData = BATTLE_DATA[eqId];

  if (spPct >= 100) {
    spBtn.disabled = false;
    spBtn.className = 'px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[11px] font-extrabold shadow-lg animate-pulse cursor-pointer whitespace-nowrap';
    if (spBanner) {
      spBanner.classList.remove('hidden');
      if (spBannerText && eqData) {
        spBannerText.textContent = `必殺技「${eqData.skillName}」OK！［Spaceキー］で発動！`;
      }
    }
    if (typingArea) typingArea.classList.add('ring-4', 'ring-amber-400');
  } else {
    spBtn.disabled = true;
    spBtn.className = 'px-2.5 py-1.5 rounded-xl bg-slate-800 text-slate-500 text-[11px] font-extrabold transition whitespace-nowrap';
    if (spBanner) spBanner.classList.add('hidden');
    if (typingArea) typingArea.classList.remove('ring-4', 'ring-amber-400');
  }
}

function finishBattleMatch(won) {
  state.battle.inArena = false;
  if (state.battle.loopId) {
    clearInterval(state.battle.loopId);
    state.battle.loopId = null;
  }
  stopBattleBgm();

  const targetId = state.battle.selectedTargetId;
  const p = PREFECTURES.find(item => item.id === targetId);
  const bd = BATTLE_DATA[targetId];

  const resOverlay = document.getElementById('arena-result-overlay');
  const resChar = document.getElementById('arena-res-char');
  const growthBox = document.getElementById('arena-res-growth');
  const rewardBox = document.getElementById('arena-res-reward');
  const retryBtn = document.getElementById('btn-arena-retry');

  let justUnified = false;
  if (won) {
    playSound('fanfare');
    const isNew = !state.battle.conquered.includes(targetId);
    const beforeArmy = getPlayerArmyStats();
    justUnified = isNew && state.battle.conquered.length === 46;
    if (isNew) {
      state.battle.conquered.push(targetId);
      saveData();
    }
    const afterArmy = getPlayerArmyStats();

    if (resChar) {
      resChar.classList.remove('hidden');
      renderCharVisual(resChar, targetId, bd.bossIcon, 'w-full h-full object-contain scale-110');
    }
    document.getElementById('arena-res-emoji').textContent = state.battle.conquered.length >= 47 ? '👑' : '🏆';
    document.getElementById('arena-res-title').textContent = state.battle.conquered.length >= 47
      ? '日本全国 完全統一！！'
      : `${p.name} を制圧した！`;
    document.getElementById('arena-res-desc').textContent = `${bd.boss}とのタイピング合戦に勝利！${p.name}があなたの領土になったよ！`;

    if (isNew) {
      growthBox.classList.remove('hidden');
      document.getElementById('arena-res-growth-pop').textContent = `👥 総兵力 +${p.pop}万人！（合計 ${afterArmy.totalPop.toLocaleString()}万人）`;
      document.getElementById('arena-res-growth-stats').textContent = `⚔️ 攻撃 ${beforeArmy.atkMult.toFixed(2)}倍 → ${afterArmy.atkMult.toFixed(2)}倍　／　❤️ HP ${beforeArmy.maxHp} → ${afterArmy.maxHp}`;

      rewardBox.classList.remove('hidden');
      document.getElementById('arena-res-skill-name').textContent = `${bd.bossIcon} ${bd.skillName}（${SKILL_TYPE_INFO[bd.skillType].label}）`;
      document.getElementById('arena-res-skill-desc').textContent = SKILL_TYPE_INFO[bd.skillType].desc;
    } else {
      growthBox.classList.add('hidden');
      rewardBox.classList.add('hidden');
    }
    retryBtn.classList.add('hidden');
    updateTitleScreenStats();
  } else {
    playSound('wrong');
    if (resChar) resChar.classList.add('hidden');
    document.getElementById('arena-res-emoji').textContent = '💦';
    document.getElementById('arena-res-title').textContent = 'ざんねん… 撤退！';
    document.getElementById('arena-res-desc').textContent = `${bd.boss}は強かった…！周りの県を制圧して総兵力（攻撃力＆HP）を上げてから再挑戦しよう！`;
    growthBox.classList.add('hidden');
    rewardBox.classList.add('hidden');
    retryBtn.classList.remove('hidden');
  }

  resOverlay.classList.remove('hidden');
  if (won && typeof justUnified !== 'undefined' && justUnified) {
    setTimeout(() => {
      document.getElementById('battle-arena-modal').classList.add('hidden');
      initBattlePanelUI();
      renderMap();
      openTenkaCelebrationModal();
    }, 900);
  }
}

function retreatBattle() {
  state.battle.inArena = false;
  if (state.battle.loopId) {
    clearInterval(state.battle.loopId);
    state.battle.loopId = null;
  }
  stopBattleBgm();
  document.getElementById('battle-arena-modal').classList.add('hidden');
  showToast('🏃 バトルから撤退しました');
}

function closeBattleArena(refreshMap = true) {
  state.battle.inArena = false;
  if (state.battle.loopId) {
    clearInterval(state.battle.loopId);
    state.battle.loopId = null;
  }
  stopBattleBgm();
  document.getElementById('battle-arena-modal').classList.add('hidden');
  if (refreshMap) {
    state.battle.selectedTargetId = null;
    initBattlePanelUI();
    renderMap();
  }
}

// キーボード＆モバイル入力リスナー
document.addEventListener('keydown', (e) => {
  const arenaModal = document.getElementById('battle-arena-modal');
  const resOverlay = document.getElementById('arena-result-overlay');
  const isResultVisible = arenaModal && !arenaModal.classList.contains('hidden') &&
                          resOverlay && !resOverlay.classList.contains('hidden');

  // 勝敗結果画面が表示されているときにSpaceを押したら「次に進む（地図にもどる）」と同じ動きにする
  if (isResultVisible) {
    if (e.code === 'Space' || e.key === ' ') {
      e.preventDefault();
      closeBattleArena(true);
    }
    return;
  }

  if (!state.battle.inArena) return;
  if (e.code === 'Space' || e.key === ' ') {
    e.preventDefault();
    if (state.battle.sp >= 100) triggerSpecialSkill();
    return;
  }
  if (e.key === 'Escape') {
    retreatBattle();
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key.length === 1) {
    e.preventDefault();
    handleBattleKeyInput(e.key);
  }
});

const mobileInputEl = document.getElementById('arena-mobile-input');
if (mobileInputEl) {
  mobileInputEl.addEventListener('input', (e) => {
    const val = e.target.value;
    if (val) {
      for (const ch of val) {
        if (ch === ' ' && state.battle.sp >= 100) {
          triggerSpecialSkill();
        } else {
          handleBattleKeyInput(ch);
        }
      }
      e.target.value = '';
    }
  });
}


// =========================================================================
// 6. 天下統一 盛大お祝いモーダル＆花吹雪（桜・金紙吹雪）アニメーション
// =========================================================================
const TenkaConfetti = {
  canvas: null,
  ctx: null,
  pieces: [],
  rafId: null,
  active: false,
  start() {
    this.canvas = document.getElementById('tenka-confetti-canvas');
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext('2d');
    this.resize();
    this.active = true;
    this.pieces = [];
    const colors = ['#fde047', '#fbbf24', '#f472b6', '#fbcfe8', '#38bdf8', '#34d399', '#ffffff'];
    for (let i = 0; i < 120; i++) {
      this.pieces.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height - this.canvas.height,
        w: 7 + Math.random() * 8,
        h: 5 + Math.random() * 6,
        vx: (Math.random() - 0.5) * 2.2,
        vy: 1.8 + Math.random() * 3.0,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.14,
        color: colors[i % colors.length],
        isPetal: i % 3 === 0
      });
    }
    if (!this.rafId) this.loop();
  },
  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },
  stop() {
    this.active = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.ctx && this.canvas) {
      this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
  },
  loop() {
    if (!this.active || !this.ctx || !this.canvas) {
      this.rafId = null;
      return;
    }
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);

    this.pieces.forEach(p => {
      p.x += p.vx + Math.sin(p.y * 0.02) * 0.8;
      p.y += p.vy;
      p.rot += p.vrot;
      if (p.y > h + 20) {
        p.y = -20;
        p.x = Math.random() * w;
      }
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      if (p.isPetal) {
        ctx.beginPath();
        ctx.ellipse(0, 0, p.w * 0.65, p.h * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      ctx.restore();
    });

    this.rafId = requestAnimationFrame(() => this.loop());
  }
};

function openTenkaCelebrationModal() {
  const modal = document.getElementById('tenka-celebration-modal');
  if (!modal) return;

  const originId = state.battle.originPrefId || state.battle.conquered[0] || 'tokyo';
  const eqId = state.battle.equippedSkillId || originId;
  const charIds = originId === eqId ? [originId] : [originId, eqId];

  const stage = document.getElementById('tenka-chars-stage');
  if (stage) {
    stage.innerHTML = '';
    charIds.forEach((cid, idx) => {
      const p = PREFECTURES.find(item => item.id === cid);
      const bd = BATTLE_DATA[cid];
      if (!p || !bd) return;
      const roleLabel = charIds.length === 1
        ? '🏠 本拠地 ＆ ⚡ 相棒'
        : (idx === 0 ? '🏠 本拠地の代表' : '⚡ そうび中の相棒');

      const card = document.createElement('div');
      card.className = 'flex flex-col items-center gap-1';
      card.innerHTML = `
        <div class="tenka-char-img w-40 h-40 sm:w-48 sm:h-48 flex items-center justify-center text-8xl drop-shadow-[0_14px_22px_rgba(0,0,0,0.9)] animate-char-idle"></div>
        <span class="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/70 text-amber-200 text-[10px] font-extrabold">${roleLabel}</span>
        <div class="text-sm sm:text-base font-extrabold text-white">${p.name}・${bd.boss}</div>
      `;
      renderCharVisual(card.querySelector('.tenka-char-img'), cid, bd.bossIcon, 'w-full h-full object-contain scale-110');
      stage.appendChild(card);
    });
  }

  const army = getPlayerArmyStats();
  const diffCfg = getBattleDifficultyConfig();
  const popEl = document.getElementById('tenka-total-pop');
  if (popEl) popEl.textContent = `${army.totalPop.toLocaleString()}万人`;
  const modeEl = document.getElementById('tenka-clear-mode');
  if (modeEl) modeEl.textContent = `${diffCfg.label} / Lv.${state.battle.level}`;

  playSound('fanfare');
  modal.classList.remove('hidden');
  TenkaConfetti.start();
}

function closeTenkaCelebrationModal() {
  playSound('click');
  TenkaConfetti.stop();
  const modal = document.getElementById('tenka-celebration-modal');
  if (modal) modal.classList.add('hidden');
}
