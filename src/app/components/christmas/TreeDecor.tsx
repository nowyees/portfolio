import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';

// Space orb dressed as a Christmas tree: the project cards wind up a cone instead of a sphere, and baubles, a
// string of lights and a star turn with it. Home.tsx asks `treePoint` where each card goes and calls `update`
// once a frame with the same rotation, so the decorations stay on the tree while it is dragged or spun.

const GOLDEN = 2.39996323;
// t: 0 at the top of the tree, 1 at the bottom. `out` pushes a point off the surface (decorations hang just outside).
export function treePoint(t: number, angle: number, tilt: number, out = 1) {
  const spread = (.1 + .9 * t) * out;
  const px = Math.cos(angle) * spread, pz = Math.sin(angle) * spread, py = -1.12 + 2.24 * t;
  const lean = tilt * .35;   // the tree only nods when dragged up and down; it never lies on its side
  return { x: px, y: py * Math.cos(lean) - pz * Math.sin(lean), z: py * Math.sin(lean) + pz * Math.cos(lean) };
}
// Cards spread evenly over the cone's surface (more of them low down, where the tree is wide).
export const cardOnTree = (i: number, count: number) => Math.sqrt((i + .5) / count);
// Where the tree's middle sits below the orb's: room for the star above.
export const TREE_DROP = .07;

const BAUBLE_COLORS = ['#b3202a', '#c9a227', '#b9bfc6', '#b3202a', '#1f5a3c', '#c9a227'];
export type TreeDecorHandle = { update: (frame: { turn: number; tilt: number; radius: number; mobile: boolean; drop: number }) => void };

export default forwardRef<TreeDecorHandle>(function TreeDecor(_, ref) {
  const baubles = 30, lights = 84;
  const baubleRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const lightRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const starRef = useRef<HTMLSpanElement>(null);
  const baubleSpots = useMemo(() => Array.from({ length: baubles }, (_, j) => ({ t: .08 + .88 * Math.sqrt((j + .6) / baubles), angle: j * GOLDEN * 1.31 + 1.7, size: .8 + ((j * 7) % 5) * .1 })), []);

  const place = (node: HTMLElement | null, t: number, angle: number, tilt: number, radius: number, drop: number, out: number, size: number) => {
    if (!node) return;
    const p = treePoint(t, angle, tilt, out);
    const back = Math.max(0, Math.min(1, (-p.z - .05) / .75));
    node.style.transform = 'translate(-50%, -50%) translate3d(' + (p.x * radius).toFixed(1) + 'px,' + (p.y * radius + drop).toFixed(1) + 'px,0) scale(' + (size * (.8 + (p.z + 1) * .16)).toFixed(3) + ')';
    node.style.zIndex = String(Math.round((p.z + 1) * 50));
    node.style.opacity = String(1 - back * .55);
    node.style.filter = back > .01 ? 'blur(' + (back * 2.5).toFixed(2) + 'px)' : '';
  };
  useImperativeHandle(ref, () => ({
    update: ({ turn, tilt, radius, mobile, drop }) => {
      const s = mobile ? .62 : 1;
      baubleSpots.forEach((spot, j) => place(baubleRefs.current[j], spot.t, spot.angle + turn, tilt, radius, drop, 1.07, spot.size * s));
      // the light string winds four and a half times round the tree, top to bottom
      for (let k = 0; k < lights; k++) {
        const along = k / (lights - 1);
        place(lightRefs.current[k], .05 + .93 * along, along * Math.PI * 9 + turn * .999 + .4, tilt, radius, drop, 1.04, s);
      }
      const star = starRef.current;
      if (star) {
        const p = treePoint(-.03, 0, tilt, 0);
        star.style.transform = 'translate(-50%, -50%) translate3d(0,' + (p.y * radius + drop).toFixed(1) + 'px,0) scale(' + s + ')';
      }
    },
  }), [baubleSpots]);

  return <>
    {baubleSpots.map((spot, j) => <span key={'b' + j} ref={node => { baubleRefs.current[j] = node; }} className="xmas-bauble" aria-hidden="true"
      style={{ '--bauble': BAUBLE_COLORS[j % BAUBLE_COLORS.length], '--delay': (300 + j * 40) + 'ms' } as React.CSSProperties} />)}
    {Array.from({ length: lights }, (_, k) => <span key={'l' + k} ref={node => { lightRefs.current[k] = node; }} className="xmas-light" aria-hidden="true"
      style={{ '--twinkle': (1.6 + (k * 37 % 17) / 10) + 's', '--delay': (k * 233 % 1900) + 'ms' } as React.CSSProperties} />)}
    <span ref={starRef} className="xmas-star" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="30" height="30"><path d="M12 1.6l3.05 6.6 7.2.8-5.37 4.9 1.5 7.1L12 17.4l-6.38 3.6 1.5-7.1L1.75 9l7.2-.8z" /></svg>
    </span>
  </>;
});
