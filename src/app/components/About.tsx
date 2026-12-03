import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';
import SiteShell from './SiteShell';
import ContactDialog from './ContactDialog';
import { useT } from '../../lib/i18n';

// The résumé (2026.11): each entry is [date, Korean, English], with an optional work shown beneath it.
type Entry = { date: string; ko: string; en: string; work?: [string, string] };
const collaboration: Entry[] = [
  { date: '2026', ko: 'Hyundai 미래 홈 로보틱스 프로젝트', en: 'Hyundai — Future Home Robotics' },
  { date: '2026', ko: '롯데 ‘2026 롯데 디자인 전략회의’ 로봇 프로젝트', en: 'Lotte — Robot for the 2026 Lotte Design Strategy Meeting' },
  { date: '2026', ko: '청와대 ‘CHANGE’ 프로젝트', en: 'Cheong Wa Dae — ‘CHANGE’' },
  { date: '2025', ko: 'Hyundai AI for Design UX 프로젝트', en: 'Hyundai — AI for Design UX' },
  { date: '2025', ko: 'LG전자 ‘미래 홈스크린’ 프로젝트', en: 'LG Electronics — Future Home Screen' },
  { date: '2024', ko: 'NAVER × APPLE Vision Pro 앱 프로젝트', en: 'NAVER × Apple — Vision Pro app' },
  { date: '2024', ko: '수원 소방청 폐소방복 리사이클링 프로젝트', en: 'Suwon Fire Department — Recycling retired turnout gear' },
  { date: '2024', ko: 'Volkswagen 미래 전기차 충전소 디자인 프로젝트', en: 'Volkswagen — Future EV charging station' },
];
const experience: Entry[] = [
  { date: '2026.10', ko: 'Hyundai ZER01NE 이그나이트', en: 'Hyundai ZER01NE Ignite' },
  { date: '2026.08', ko: '롯데 ‘Creative Board’ AI 컨퍼런스 강의요원', en: 'Lotte ‘Creative Board’ AI conference — teaching staff' },
  { date: '2025.06', ko: 'Spheri; Philips 공기청정기 프로젝트', en: 'Spheri; Philips air purifier project' },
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

function CvList({ title, entries }: { title: string; entries: Entry[] }) {
  const t = useT();
  return <section className="about-cv-block" aria-label={title}>
    <h2>{title}</h2>
    <ol>{entries.map(entry => <li key={entry.date + entry.en}>
      <span className="about-cv-date">{entry.date}</span>
      <span className="about-cv-text">{t(entry.ko, entry.en)}{entry.work && <em>{t(...entry.work)}</em>}</span>
    </li>)}</ol>
  </section>;
}

export default function About() {
  const [contactOpen, setContactOpen] = useState(false);
  const location = useLocation();
  const t = useT();
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [location.hash]);

  const contact = <>
    <a href="mailto:ljwoong1104@gmail.com">ljwoong1104@gmail.com</a>
    <a href="tel:+821023809280">010-2380-9280</a>
    <a href="https://instagram.com/now_y_es" target="_blank" rel="noopener noreferrer">Instagram @now_y_es ↗︎</a>
  </>;

  return <SiteShell active="about">
    <main className="about-page">
      <section className="about-opening">
        <h1>Exploring the space between<br />objects, people and the<br />stories that connect them.</h1>
        <p>Lee Jae Woong — Design Engineer</p>
      </section>

      <section className="about-profile" aria-label="Profile">
        <div className="about-profile-name">
          <h2>Jaewoong Lee <span lang="ko">이재웅</span></h2>
          <p>{t('홍익대학교 미술대학 산업디자인과 (2026 졸업)', 'Industrial Design, Hongik University (2026)')}</p>
        </div>
        <div className="about-profile-contact">{contact}</div>
        <dl className="about-profile-skills">
          <div><dt>Design</dt><dd>Product · Robotics · Wearable · Design Engineering · 3D · Image Making</dd></div>
          <div><dt>AI</dt><dd>ComfyUI · Vibe Coding · Node Modeling</dd></div>
          <div><dt>Tool</dt><dd>Rhino · Adobe Ps Ai Pr Ae · KeyShot · Blender · Arduino</dd></div>
        </dl>
      </section>

      <div className="about-cv">
        <div className="about-cv-col">
          <CvList title="Collaboration" entries={collaboration} />
          <CvList title="Experience" entries={experience} />
        </div>
        <div className="about-cv-col">
          <CvList title="Exhibition" entries={exhibition} />
          <section className="about-cv-block" aria-label="Press">
            <h2>Selected Press</h2>
            <ol><li><span className="about-cv-date">2025.12</span><span className="about-cv-text">
              <a href="https://www.dezeen.com/2025/12/15/wearable-device-for-sensory-problems-among-projects-from-hongik-university/" target="_blank" rel="noopener noreferrer">Dezeen ↗︎</a><em>LUNARIS</em>
            </span></li></ol>
          </section>
        </div>
      </div>

      <section id="contact" className="about-contact-section">
        <h2>Contact</h2>
        <div className="about-contact">{contact}<button type="button" onClick={() => setContactOpen(true)}>Contact / Admin ↗︎</button></div>
      </section>
      <footer className="about-bottom"><Link to="/">LJ .W</Link><span>Lee Jae Woong</span><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top ↑︎</button></footer>
    </main>
    <ContactDialog open={contactOpen} onClose={() => setContactOpen(false)} dark={false} />
  </SiteShell>;
}
