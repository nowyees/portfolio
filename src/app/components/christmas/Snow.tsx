import { useEffect, useRef } from 'react';

// Snow over the page. Flakes that land on the top menu (brand, tabs, KR/EN) stay there and pile up into
// small white caps; the rest drift out at the bottom. The page is white, so flakes and caps carry a faint blue-grey
// shadow to read against it. Nothing here takes clicks.
const TARGETS = '.editorial-brand, .editorial-tab-label > span:first-child, .editorial-lang';
const COLUMN = 2;           // px per heightmap column
const MAX_PILE = 9;         // tallest a cap grows, px

type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number };
type Pile = { left: number; top: number; width: number; heights: Float32Array };

export default function Snow() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current, context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0, height = 0, ratio = 1, frame = 0, last = 0, measured = 0;
    let flakes: Flake[] = [];
    const piles = new Map<Element, Pile>();

    const spawn = (anywhere: boolean): Flake => {
      const r = .9 + Math.random() ** 2 * 2.4;
      return { x: Math.random() * width, y: anywhere ? Math.random() * height : -6, r, vy: .35 + r * .22 + Math.random() * .2, sway: .25 + Math.random() * .6, phase: Math.random() * 6.28 };
    };
    const resize = () => {
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth; height = window.innerHeight;
      canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
      const count = reduced ? 0 : Math.round(Math.min(150, Math.max(45, width * height / 12000)));
      flakes = Array.from({ length: count }, () => spawn(true));
      measure(true);
    };
    // Snow sits on the letters themselves (the brand's box is taller than its words), or on the dark pill of the
    // current page on phones.
    const surfaceOf = (node: Element) => {
      const pill = node.closest('.editorial-tab.is-active')?.querySelector('.editorial-tab-label');
      if (pill && getComputedStyle(pill).backgroundColor !== 'rgba(0, 0, 0, 0)') return pill.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(node);
      const box = range.getBoundingClientRect(), size = parseFloat(getComputedStyle(node).fontSize) || 12;
      // the line box is a little taller than capitals: drop to the cap height
      return new DOMRect(box.left, box.top + Math.max(0, (box.height - size * .72) / 2) - 1.5, box.width, box.height);
    };
    // The menu's words move (typing, language switch, breakpoints): re-measure now and then and keep each cap if
    // its word kept its width.
    const measure = (force = false) => {
      const seen = new Set<Element>();
      document.querySelectorAll(TARGETS).forEach(node => {
        const box = surfaceOf(node);
        if (box.width < 4 || box.bottom < 0 || box.top > 160) return;
        seen.add(node);
        const columns = Math.max(2, Math.round(box.width / COLUMN));
        const old = piles.get(node);
        if (old && old.heights.length === columns && !force) { old.left = box.left; old.top = box.top; return; }
        // a fresh cap starts with a light dusting (full right away when motion is reduced) and grows from there
        const heights = new Float32Array(columns);
        for (let c = 0; c < columns; c++) heights[c] = old?.heights[Math.min(c, old.heights.length - 1)] ?? capAt(c, columns) * (reduced ? 1 : .55);
        piles.set(node, { left: box.left, top: box.top, width: box.width, heights });
      });
      piles.forEach((_, node) => { if (!seen.has(node)) piles.delete(node); });
    };
    // Caps are rounded at the ends, like snow on a ledge.
    const capAt = (c: number, columns: number) => {
      const edge = Math.min(c + .5, columns - c - .5) * COLUMN;
      return Math.min(MAX_PILE, Math.max(1.2, edge * .55));
    };
    const land = (pile: Pile, c: number, amount: number) => {
      const h = pile.heights, n = h.length;
      for (let k = -2; k <= 2; k++) {
        const i = c + k;
        if (i < 0 || i >= n) continue;
        h[i] = Math.min(capAt(i, n), h[i] + amount * (k === 0 ? 1 : k * k === 1 ? .55 : .2));
      }
    };
    const pileAt = (x: number, y: number) => {
      for (const pile of piles.values()) {
        if (x < pile.left || x >= pile.left + pile.width) continue;
        const c = Math.floor((x - pile.left) / COLUMN);
        const surface = pile.top - pile.heights[Math.min(c, pile.heights.length - 1)];
        if (y >= surface && y <= pile.top + 6) return { pile, c };
      }
      return null;
    };

    const drawPile = (pile: Pile) => {
      const h = pile.heights, n = h.length;
      context.beginPath();
      context.moveTo(pile.left - 1, pile.top + 1.5);
      for (let c = 0; c < n; c++) context.lineTo(pile.left + c * COLUMN + COLUMN / 2, pile.top + .5 - h[c]);
      context.lineTo(pile.left + pile.width + 1, pile.top + 1.5);
      context.closePath();
      context.fill();
    };
    const draw = (now: number) => {
      const dt = Math.min(48, now - (last || now)) / 16.7; last = now;
      if (now - measured > 600) { measure(); measured = now; }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      const wind = Math.sin(now / 5200) * .25;
      context.fillStyle = '#fff';
      context.shadowColor = 'rgba(96, 116, 150, .55)'; context.shadowBlur = 3; context.shadowOffsetY = .5;
      for (const flake of flakes) {
        flake.y += flake.vy * dt;
        flake.x += (Math.sin(now / 1400 + flake.phase) * flake.sway + wind) * dt;
        const hit = flake.y < 170 ? pileAt(flake.x, flake.y + flake.r) : null;
        if (hit) { land(hit.pile, hit.c, flake.r * .45); Object.assign(flake, spawn(false)); continue; }
        if (flake.y > height + 8 || flake.x < -10 || flake.x > width + 10) { Object.assign(flake, spawn(false)); continue; }
        context.globalAlpha = .7 + flake.r * .1;
        context.beginPath(); context.arc(flake.x, flake.y, flake.r, 0, 6.2832); context.fill();
      }
      context.globalAlpha = 1;
      context.shadowColor = 'rgba(80, 100, 135, .75)'; context.shadowBlur = 3; context.shadowOffsetY = .8;
      piles.forEach(drawPile);
      if (!reduced) frame = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    frame = requestAnimationFrame(draw);
    // with reduced motion the caps are drawn once, and again when the layout changes
    const redraw = () => { if (reduced) { measure(true); frame = requestAnimationFrame(draw); } };
    window.addEventListener('resize', redraw);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('resize', resize); window.removeEventListener('resize', redraw); };
  }, []);
  return <canvas ref={canvasRef} className="xmas-snow" aria-hidden="true" />;
}
