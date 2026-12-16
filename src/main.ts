import { Nagashi, type Drop, type NagashiColors } from './nagashi';
import type { ShelfId } from './works';

const dark = matchMedia('(prefers-color-scheme: dark)');
const ink = () => (dark.matches ? '#dfe1e2' : '#10151c');
/** 藍から茜、その先の黄丹へ。墨流しの色はこの 1 系統だけ */
const dusk = (): NagashiColors => ({ ink: ink(), from: dark.matches ? '#2f6fc4' : '#174a92', mid: '#b23a5e', to: '#f0793f' });
const shelfColors: Record<ShelfId, [string, string, string]> = {
  kotoba: ['#174a92', '#b23a5e', '#f0793f'],
  kagaku: ['#0d5c63', '#2f9d74', '#d9c04a'],
  juken: ['#252f7a', '#2a7fb8', '#7fd0c8'],
  asobi: ['#a01f45', '#ec5a3c', '#f6b545'],
};

function rng(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** いくつかの場所に、墨・水・色を交互に落とした模様 */
function pattern(seed: number, count: number, centers: [number, number][], size = 1): Drop[] {
  const r = rng(seed);
  const kinds: Drop['kind'][] = [1, 0, 1, 2, 0, 1, 0, 2];
  return Array.from({ length: count }, (_, i) => {
    const c = centers[Math.floor(r() ** 1.6 * centers.length)];
    const kind = kinds[i % kinds.length];
    return {
      x: c[0] + (r() - 0.5) * 0.07 * size,
      y: c[1] + (r() - 0.5) * 0.07 * size,
      r: (kind === 0 ? 0.07 + r() * 0.07 : kind === 2 ? 0.1 + r() * 0.1 : 0.06 + r() * 0.11) * size,
      kind,
      tone: kind === 2 ? r() * 0.8 + 0.1 : 0.35 + r() * 0.65,
    };
  });
}

/** 墨しりとりなどの横の枠で開かれているとき。軽くするため、動く墨は止めて 1 枚の絵にする */
const framed = self !== top;
document.documentElement.classList.toggle('framed', framed);

// ── 水面 ──
const canvas = document.querySelector<HTMLCanvasElement>('#water')!;
const water = new Nagashi(canvas, dusk(), !framed);
if (water.ok) {
  const wide = innerWidth > innerHeight;
  const centers: [number, number][] = wide ? [[-0.42, -0.02], [0.12, 0.2], [-0.95, 0.3], [0.2, -0.42]] : [[-0.3, 0.02], [0.24, -0.55], [-0.5, 0.8]];
  const drops = pattern(41, 38, centers, 1.05);
  if (framed) water.set(drops);
  else drops.forEach((d, i) => water.drop(d, 150 + i * 110));
  let turn = 0;
  canvas.addEventListener('pointerdown', (ev) => {
    const b = canvas.getBoundingClientRect();
    const [x, y] = water.toLocal(ev.clientX - b.left, ev.clientY - b.top);
    const k = turn++ % 3;
    water.drop({ x, y, r: 0.13, kind: k === 1 ? 2 : 1, tone: k === 1 ? Math.random() : 0.9 });
    water.drop({ x, y, r: 0.075, kind: 0, tone: 0 }, 260);
    water.drop({ x, y, r: 0.05, kind: k === 1 ? 1 : 2, tone: Math.random() }, 520);
  });
}

// ── 棚の染み ── 1 枚の WebGL で順に描いて、絵として写す
function stains(): void {
  const off = document.createElement('canvas');
  off.style.cssText = 'position:fixed;left:-2000px;width:450px;height:450px';
  document.body.append(off);
  const n = new Nagashi(off, dusk(), false);
  if (n.ok) {
    off.width = off.height = 900;
    document.querySelectorAll<HTMLCanvasElement>('.stain').forEach((c, i) => {
      const [from, mid, to] = shelfColors[c.dataset.shelf as ShelfId];
      n.setColors({ ink: ink(), from, mid, to });
      n.set(pattern(90 + i * 17, 13, [[0, 0], [0.08, -0.1]], 0.72));
      n.draw();
      const g = c.getContext('2d')!;
      g.clearRect(0, 0, 900, 900);
      g.drawImage(off, 0, 0, 900, 900);
    });
  }
  n.destroy();
  off.remove();
}
stains();
dark.addEventListener('change', () => {
  water.setColors(dusk());
  stains();
});

// ── 触れられない端末では、画面の中ほどに来た作品に色がにじむ ──
if (!matchMedia('(hover: hover)').matches) {
  const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('lit', e.isIntersecting)), { rootMargin: '-38% 0px -38% 0px' });
  document.querySelectorAll('.shelf li:not(.plain), .top > a').forEach((el) => io.observe(el));
}
