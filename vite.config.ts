import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import { renderBody } from './src/render';

// 一覧はビルド時に HTML へ書き込む（スクリプトが動かなくても全部の作品に飛べる）
export default defineConfig({
  plugins: [
    {
      name: 'kura',
      transformIndexHtml: (html) => html.replace('<!--kura-->', () => renderBody(JSON.parse(readFileSync('src/updated.json', 'utf8')))),
    },
  ],
});
