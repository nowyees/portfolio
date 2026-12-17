import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import SiteShell from './SiteShell';
import ContactDialog from './ContactDialog';
import { useT } from '../../lib/i18n';
import '@fontsource-variable/outfit';

// The résumé (2026.11): each entry is [date, Korean, English], with an optional work shown beneath it.
type Entry = { date: string; ko: string; en: string; work?: [string, string] };
const collaboration: Entry[] = [
  { date: '2026', ko: 'Hyundai — 미래 홈 로보틱스', en: 'Hyundai — Future Home Robotics' },
  { date: '2026', ko: '롯데 — 2026 디자인 전략회의 로봇', en: 'Lotte — Robot for the 2026 Lotte Design Strategy Meeting' },
  { date: '2026', ko: '청와대 — ‘CHANGE’', en: 'Cheong Wa Dae — ‘CHANGE’' },
  { date: '2025', ko: 'Hyundai — AI for Design UX', en: 'Hyundai — AI for Design UX' },
  { date: '2025', ko: 'LG전자 — 미래 홈스크린', en: 'LG Electronics — Future Home Screen' },
  { date: '2024', ko: 'NAVER × Apple — Vision Pro 앱', en: 'NAVER × Apple — Vision Pro app' },
  { date: '2024', ko: '수원 소방청 — 폐소방복 리사이클링', en: 'Suwon Fire Department — Recycling retired turnout gear' },
  { date: '2024', ko: 'Volkswagen — 미래 전기차 충전소', en: 'Volkswagen — Future EV charging station' },
];
const experience: Entry[] = [
  { date: '2026.10', ko: 'Hyundai ZER01NE 이그나이트', en: 'Hyundai ZER01NE Ignite' },
  { date: '2026.08', ko: '롯데 ‘Creative Board’ AI 컨퍼런스 강의요원', en: 'Lotte ‘Creative Board’ AI conference — teaching staff' },
  { date: '2025.06', ko: 'Spheri; Philips 공기청정기', en: 'Spheri; Philips air purifier project' },
  { date: '2025.03', ko: '산업디자인과 졸업전시 굿즈 프로젝트 팀장', en: 'Team lead, graduation show goods (Industrial Design)' },
  { date: '2024.09', ko: 'IDEEA NEXT PACE Winner', en: 'IDEEA NEXT PACE — Winner' },
  { date: '2024.09', ko: 'iid Lab 학부 연구생', en: 'Undergraduate researcher, iid Lab' },
  { date: '2024.08', ko: '시오리; 홍익대학교 전시 소모임 회장', en: 'President, Siori; Hongik exhibition society' },
];
const exhibition: Entry[] = [
  { date: '2026.10', ko: 'Hyundai “Project Ignite”', en: 'Hyundai “Project Ignite”', work: ['Miro', 'Miro'] },
  { date: '2026.10', ko: 'DDP “Seoul Design Festival 2026”', en: 'DDP “Seoul Design Festival 2026”', work: ['Miro', 'Miro'] },
  { date: '2026.09', ko: 'Lotte “2026 롯데 디자인 전략회의”', en: 'Lotte “2026 Design Strategy Meeting”', work: ['롯데월드 파트 “LOTTY & LORRY BOT”', 'Lotte World — “LOTTY & LORRY BOT”'] },
  { date: '2025.12', ko: 'DDP “Young Design Festival”', en: 'DDP “Young Design Festival”', work: ['LUNARIS', 'LUNARIS'] },
  { date: '2025.11', ko: 'COEX “Seoul Design Festival 2025”', en: 'COEX “Seoul Design Festival 2025”', work: ['E1001 — LUNARIS', 'E1001 — LUNARIS'] },
  { date: '2025.07', ko: '제11회 광주디자인비엔날레 특별전', en: '11th Gwangju Design Biennale — Special Exhibition', work: ['우리 하늘만큼 땅만큼', 'As Much as the Sky and the Earth'] },
  { date: '2024.11', ko: '오사카 홍익대학교 한일 교류전', en: 'Hongik Korea–Japan Exchange Exhibition, Osaka', work: ['Identity Camouflager', 'Identity Camouflager'] },
  { date: '2024.10', ko: 'DDP Seoul Design 2024 “Whispers of Tomorrow”', en: 'DDP Seoul Design 2024 “Whispers of Tomorrow”', work: ['Identity Camouflager', 'Identity Camouflager'] },
  { date: '2024.09', ko: '홍익대학교 산업디자인과 소모임 DSI 여름전시', en: 'DSI Summer Exhibition, Hongik Industrial Design', work: ['“Trace Cluster” — Doya', '“Trace Cluster” — Doya'] },
  { date: '2024.09', ko: '홍익대학교 시오리 전시 “Undisplayable”', en: 'Siori, Hongik — “Undisplayable”', work: ['개인작 ‘나는 누구인가’', 'Solo work ‘Who Am I’'] },
  { date: '2024.07', ko: 'BKID 홍익대학교 전시 “7 Whispers of Tomorrow”', en: 'BKID, Hongik — “7 Whispers of Tomorrow”', work: ['Identity Camouflager', 'Identity Camouflager'] },
  { date: '2024.01', ko: '홍익대학교 시오리 전시 “Unknown”', en: 'Siori, Hongik — “Unknown”', work: ['개인작 ‘욕망과 탐욕’', 'Solo work ‘Desire and Greed’'] },
];

// The business card (from the Figma file) as one large card that leans toward the pointer and turns over on a click
// (or Enter / Space): the name on the front, the contact details on the back. There the printed phone, email and
// Instagram copy themselves to the clipboard when clicked (with a small "Copied" note), and the site is a link.
const CARD_COPY: { text: string; label: string; box: React.CSSProperties }[] = [
  { text: '010-2380-9280', label: 'Copy phone number 010-2380-9280', box: {left:'57.89%',top:'48.80%',width:'19.00%',height:'5.00%'} },
  { text: 'ljwoong1104@gmail.com', label: 'Copy email ljwoong1104@gmail.com', box: {left:'42.11%',top:'54.80%',width:'23.33%',height:'5.00%'} },
  { text: '@now_y_es', label: 'Copy Instagram @now_y_es', box: {left:'65.89%',top:'54.80%',width:'11.00%',height:'5.00%'} },
];
const CARD_SITE: React.CSSProperties = {left:'47.00%',top:'60.80%',width:'9.78%',height:'5.00%'};
const copyText = async (text: string) => {
  try { await navigator.clipboard.writeText(text); return; } catch { /* fall back below */ }
  const area = document.createElement('textarea');
  area.value = text; area.style.position = 'fixed'; area.style.opacity = '0';
  document.body.appendChild(area); area.select(); document.execCommand('copy'); area.remove();
};
function BusinessCards() {
  const [turned, setTurned] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const t = useT();
  const copy = async (text: string) => {
    await copyText(text);
    setCopied(text);
    window.setTimeout(() => setCopied(c => (c === text ? null : c)), 1400);
  };
  const cardRef = useRef<HTMLDivElement>(null);
  const preview = useRef<AbortController | null>(null);
  const takeControl = () => preview.current?.abort();
  useEffect(() => {
    const el = cardRef.current!;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;
    const controller = new AbortController();
    preview.current = controller;
    const timers: number[] = [];
    const after = (ms: number, run: () => void) => timers.push(window.setTimeout(run, ms));
    const stop = () => controller.abort();
    controller.signal.addEventListener('abort', () => {
      timers.forEach(id => window.clearTimeout(id));
      el.classList.remove('is-previewing');
      preview.current = null;
    }, { once: true });
    motion.addEventListener('change', stop, { signal: controller.signal });
    // Wait for both faces so a cold load never flips to blank paper.
    Promise.all(Array.from(el.querySelectorAll('img'), img => img.decode())).then(() => {
      if (controller.signal.aborted) return;
      after(360, () => el.classList.add('is-previewing'));
      after(830, () => setTurned(true));
      after(2480, () => setTurned(false));
      after(2780, stop);
    }).catch(stop);
    return stop;
  }, []);
  const lean = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const el = cardRef.current!, r = el.getBoundingClientRect();
    el.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 10).toFixed(2) + 'deg');
    el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 14).toFixed(2) + 'deg');
  };
  const rest = () => { cardRef.current?.style.removeProperty('--rx'); cardRef.current?.style.removeProperty('--ry'); };
  const turn = (e: React.MouseEvent) => { if (!(e.target as HTMLElement).closest('a, button')) setTurned(v => !v); };
  return <div id="contact" className={'about-card' + (turned ? ' is-turned' : '')} ref={cardRef} role="button" tabIndex={0}
    aria-label={turned ? 'Business card, contact side. Activate to turn to the front.' : 'Business card. Activate to turn over for contact details.'}
    aria-pressed={turned} onPointerMove={lean} onPointerLeave={rest} onClick={turn}
    onPointerDown={takeControl} onFocus={takeControl} onClickCapture={takeControl}
    onKeyDown={e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) { e.preventDefault(); setTurned(v => !v); } }}>
    <div className="about-card-tilt"><div className="about-card-inner">
      <div className="about-card-face about-card-front"><img src="/about/card-front.png" alt="Jaydne.L — Industrial designer" draggable={false} /></div>
      <div className="about-card-face about-card-back">
        <img src="/about/card-back.png" alt="Jaewoong Lee — +82 010-2380-9280, ljwoong1104@gmail.com, @now_y_es, jaydne.xyz" draggable={false} />
        {CARD_COPY.map(c => <button type="button" key={c.text} className="about-card-copy" aria-label={c.label} style={c.box} tabIndex={turned ? 0 : -1}
          onClick={() => copy(c.text)}>{copied === c.text && <span className="about-card-copied" role="status">{t('복사됨', 'Copied')}</span>}</button>)}
        <a href="https://jaydne.xyz" aria-label="jaydne.xyz" style={CARD_SITE} tabIndex={turned ? 0 : -1} target="_blank" rel="noopener noreferrer" />
      </div>
    </div></div>
  </div>;
}

// Each section is a dial, after a rotary picker: an arc on the left with a dot per entry and the entries' numbers set
// around it, turned to follow the curve. The entry at the arc's midpoint comes forward as a large number with its
// title and details beside it. Turn it with the wheel / trackpad or an up/down swipe on its number and title band, the arrow keys, or a click on a
// number. Once the dial reaches either end, the wheel scrolls the page again.
function CvDial({ title, entries }: { title: string; entries: Entry[] }) {
  const t = useT();
  const stageRef = useRef<HTMLDivElement>(null);
  const arcRef = useRef<SVGCircleElement>(null);
  const numRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const infoRefs = useRef<(HTMLDivElement | null)[]>([]);
  const target = useRef(0);
  const [active, setActive] = useState(0);
  const last = entries.length - 1;
  const go = (i: number) => { target.current = Math.max(0, Math.min(last, i)); };

  useEffect(() => {
    const stage = stageRef.current!;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let offset = 0, frame = 0, shown = 0;
    // the part of the stage that turns the dial: the band holding the large number and its title, right of the arc
    let zone = { left: 0, top: 0, bottom: 0 };
    const paint = () => {
      const w = stage.clientWidth, h = stage.clientHeight;
      const R = w * .55, arcX = w * .44, gap = w * .045, step = 34 * Math.PI / 180;
      const base = Math.max(16, Math.min(22, w * .05)), big = 2.3;
      const cx = arcX - R, cy = h * .45;
      stage.style.setProperty('--detail-x', (arcX + gap) + 'px');
      stage.style.setProperty('--title-y', cy + 'px');
      stage.style.setProperty('--title-w', (arcX - 24) + 'px');
      const infoW = w - arcX - gap - 12, infoDrop = base * big * .62;
      zone = { left: arcX - 28, top: cy - base * big * .7 - 20, bottom: cy + infoDrop + 110 };
      stage.style.setProperty('--num-size', base + 'px');
      const arc = arcRef.current!;
      arc.setAttribute('cx', String(cx)); arc.setAttribute('cy', String(cy)); arc.setAttribute('r', String(R));
      entries.forEach((_, i) => {
        const d = i - offset, a = d * step, ad = Math.abs(d);
        const num = numRefs.current[i], dot = dotRefs.current[i], info = infoRefs.current[i];
        if (!num || !dot || !info) return;
        const k = Math.max(0, 1 - ad);
        const scale = 1 + (big - 1) * k;
        const x = cx + (R + gap) * Math.cos(a), y = cy + (R + gap) * Math.sin(a);
        num.style.transform = `translate(${x}px, ${y}px) rotate(${a}rad) translateY(-50%) scale(${scale})`;
        num.style.color = k > .5 ? '#111' : '#cfcfcb';
        num.style.opacity = String(ad > 3.4 ? 0 : ad > 2.6 ? 1 - (ad - 2.6) / .8 : 1);
        num.style.visibility = ad > 3.6 ? 'hidden' : 'visible';
        // the title and details ride with their number around the arc, fading as they leave the midpoint
        info.style.width = infoW + 'px';
        info.style.transform = `translate(${x}px, ${y}px) rotate(${a}rad) translateY(${infoDrop}px)`;
        info.style.opacity = String(Math.max(0, 1 - ad * 1.1));
        info.style.visibility = ad > .95 ? 'hidden' : 'visible';
        dot.style.transform = `translate(${cx + R * Math.cos(a)}px, ${cy + R * Math.sin(a)}px) translate(-50%, -50%) scale(${1 + k * .6})`;
        dot.style.opacity = String(ad > 3.4 ? 0 : .35 + .65 * k);
      });
    };
    const tick = () => {
      const diff = target.current - offset;
      offset = reduced || Math.abs(diff) < .002 ? target.current : offset + diff * .14;
      const nearest = Math.round(offset);
      if (nearest !== shown) { shown = nearest; setActive(nearest); }
      paint();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // wheel / trackpad: step one entry per notch; past either end let the page scroll on
    // One entry per gesture. A trackpad swipe sends a long tail of shrinking (inertia) events, so after a step the
    // rest of that gesture is ignored; a new gesture starts after a short pause or when the deltas grow again
    // (a fresh push), which a mouse wheel's separate notches also count as.
    let acc = 0, stepped = false, lastTime = 0, lastMag = 0;
    const inZone = (x: number, y: number) => { const r = stage.getBoundingClientRect(); x = (x - r.left) * stage.clientWidth / r.width; y = (y - r.top) * stage.clientHeight / r.height;
      return x >= zone.left && y >= zone.top && y <= zone.bottom; };
    const wheel = (e: WheelEvent) => {
      if (!inZone(e.clientX, e.clientY)) return;
      const now = performance.now(), mag = Math.abs(e.deltaY);
      const fresh = now - lastTime > 180 || mag > lastMag * 1.6 + 4;
      lastTime = now; lastMag = mag;
      if (fresh) { stepped = false; acc = 0; }
      const dir = Math.sign(e.deltaY);
      const next = target.current + dir;
      if (!dir || next < 0 || next > last) { if (!stepped) acc = 0; else e.preventDefault(); return; }
      e.preventDefault();
      if (stepped) return;
      acc += e.deltaY;
      if (Math.abs(acc) >= 30) { target.current = next; acc = 0; stepped = true; }
    };
    stage.addEventListener('wheel', wheel, { passive: false });

    // touch: an up/down swipe anywhere on the dial turns it (swipe up = next), one entry per ~48px, like the wheel.
    // At either end, a swipe that would go past it is left to the browser so the page scrolls on. The decision is
    // made on the first move of each touch, while the browser still lets us cancel it.
    let ty = 0, mode: '' | 'dial' | 'page' = '';
    const tstart = (e: TouchEvent) => { ty = e.touches[0].clientY; mode = inZone(e.touches[0].clientX, ty) ? '' : 'page'; };
    const tmove = (e: TouchEvent) => {
      if (e.touches.length > 1 || mode === 'page') return;
      const dy = e.touches[0].clientY - ty;
      if (!mode) {
        if (Math.abs(dy) < 4) { e.preventDefault(); return; }
        const next = target.current - Math.sign(dy);
        mode = next < 0 || next > last ? 'page' : 'dial';
        if (mode === 'page') return;
      }
      e.preventDefault();
      if (Math.abs(dy) >= 48) { go(target.current - Math.sign(dy)); ty = e.touches[0].clientY; }
    };
    stage.addEventListener('touchstart', tstart, { passive: true });
    stage.addEventListener('touchmove', tmove, { passive: false });
    return () => { cancelAnimationFrame(frame); stage.removeEventListener('wheel', wheel);
      stage.removeEventListener('touchstart', tstart); stage.removeEventListener('touchmove', tmove); };
  }, [entries, last]);


  const entry = entries[active];
  return <section className="about-dial" aria-label={title}>
    <div className="about-dial-stage" ref={stageRef} tabIndex={0} aria-label={title + ' — use the arrow keys to turn'}
      onKeyDown={e => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') { e.preventDefault(); go(target.current + 1); }
        if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') { e.preventDefault(); go(target.current - 1); } }}>
      <h2>{title}</h2>
      <svg className="about-dial-arc" aria-hidden="true"><circle ref={arcRef} /></svg>
      {entries.map((e, i) => <span key={'d' + i} className="about-dial-dot" ref={el => { dotRefs.current[i] = el; }} />)}
      {entries.map((e, i) => <button type="button" key={'n' + i} className={'about-dial-num' + (i === active ? ' is-active' : '')}
        ref={el => { numRefs.current[i] = el; }} onClick={() => go(i)} tabIndex={-1}
        aria-label={e.date.slice(0, 4) + ' ' + t(e.ko, e.en)}>{String(i + 1).padStart(2, '0')}</button>)}
      {entries.map((e, i) => <div key={'i' + i} className="about-dial-detail" aria-hidden={i !== active} ref={el => { infoRefs.current[i] = el; }}>
        <strong>{t(e.ko, e.en)}</strong>
        <span>{e.date.slice(0, 4)}{e.work ? ' — ' + t(...e.work) : ''}</span>
      </div>)}
      <p className="sr-only" aria-live="polite">{t(entry.ko, entry.en)}, {entry.date.slice(0, 4)}</p>
    </div>
  </section>;
}

export default function About() {
  const [contactOpen, setContactOpen] = useState(false);
  const location = useLocation();
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location.hash]);

  return <SiteShell active="about">
    <main className="about-page">
      <section className="about-opening">
        <h1 className="sr-only">Lee Jae Woong — Industrial Designer</h1>
        <BusinessCards />
      </section>
      <div className="about-cv">
        <CvDial title="Collaborate" entries={collaboration} />
        <CvDial title="Exhibition" entries={exhibition} />
        <CvDial title="Experience" entries={experience} />
      </div>
      <footer className="about-bottom"><Link to="/">LJ .W</Link><span className="about-bottom-name"><button type="button" onClick={() => setContactOpen(true)}>Contact / Admin ↗︎</button>Lee Jae Woong</span><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑︎</button></footer>
    </main>
    <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} dark={false} />
  </SiteShell>;
}
