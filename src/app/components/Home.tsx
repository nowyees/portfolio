import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import SiteShell from './SiteShell';
import { Winter, useWinter } from './Winter';
import { usePortfolio, imageUrl } from '../../lib/usePortfolio';
import { CHRISTMAS } from '../../lib/season';
import TreeDecor, { cardOnTree, treePoint, TREE_DROP, type TreeDecorHandle } from './christmas/TreeDecor';
import { easeInOut, holdPageEnter, prefersReducedMotion, projectKey, recedeIntoProject, saveOrb, snapshotItem, takeGrid, type SnapshotItem } from '../../lib/orbTransition';

type Arrival = { start: number; from: Array<{ x: number; y: number; w: number } | null> };

// The two notes beside the orb (desktop). On the first visit of a session they type themselves in, both at once;
// after that (and with reduced motion) they are simply there. Untyped text keeps its place, so nothing shifts.
const INTRO = 'Exploring the space between objects, people and the stories that connect them.';
const CONTACT = ['Contact', '→', 'ljwoong1104@gmail.com'];
const typeCadence = [16, 26, 12, 22, 18, 30, 14, 24];
let introTyped = false;
function useTyped(total: number) {
  const [count, setCount] = useState(introTyped ? total : 0);
  useEffect(() => {
    if (introTyped) return;
    let seen = false;
    try { seen = !!sessionStorage.getItem('ljw-intro'); sessionStorage.setItem('ljw-intro', '1'); } catch { /* storage is optional */ }
    if (seen || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { introTyped = true; setCount(total); return; }
    let n = 0, timer = 0;
    const next = () => {
      n += 1; setCount(n);
      if (n < total) timer = window.setTimeout(next, typeCadence[n % typeCadence.length]); else introTyped = true;
    };
    timer = window.setTimeout(next, 450);   // let the orb arrive first
    return () => window.clearTimeout(timer);
  }, [total]);
  return count;
}
// `from` is where this piece starts in the overall typing order.
function Typed({ text, from, count }: { text: string; from: number; count: number }) {
  const shown = Math.max(0, Math.min(text.length, count - from)), typing = shown > 0 && shown < text.length;
  return <><span>{text.slice(0, shown)}</span>{typing && <i className="space-note-caret" aria-hidden="true" />}<span className="space-note-rest" aria-hidden="true">{text.slice(shown)}</span></>;
}
// The address copies itself on a click (the orb page takes drags, so it can't be selected and copied by hand).
function copyText(text: string) {
  if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text);
  const area = document.createElement('textarea');
  area.value = text; area.style.position = 'fixed'; area.style.opacity = '0';
  document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove();
  return Promise.resolve();
}
function SpaceNotes() {
  const total = Math.max(INTRO.length, CONTACT.join('').length), count = useTyped(total);
  const [copied, setCopied] = useState(false), timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const copy = (address: string) => copyText(address).then(() => {
    setCopied(true); window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setCopied(false), 1600);
  }).catch(() => { /* clipboard refused: the address stays visible to type */ });
  let at = 0;   // the right note types alongside the left one
  return <>
    <p className="space-note is-left" aria-label={INTRO}><Typed text={INTRO} from={0} count={count} /></p>
    <p className="space-note is-right">
      {CONTACT.map((line, i) => {
        const from = at; at += line.length;
        const typed = <Typed text={line} from={from} count={count} />;
        return i === 2
          ? <button key={line} type="button" className="space-note-copy" onClick={() => copy(line)} aria-label={'Copy ' + line}>{typed}</button>
          : <span key={line} className="space-note-line">{typed}</span>;
      })}
      <small className="space-note-hint" aria-live="polite">{count >= total ? (copied ? 'Copied ✓' : 'Click to copy') : ' '}</small>
    </p>
  </>;
}

export default function Home() {
  const winter = useWinter();
  const projects = usePortfolio();
  const navigate = useNavigate();
  const stageRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<Array<HTMLAnchorElement | null>>([]);
  const [preview, setPreview] = useState(-1);
  const focus = useRef({ index: -1 });
  const rotation = useRef({ x: .12, y: .35, vx: 0, vy: 0, drag: false, moved: false, distance: 0, px: 0, py: 0, hover: false, leaving: 0 });
  const arrival = useRef<Arrival | null>(null);
  const decor = useRef<TreeDecorHandle>(null);
  const pendingGrid = useRef<SnapshotItem[] | null | undefined>(undefined);
  const clearPreview = () => {
    if (rotation.current.leaving) return;
    rotation.current.hover = false; focus.current.index = -1; setPreview(-1);
  };
  const showPreview = (index: number) => {
    if (rotation.current.drag || rotation.current.leaving || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    rotation.current.hover = true; rotation.current.vx = 0; rotation.current.vy = 0;
    focus.current.index = index; setPreview(index);
  };
  const items = useMemo(() => {
    const thumbs = projects.filter(p => p.image).map(project => ({ project, image: project.image }));
    const extras = projects.flatMap(project => {
      const media = project.media?.find(m => m.type === 'image' && m.url !== project.image);
      return media ? [{ project, image: media.url }] : [];
    }).slice(0, 7);
    return [...thumbs, ...extras];
  }, [projects]);

  // Coming from Projects: each card starts where its tile was and gets pulled into the orb.
  useLayoutEffect(() => {
    if (pendingGrid.current === undefined) pendingGrid.current = takeGrid();
    const tiles = pendingGrid.current, stage = stageRef.current;
    if (!tiles || !stage || !items.length) return;
    pendingGrid.current = null;
    holdPageEnter();
    const box = stage.getBoundingClientRect(), cx = box.left + box.width / 2, cy = box.top + box.height / 2;
    const used = new Set<number>();
    const from = items.map(item => {
      const index = tiles.findIndex((tile, i) => !used.has(i) && tile.key === projectKey(item.project) && tile.image === item.image);
      if (index < 0) return null;
      used.add(index);
      const r = tiles[index].rect;
      return { x: r.left + r.width / 2 - cx, y: r.top + r.height / 2 - cy, w: r.width };
    });
    from.forEach((start, i) => cardsRef.current[i]?.classList.toggle('from-grid', !!start));
    arrival.current = { start: performance.now(), from };
  }, [items]);

  // Leaving Space: remember where every card was so Projects can fly them into the grid.
  useLayoutEffect(() => () => {
    if (rotation.current.leaving) return;
    saveOrb(items.flatMap((item, i) => {
      const node = cardsRef.current[i];
      return node ? [snapshotItem(projectKey(item.project), item.image, node.querySelector('img') ?? node)] : [];
    }));
  }, [items]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0, last = 0, width = stage.clientWidth, height = stage.clientHeight;
    const observer = new ResizeObserver(() => {
      width = stage.clientWidth; height = stage.clientHeight;
    });
    observer.observe(stage);
    const resetPointer = () => { if (!pointer.matches) clearPreview(); };
    pointer.addEventListener('change', resetPointer);
    const tick = (now: number) => {
      const f = focus.current;
      const dt = Math.min(now - (last || now), 32); last = now;
      const r = rotation.current;
      if (!r.drag) {
        if (!reduced.matches && !r.hover) r.y += dt * .000055;
        r.y += r.vy; r.x += r.vx; r.vx *= .94; r.vy *= .94;
      }
      r.x = Math.max(-.8, Math.min(.8, r.x));
      const sink = r.leaving ? easeInOut(Math.min(1, (now - r.leaving) / 650)) : 0;
      const radius = Math.min(width * .33, height * .31, 315) * (1 - sink * .3);
      const mobile = width < 700;
      const arrive = arrival.current;
      const drop = CHRISTMAS ? radius * TREE_DROP : 0;
      if (CHRISTMAS) decor.current?.update({ turn: r.y, tilt: r.x, radius, mobile, drop });
      items.forEach((_, i) => {
        const node = cardsRef.current[i];
        if (!node) return;
        let px: number, y: number, z: number;
        const angle = i * 2.39996323 + r.y;
        if (CHRISTMAS) {
          // Christmas: the cards wind up a cone, a tree (christmas/TreeDecor.tsx)
          ({ x: px, y, z } = treePoint(cardOnTree(i, items.length), angle, r.x));
        } else {
          const py = 1 - 2 * (i + .5) / items.length;
          const spread = Math.sqrt(1 - py * py);
          px = Math.cos(angle) * spread;
          const pz = Math.sin(angle) * spread;
          y = py * Math.cos(r.x) - pz * Math.sin(r.x);
          z = py * Math.sin(r.x) + pz * Math.cos(r.x);
        }
        const depth = .76 + (z + 1) * .19;
        let w = (mobile ? 44 : 82) * depth * (CHRISTMAS ? .74 : 1), tx = px * radius, ty = y * radius + drop;
        const start = arrive?.from[i];
        if (arrive && start) {
          const p = easeInOut(Math.max(0, Math.min(1, (now - arrive.start - Math.min(i * 14, 260)) / 1150)));
          tx = start.x + (tx - start.x) * p; ty = start.y + (ty - start.y) * p; w = start.w + (w - start.w) * p;
        }
        node.style.width = w + 'px';
        node.style.transform = 'translate(-50%, -50%) translate3d(' + tx + 'px,' + ty + 'px,0)';
        node.style.zIndex = String(f.index === i ? 999 : Math.round((z + 1) * 50));
        // Cards turning onto the far side of the orb soften as if seen through frosted glass.
        const back = r.leaving ? 0 : Math.max(0, Math.min(1, (-z - .05) / .75));
        node.style.filter = back > .01 ? 'blur(' + (back * 3.5).toFixed(2) + 'px)' : '';
        node.style.opacity = r.leaving ? '' : String(1 - back * .18);
        if (f.index === i) node.style.filter = '';
      });
      if (arrive && now - arrive.start > 1500) arrival.current = null;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      if (focus.current.index >= 0) clearPreview();
      rotation.current.y += Math.max(-100, Math.min(100, event.deltaY + event.deltaX)) * .003;
    };
    stage.addEventListener('wheel', wheel, { passive: false });
    return () => { cancelAnimationFrame(frame); observer.disconnect(); stage.removeEventListener('wheel', wheel); pointer.removeEventListener('change', resetPointer); };
  }, [items]);

  // The orb draws in and sinks away with the clicked card last to fade; the project surfaces from behind.
  const openProject = (event: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    const r = rotation.current;
    if (r.moved) { event.preventDefault(); return; }
    if (r.leaving) { event.preventDefault(); return; }
    const scene = stageRef.current?.parentElement;
    if (!scene || event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0 || prefersReducedMotion()) return;
    event.preventDefault();
    r.leaving = performance.now(); r.hover = true;
    event.currentTarget.classList.add('is-picked');
    stageRef.current?.classList.add('is-leaving');
    const card = event.currentTarget.getBoundingClientRect();
    recedeIntoProject(scene, { x: card.left + card.width / 2, y: card.top + card.height / 2 }, () => navigate(to));
  };

  return (
    <SiteShell active="space">
      <main className={'creative-space' + (winter ? ' winter' : '')}>
        {winter && <Winter />}
        <h1 className="sr-only">Lee Jae Woong — Creative Space</h1>
        <div className="space-stage" ref={stageRef} aria-label="Interactive project gallery"
          onKeyDown={event => { if (event.key === 'Escape') clearPreview(); }}
          onPointerDown={event => {
            if (event.button !== 0) return;
            const r = rotation.current; r.drag = true; r.moved = false; r.distance = 0; r.px = event.clientX; r.py = event.clientY; r.vx = 0; r.vy = 0;
          }}
          onPointerMove={event => {
            const r = rotation.current;
            if (!r.drag) return;
            const dx = event.clientX - r.px, dy = event.clientY - r.py;
            r.distance += Math.abs(dx) + Math.abs(dy);
            if (r.distance > 6) { r.moved = true; if (focus.current.index >= 0) clearPreview(); }
            r.vy = dx * .006; r.vx = dy * .003;
            r.y += r.vy; r.x += r.vx; r.px = event.clientX; r.py = event.clientY;
          }}
          onPointerUp={() => { rotation.current.drag = false; }}
          onPointerCancel={() => { rotation.current.drag = false; }}
          onPointerLeave={() => { rotation.current.drag = false; clearPreview(); }}
        >
          {items.map((item, index) => {
            const to = '/project/' + item.project.category + '/' + item.project.id;
            return (
              <Link key={item.project.id + '-' + item.image} className={'space-card' + (preview === index ? ' is-preview' : '')}
                to={to}
                ref={node => { cardsRef.current[index] = node; }}
                style={{ '--entry-delay': Math.min(index * 24, 380) + 'ms' } as React.CSSProperties}
                aria-label={'Open ' + item.project.title}
                onPointerEnter={event => { if (event.pointerType === 'mouse') showPreview(index); }}
                onPointerLeave={() => { if (focus.current.index === index) clearPreview(); }}
                onFocus={event => { if (event.currentTarget.matches(':focus-visible')) showPreview(index); }}
                onBlur={() => { if (focus.current.index === index) clearPreview(); }}
                onClick={event => openProject(event, to)}
              >
                <span className="space-preview-meta is-year" aria-hidden="true">{item.project.year}</span>
                <span className="space-card-image"><img src={imageUrl(item.image, 300)} alt="" draggable={false} /></span>
                <span className="space-preview-meta is-title" aria-hidden="true">{item.project.title}</span>
              </Link>
            );
          })}
          {CHRISTMAS && <TreeDecor ref={decor} />}
        </div>
        <SpaceNotes />
      </main>
    </SiteShell>
  );
}
