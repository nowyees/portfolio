import React, { useEffect, useState } from 'react';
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

// Each section: its name in the left column, then one row per entry — year, what it was, and the work shown (if any)
// in grey beneath. Left-aligned sans so Korean and English sit equally well.
function CvList({ title, entries }: { title: string; entries: Entry[] }) {
  const t = useT();
  return <section className="about-cv-block" aria-label={title}>
    <h2>{title}</h2>
    <ul>{entries.map(entry => <li key={entry.date + entry.en}>
      <span className="about-cv-year">{entry.date.slice(0, 4)}</span>
      <span className="about-cv-text">{t(entry.ko, entry.en)}{entry.work && <small>{t(...entry.work)}</small>}</span>
    </li>)}</ul>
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
          <span aria-hidden="true">stories that connect them<span className="about-arrow"><i /><svg viewBox="0 0 16 24"><path d="M16 12C11 10.8 7.6 7.4 6 2L3 3.2C4.4 7.4 6.6 9.6 8.6 10.4H0v3.2h8.6C6.6 14.4 4.4 16.6 3 20.8L6 22C7.6 16.6 11 13.2 16 12Z" /></svg></span></span>
        </h1>
        <p>Lee Jae Woong — Industrial Designer</p>
        <div id="contact" className="about-opening-contact"><a href="mailto:ljwoong1104@gmail.com">ljwoong1104@gmail.com</a><a href="tel:+821023809280">010-2380-9280</a><a href="https://instagram.com/now_y_es" target="_blank" rel="noopener noreferrer">Instagram ↗︎</a></div>
      </section>
      <div className="about-cv">
        <CvList title="Collaboration" entries={collaboration} />
        <CvList title="Exhibition" entries={exhibition} />
        <CvList title="Experience" entries={experience} />
      </div>
      <footer className="about-bottom"><Link to="/">LJ .W</Link><span className="about-bottom-name"><button type="button" onClick={() => setContactOpen(true)}>Contact / Admin ↗︎</button>Lee Jae Woong</span><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑︎</button></footer>
    </main>
    <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} dark={false} />
  </SiteShell>;
}
