// 作品の画面を撮り、2 枚に分けて public/shots/ に置く。
//   <slug>.webp      そのままの色
//   <slug>-ink.webp  墨の濃さだけを持つ透過画像（地の明るさを抜き、地から離れた分だけ濃くする）
// 使い方: npm run shots            全部
//         npm run shots -- Kioxia  名前を指定したものだけ
import { chromium } from 'playwright-core';
import sharp from 'sharp';
import { mkdirSync, readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/works.ts', import.meta.url), 'utf8');
const all = [...src.matchAll(/\{ repo: '([^']+)'[^\n]*/g)].filter((m) => !/plain: true/.test(m[0])).map((m) => m[1]);
const want = process.argv.slice(2);
const repos = want.length ? want : all.filter((r) => !new RegExp(`repo: '${r}'[^\\n]*hidden: true`).test(src));
const slug = (r) => r.replace(/^-+/, '').toLowerCase();
/** GitHub Pages の外で動いている作品の URL */
const outside = Object.fromEntries([...src.matchAll(/\{ repo: '([^']+)', url: '([^']+)'/g)].map((m) => [m[1], m[2]]));
const W = 960, H = 600;

/** 開いた直後の案内を閉じてから撮る作品 */
const PREP = {
  '-kikori': async (p) => {
    await p.getByText('受け取った').first().click({ timeout: 4000 });
    await p.waitForTimeout(5000);
  },
  // 部屋に入り、勉強の画面を撮る
  'Watchper-study': async (p) => {
    await p.fill('#input-nickname', '墨');
    await p.click('#btn-enter-room');
    await p.click('#mode-tab-study');
    await p.waitForTimeout(4000);
  },
  Kioxia: async (p) => {
    await p.getByText('スキップ').first().click({ timeout: 4000 });
    await p.waitForTimeout(1500);
  },
};

mkdirSync('public/shots', { recursive: true });
const browser = await chromium.launch({ channel: process.env.SHOT_CHANNEL ?? 'chrome' });
for (const repo of repos) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, locale: 'ja-JP' });
  const page = await ctx.newPage();
  try {
    await page.goto(process.env.SHOT_BASE ?? outside[repo] ?? `https://s70rm3892.github.io/${repo}/`, { waitUntil: 'load', timeout: 45000 });
    await page.waitForTimeout(4500);
    if (PREP[repo]) await PREP[repo](page).catch((e) => console.warn(repo, '準備に失敗:', String(e).split('\n')[0]));
    const png = await page.screenshot();
    await sharp(png).webp({ quality: 80 }).toFile(`public/shots/${slug(repo)}.webp`);

    const { data } = await sharp(png).greyscale().raw().toBuffer({ resolveWithObject: true });
    const hist = new Array(256).fill(0);
    for (const v of data) hist[v]++;
    const ground = hist.indexOf(Math.max(...hist));
    // 地が暗く、絵全体も暗いときだけ裏返す（壁画のような絵は、そのまま暗いところを濃くする）
    const mean = data.reduce((a, v) => a + v, 0) / data.length;
    const dark = ground < 110 && mean < 80;
    const raw = new Float32Array(data.length);
    for (let i = 0; i < data.length; i++) raw[i] = Math.max(0, dark ? data[i] - ground : ground > 150 ? ground - data[i] : 255 - data[i]);
    const top = Float32Array.from(raw).sort()[Math.floor(raw.length * 0.992)] || 1;
    const rgba = Buffer.alloc(data.length * 4);
    for (let i = 0; i < data.length; i++) rgba[i * 4 + 3] = Math.round(255 * Math.min(1, (raw[i] / top) ** 0.8));
    await sharp(rgba, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 60, alphaQuality: 70 }).toFile(`public/shots/${slug(repo)}-ink.webp`);
    console.log('ok', repo, 'ground', ground);
  } catch (e) {
    console.error('NG', repo, String(e).split('\n')[0]);
    process.exitCode = 1;
  }
  await ctx.close();
}
await browser.close();
