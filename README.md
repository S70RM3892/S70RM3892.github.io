# 墨の蔵

ブラウザで開ける作品をまとめた入口。https://s70rm3892.github.io/

## 作品を足す

1. `src/works.ts` に 1 件足す（リポジトリ名、名前、ひとこと、棚。GitHub Pages の外で動くものは `url` も）
2. `npm run shots -- <リポジトリ名>` で画面を撮る（Chrome が要る）
3. `npm run fonts` で、新しい文字を書体に入れる
4. `npm run deploy` で公開する（ビルドした結果を `gh-pages` ブランチに置く）

## 仕組み

- 一覧はビルド時に HTML へ書き込む（`src/render.ts`）。スクリプトが動かなくても全作品に飛べる。
- 更新日は公開のたびに GitHub から取り直す（`scripts/updated.mjs`）。いちばん新しい作品が先頭に大きく出る。
- 作品の絵は 2 枚ある。墨の濃さだけを抜いた版を普段見せ、触れると元の色がにじみ出る（`scripts/shots.mjs`）。
- 水面の模様は墨流し（`src/nagashi.ts`）。しずくの一覧だけから、画素ごとに逆算して描く。

## 開発

```sh
npm install
npm run dev
npm test
npm run build
```

書体: Shippori Mincho B1（SIL Open Font License 1.1）
