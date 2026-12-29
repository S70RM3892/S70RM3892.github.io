import { existsSync } from 'node:fs';
import { expect, test } from 'vitest';
import { newest, renderBody, shown } from './render';
import { SHELVES, slug, urlOf, WORKS } from './works';

test('リポジトリ名は重ならない', () => {
  expect(new Set(WORKS.map((w) => w.repo)).size).toBe(WORKS.length);
});
test('並べる作品には墨版と色版の絵がある', () => {
  for (const w of shown().filter((x) => !x.plain)) for (const k of ['', '-ink']) expect(existsSync(`public/shots/${slug(w.repo)}${k}.webp`), w.repo + k).toBe(true);
});
test('どの棚にも作品があり、全作品へのリンクが HTML に入る', () => {
  const html = renderBody({});
  for (const s of SHELVES) expect(shown().some((w) => w.shelf === s.id)).toBe(true);
  for (const w of shown()) expect(html).toContain(`href="${urlOf(w)}"`);
});
test('GitHub Pages の外にある作品は、その URL に飛ぶ', () => {
  expect(urlOf(WORKS.find((w) => w.repo === 'Watchper-study')!)).toBe('https://watchper-study-lohq.onrender.com/');
  expect(urlOf(WORKS.find((w) => w.repo === 'Kioxia')!)).toBe('https://s70rm3892.github.io/Kioxia/');
});
test('先頭に出すのは、絵のある作品のうち更新が最も新しいもの', () => {
  expect(newest({ Kioxia: '2026-01-02T00:00:00Z', Chemyth: '2026-01-03T00:00:00Z', 'yokai-taisen': '2027-01-01T00:00:00Z' }).repo).toBe('Chemyth');
});
