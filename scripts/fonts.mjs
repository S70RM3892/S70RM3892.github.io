// ページに出てくる文字だけを抜き出した書体を public/fonts/ に作る。文言を変えたら npm run fonts。
// 書体: Shippori Mincho B1（SIL Open Font License 1.1）
import subsetFont from 'subset-font';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const FACES = { Medium: 500, ExtraBold: 800 };
const text = ['src/works.ts', 'src/render.ts', 'src/main.ts', 'index.html'].map((f) => readFileSync(f, 'utf8')).join('')
  + Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') + '年月日前今昨時間分、。〇一二三四五六七八九十';
mkdirSync('.fonts-src', { recursive: true });
mkdirSync('public/fonts', { recursive: true });
for (const [face, weight] of Object.entries(FACES)) {
  const local = `.fonts-src/${face}.ttf`;
  if (!existsSync(local)) {
    const res = await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/shipporiminchob1/ShipporiMinchoB1-${face}.ttf`);
    if (!res.ok) throw new Error(`${face}: ${res.status}`);
    writeFileSync(local, Buffer.from(await res.arrayBuffer()));
  }
  const out = await subsetFont(readFileSync(local), text, { targetFormat: 'woff2' });
  writeFileSync(`public/fonts/shippori-${weight}.woff2`, out);
  console.log(face, weight, `${(out.length / 1024).toFixed(0)} KB`);
}
