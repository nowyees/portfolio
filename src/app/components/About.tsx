import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import SiteShell from './SiteShell';
import ContactDialog from './ContactDialog';
import { useT } from '../../lib/i18n';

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

// The two sides of the business card (from the Figma file), lying one over the other at a slight angle. They lean
// toward the pointer, and a click (or Enter) brings the one underneath to the top. The contact side keeps live links
// over its printed phone, email, Instagram and site.
const CARD_LINKS: { href: string; label: string; box: React.CSSProperties }[] = [
  { href: 'tel:+821023809280', label: 'Call 010-2380-9280', box: {left:'57.89%',top:'48.80%',width:'19.00%',height:'5.00%'} },
  { href: 'mailto:ljwoong1104@gmail.com', label: 'Email ljwoong1104@gmail.com', box: {left:'42.11%',top:'54.80%',width:'23.33%',height:'5.00%'} },
  { href: 'https://instagram.com/now_y_es', label: 'Instagram @now_y_es', box: {left:'65.89%',top:'54.80%',width:'11.00%',height:'5.00%'} },
  { href: 'https://jaydne.xyz', label: 'jaydne.xyz', box: {left:'47.00%',top:'60.80%',width:'9.78%',height:'5.00%'} },
];
function BusinessCards() {
  const [contactOnTop, setContactOnTop] = useState(false);
  const stackRef = useRef<HTMLDivElement>(null);
  const lean = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const el = stackRef.current!, r = el.getBoundingClientRect();
    el.style.setProperty('--rx', ((.5 - (e.clientY - r.top) / r.height) * 14).toFixed(2) + 'deg');
    el.style.setProperty('--ry', (((e.clientX - r.left) / r.width - .5) * 18).toFixed(2) + 'deg');
  };
  const rest = () => { stackRef.current?.style.removeProperty('--rx'); stackRef.current?.style.removeProperty('--ry'); };
  const swap = () => setContactOnTop(v => !v);
  return <div id="contact" className={'about-cards' + (contactOnTop ? ' is-flipped' : '')} ref={stackRef}
    onPointerMove={lean} onPointerLeave={rest}>
    <div className="about-card about-card-back" onClick={contactOnTop ? undefined : swap}>
      <img src="/about/card-back.png" alt="Jaewoong Lee — +82 010-2380-9280, ljwoong1104@gmail.com, @now_y_es, jaydne.xyz" draggable={false} />
      {CARD_LINKS.map(l => <a key={l.href} href={l.href} aria-label={l.label} style={l.box} tabIndex={contactOnTop ? 0 : -1}
        {...(l.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} />)}
    </div>
    <div className="about-card about-card-front" onClick={contactOnTop ? swap : undefined}>
      <img src="/about/card-front.png" alt="Jaydne.L — Industrial designer" draggable={false} />
    </div>
    <button type="button" className="about-cards-flip" onClick={swap}>{contactOnTop ? '← Front' : 'Contact →'}</button>
  </div>;
}

// px per entry in the wheel (64 on phones, set in CSS)
const rowHeight = (list: HTMLElement) => (list.firstElementChild as HTMLElement | null)?.offsetHeight || 72;

// Each section is a column: its name on top, the entries as a wheel beneath it. Scroll (or swipe, or use the arrow
// keys) and the entry at the centre comes forward, its neighbours shrinking and fading above and below.
function CvWheel({ title, entries }: { title: string; entries: Entry[] }) {
  const t = useT();
  const listRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const list = listRef.current!;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const offset = list.scrollTop / rowHeight(list);
      Array.from(list.children).forEach((row, i) => {
        const d = Math.min(Math.abs(i - offset), 2);
        const el = row as HTMLElement;
        el.style.opacity = String(1 - d * .38);
        el.style.transform = 'scale(' + (1 - d * .16) + ')';
      });
      setActive(Math.max(0, Math.min(entries.length - 1, Math.round(offset))));
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(paint); };
    paint();
    list.addEventListener('scroll', request, { passive: true });
    return () => { cancelAnimationFrame(frame); list.removeEventListener('scroll', request); };
  }, [entries.length]);
  const go = (i: number) => listRef.current?.scrollTo({ top: i * rowHeight(listRef.current),
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  return <section className="about-wheel" aria-label={title}>
    <header className="about-wheel-head">
      <h2>{title}</h2>
      <span className="about-wheel-count" aria-hidden="true">{String(active + 1).padStart(2, '0')} / {String(entries.length).padStart(2, '0')}</span>
    </header>
    <div className="about-wheel-window">
      <div className="about-wheel-list" ref={listRef} tabIndex={0} role="list" aria-label={title + ' — scroll to browse'}>
        {entries.map((entry, i) => <div role="listitem" key={entry.date + entry.en} className={'about-wheel-row' + (i === active ? ' is-active' : '')}
          onClick={() => go(i)}>
          <span className="about-cv-year">{entry.date.slice(0, 4)}</span>
          <span className="about-cv-text">{t(entry.ko, entry.en)}{entry.work && <small>{t(...entry.work)}</small>}</span>
        </div>)}
      </div>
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
        <h1 aria-label="Exploring the space between objects, people and the stories that connect them.">
          <span aria-hidden="true">Exploring the space between</span>
          <span aria-hidden="true"><i className="about-pill" />objects, people and the</span>
          <span aria-hidden="true">stories that connect them<span className="about-arrow"><i /><svg viewBox="0 0 16 24"><path d="M3.5 1.2C5.6 6.8 9 10.5 14.6 12C9 13.5 5.6 17.2 3.5 22.8" /></svg></span></span>
        </h1>
        <BusinessCards />
      </section>
      <div className="about-cv">
        <CvWheel title="Collaborate" entries={collaboration} />
        <CvWheel title="Exhibition" entries={exhibition} />
        <CvWheel title="Experience" entries={experience} />
      </div>
      <footer className="about-bottom"><Link to="/">LJ .W</Link><span className="about-bottom-name"><button type="button" onClick={() => setContactOpen(true)}>Contact / Admin ↗︎</button>Lee Jae Woong</span><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑︎</button></footer>
    </main>
    <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} dark={false} />
  </SiteShell>;
}
