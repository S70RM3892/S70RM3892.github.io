// 各作品の最終更新日を GitHub から取り、src/updated.json に書く。公開のたびに走る。取れなければ前の値のまま。
import { readFileSync, writeFileSync } from 'node:fs';

const path = new URL('../src/updated.json', import.meta.url);
const prev = JSON.parse(readFileSync(path, 'utf8'));
const headers = { 'user-agent': 'sumi-no-kura', ...(process.env.GITHUB_TOKEN ? { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };
try {
  const res = await fetch('https://api.github.com/users/S70RM3892/repos?per_page=100', { headers });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const next = { ...prev };
  for (const r of await res.json()) next[r.name] = r.pushed_at;
  const src = readFileSync(new URL('../src/works.ts', import.meta.url), 'utf8');
  const used = Object.fromEntries(Object.entries(next).filter(([k]) => src.includes(`repo: '${k}'`)).sort());
  writeFileSync(path, JSON.stringify(used, null, 2) + '\n');
  console.log(Object.keys(used).length, '件');
} catch (e) {
  console.warn('更新日を取れなかったので前の値を使う:', String(e));
}
