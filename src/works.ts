/**
 * 蔵に並べる作品の一覧。新しい作品は、ここに 1 件足して `npm run shots -- <repo>` で画面を撮るだけ。
 */
export type ShelfId = 'kotoba' | 'kagaku' | 'juken' | 'asobi';

export interface Work {
  /** リポジトリ名。https://s70rm3892.github.io/<repo>/ に飛ぶ */
  repo: string;
  /** GitHub Pages の外で動いている作品だけ、その URL */
  url?: string;
  name: string;
  /** 読みや添え書き（あれば） */
  sub?: string;
  /** ひとこと。何をするものかを 1 文で */
  line: string;
  shelf: ShelfId;
  /** 画面の絵を出さず、文字だけで載せる */
  plain?: boolean;
  /** 一覧に出さない */
  hidden?: boolean;
}

export const SHELVES: { id: ShelfId; name: string }[] = [
  { id: 'kotoba', name: '言葉' },
  { id: 'kagaku', name: '化学' },
  { id: 'juken', name: '受験' },
  { id: 'asobi', name: '遊び' },
];

export const BASE = 'https://s70rm3892.github.io/';

export const WORKS: Work[] = [
  { repo: 'Sumitori', name: '墨しりとり', line: '英単語のしりとり。重ねた文字が多いほど、墨が大きく広がる。', shelf: 'kotoba' },
  { repo: 'Kioxia', name: '単語道場', line: '多義語を意味ごとに覚え、忘れる前に復習する英単語帳。', shelf: 'kotoba' },
  { repo: 'Majicpie', name: '受験麻雀', sub: 'Majicpie', line: '英単語や化学の知識で牌をそろえる麻雀。友達とも打てる。', shelf: 'kotoba' },
  { repo: 'Moji-xotol', name: 'Moji-Xolotl', line: '来る文字を壁に刻み、お題の英単語を組み上げる。', shelf: 'kotoba' },
  { repo: 'Dopa-tanf', name: '超ドーパミン英単語帳', line: '予想を裏切って正解するほど点が出る、英単語の実験ノート。', shelf: 'kotoba' },
  { repo: 'kakomonbunseki-sakumon', name: '京大英語 単語帳', line: '京大の過去問から選んだ語を、既出と予想に分けて覚える。', shelf: 'kotoba' },

  { repo: 'Chemyth', name: 'Chemyth', line: '工場を組んで物質を作り、受験化学を覚えるパズル。', shelf: 'kagaku' },
  { repo: 'Slay-the-chemyth', name: 'Slay the Chemyth', line: '試薬と反応のカードで戦う、化学のデッキ構築ゲーム。', shelf: 'kagaku' },
  { repo: 'Auto-chemyth', name: 'Auto-Chemyth', line: '元素と化合物を並べて戦わせる、化学のオートバトラー。', shelf: 'kagaku' },
  { repo: 'KAgaku-kitchen', name: 'ケミカル・キッチン', line: '注文された物質を作って届ける。友達と協力も対戦もできる。', shelf: 'kagaku' },
  { repo: 'GODDY', name: 'GODDY 化学ラボ', line: '構造決定の早押しやカードバトルで、友達と化学対戦。', shelf: 'kagaku' },
  { repo: 'jouzoukettei', name: '有機構造決定', line: '手がかりから候補を絞り、構造式を 1 つに決める。', shelf: 'kagaku' },

  { repo: 'Geogra', name: '共テ地理 演習', line: '共通テスト形式の通し演習と、グラフの読み取り。', shelf: 'juken' },
  { repo: 'random-kakomon', name: '過去問ルーレット', line: '大学、年度、科目を回して決め、そのまま計測と採点まで。', shelf: 'juken' },
  { repo: 'opHen-kyoto-u', name: '京大理系 合格可能性シミュレータ', line: '京大オープンの素点から、学科ごとの判定を出す。', shelf: 'juken' },
  { repo: 'ketcha', name: '全統記述 偏差値⇄得点', line: '偏差値と得点を、どちらからでも換算する。', shelf: 'juken' },
  { repo: 'Note', name: 'Sumi Note', sub: '墨ノート', line: '暗記テープと復習がついた、ペンのための手書きノート。', shelf: 'juken' },
  { repo: 'Watchper-study', url: 'https://watchper-study-lohq.onrender.com/', name: 'Watchper', line: '友達と通話しながら、過去問の計測もボードの書き込みも一緒にする自習室。', shelf: 'juken' },
  { repo: 'Kenkyu', name: '石段', line: '初学から京大の二次まで、5 教科を単元ごとに一段ずつ進む問題集。', shelf: 'juken' },

  { repo: '-kikori', name: 'ドパドパ木こり', line: '斧を振って木を斬り続ける、止まらない木こりゲーム。', shelf: 'asobi' },
  { repo: 'veranda-hayaoshi', name: 'サビ早押しクイズ', sub: 'ベランダ教', line: 'サビを聴いて、曲名かサムネを早押しで当てる。', shelf: 'asobi' },
  { repo: 'conapare-y', name: '有線イヤホン比較', line: '用途と予算から、5,000円までの中華有線イヤホンを 1 本に絞る。', shelf: 'asobi' },
  { repo: 'basebalggggh', name: 'ソフトボール道場', line: 'ルールから状況判断まで、ソフトボールの終わらないクイズ。', shelf: 'asobi' },
  { repo: 'yokai-taisen', name: '妖怪大戦', line: '6 体ずつで戦うリアルタイム対戦。', shelf: 'asobi', plain: true },
];

export const urlOf = (w: Work) => w.url ?? `${BASE}${w.repo}/`;
/** ファイル名に使う名前（先頭のハイフンを避ける） */
export const slug = (repo: string) => repo.replace(/^-+/, '').toLowerCase();
