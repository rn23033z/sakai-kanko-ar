/**
 * js/collection-data.js
 * スタンプ帳（6枠）とキャラクター図鑑のデータ設定
 */

// 1. スタンプ帳データ（全6枠）
// ※ spotName を書き換えるだけで場所名を簡単に変更できます
// ※ image にはご用意いただいた画像ファイル名を指定しています
const STAMP_BOOK_DATA = [
  {
    id: 'stamp01',
    spotName: 'つぼ市製茶本舗',
    image: 'images/stamps/stamp-01.png'
  },
  {
    id: 'stamp02',
    spotName: '旧堺燈台',
    image: 'images/stamps/stamp-02.png'
  },
  {
    id: 'stamp03',
    spotName: 'さかい利晶の杜',
    image: 'images/stamps/stamp-03.png'
  },
  {
    id: 'stamp04',
    spotName: 'ノアドルフィンドーム',
    image: 'images/stamps/stamp-04.png'
  },
  {
    id: 'stamp05',
    spotName: '', // 未設定・今後の追加用枠（空文字にすると名前欄が空白になります）
    image: 'images/stamps/stamp-05.png'
  },
  {
    id: 'stamp06',
    spotName: '', // 未設定・今後の追加用枠
    image: 'images/stamps/stamp-06.png'
  }
];

// 2. キャラクター図鑑データ
// ※ 配列にオブジェクトを追加すると縦スクロールの一覧に自動で増えます
const CHARACTER_GUIDE_DATA = [
  {
    id: 'chara01',
    name: '灯台くん',
    location: '旧堺燈台',
    description: '灯台くんは堺の港を見守る妖精だよ！<br>昔から堺の港を見守っていて、歴史を見守ってきたんだよ！',
    image: 'images/characters/Chara-01.png'
  },
  {
    id: 'chara02',
    name: '茶の魔人',
    location: 'さかい利晶の杜',
    description: '茶の湯の心を伝えるお茶の精霊。美味しい抹茶の点て方を教えてくれるよ！',
    image: 'images/characters/Chara-02.png'
  },
  {
    id: 'chara03',
    name: '鉄砲職人',
    location: '堺鉄砲館',
    description: '戦国時代から続く堺の伝統技術を受け継ぐ職人キャラクター。',
    image: 'images/characters/Chara-03.png'
  }
];