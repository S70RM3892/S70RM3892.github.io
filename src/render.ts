import { SHELVES, slug, urlOf, WORKS, type Work } from './works';

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export function shown(works: Work[] = WORKS): Work[] {
  return works.filter((w) => !w.hidden);
}

/** いちばん新しく手を入れた作品（画面の絵があるものから） */
export function newest(updated: Record<string, string>, works: Work[] = shown()): Work {
  return works.filter((w) => !w.plain).reduce((a, b) => ((updated[b.repo] ?? '') > (updated[a.repo] ?? '') ? b : a));
}

function day(iso: string | undefined): string {
  if (!iso) return '';
  const d = new Date(new Date(iso).getTime() + 9 * 3600_000);
  return `${d.getUTCMonth() + 1}月${d.getUTCDate()}日`;
}

function pic(w: Work, eager = false): string {
  const s = `/shots/${slug(w.repo)}`;
  return `<span class="pic" style="--ink-img:url('${s}-ink.webp')"><i></i><img src="${s}.webp" alt="" width="960" height="600" loading="${eager ? 'eager' : 'lazy'}" decoding="async"></span>`;
}

function work(w: Work, updated: Record<string, string>): string {
  const at = updated[w.repo];
  return `<li${w.plain ? ' class="plain"' : ''}><a href="${urlOf(w)}">${w.plain ? '' : pic(w)}<b>${esc(w.name)}${w.sub ? `<small>${esc(w.sub)}</small>` : ''}</b><span class="line">${esc(w.line)}</span>${at ? `<time datetime="${at.slice(0, 10)}">${day(at)}更新</time>` : ''}</a></li>`;
}

export function renderBody(updated: Record<string, string>): string {
  const works = shown();
  const top = newest(updated, works);
  const shelves = SHELVES.map((s) => ({ ...s, works: works.filter((w) => w.shelf === s.id) }));
  return `
<header>
  <canvas id="water" aria-hidden="true"></canvas>
  <h1>墨の蔵</h1>
  <nav aria-label="棚">${shelves.map((s) => `<a href="#${s.id}">${s.name}</a>`).join('')}<p>ブラウザで開ける${works.length}の作品</p></nav>
</header>
<main>
  <section class="top">
    <a href="${urlOf(top)}">${pic(top, true)}
      <div><p>いちばん新しく手を入れたもの</p><h2>${esc(top.name)}</h2><p class="line">${esc(top.line)}</p>${updated[top.repo] ? `<time datetime="${updated[top.repo].slice(0, 10)}">${day(updated[top.repo])}更新</time>` : ''}</div>
    </a>
  </section>
  ${shelves
    .map(
      (s) => `<section class="shelf" id="${s.id}" data-n="${s.works.filter((w) => !w.plain).length}">
    <canvas class="stain" data-shelf="${s.id}" width="900" height="900" aria-hidden="true"></canvas>
    <div class="head"><h2>${s.name}</h2></div>
    <ul>${s.works.map((w) => work(w, updated)).join('')}</ul>
  </section>`,
    )
    .join('\n  ')}
</main>
<footer><p>作った人 <a href="https://github.com/S70RM3892">S70RM3892</a></p></footer>`;
}
