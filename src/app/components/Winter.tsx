import { createPortal } from 'react-dom';
import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import './winter.css';

const seasonStart = Date.parse('2026-12-15T00:00:00+09:00');
const seasonEnd = Date.parse('2026-12-26T00:00:00+09:00');

function inSeason() {
  const now = Date.now();
  return now >= seasonStart && now < seasonEnd;
}

const Season = createContext(false);
export const useWinter = () => useContext(Season);

export function WinterLayout() {
  const { pathname, search } = useLocation();
  const [season, setSeason] = useState(inSeason);
  const [override, setOverride] = useState(() => new URLSearchParams(search).get('winter'));
  useEffect(() => {
    const mode = new URLSearchParams(search).get('winter');
    if (mode === 'on' || mode === 'off') setOverride(mode);
  }, [search]);
  useEffect(() => {
    let timer: number;
    function syncSeason() {
      window.clearTimeout(timer);
      setSeason(inSeason());
      const now = Date.now();
      const next = now < seasonStart ? seasonStart : seasonEnd;
      if (now < next) timer = window.setTimeout(syncSeason, Math.min(next - now, 2147483647));
    }
    syncSeason();
    document.addEventListener('visibilitychange', syncSeason);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', syncSeason);
    };
  }, []);
  const active = (override === 'on' || (override !== 'off' && season))
    && !/^\/(admin|drafts)(\/|$)/i.test(pathname);
  return <Season.Provider value={active}>
    <Outlet />
    {active && !/^\/project\//i.test(pathname) && <Snow />}
    {active && <WinterMusic />}
  </Season.Provider>;
}

function WinterMusic() {
  const ref = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    const audio = ref.current!;
    audio.volume = .32;
    const start = (event: Event) => {
      if (event.target instanceof Element && event.target.closest('.winter-music')) return;
      void audio.play().catch(() => setPlaying(false));
    };
    let active = true;
    void audio.play().catch(error => {
      if (active && error.name === 'NotAllowedError') {
        window.addEventListener('click', start, { once: true, capture: true });
      }
    });
    return () => {
      active = false;
      window.removeEventListener('click', start, true);
      audio.pause();
    };
  }, []);
  const label = playing ? 'Pause December Orbit' : 'Play December Orbit';
  return createPortal(<>
    <audio ref={ref} src="/december-orbit.mp3" loop preload="metadata"
      onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
      onWaiting={() => setPlaying(false)} onError={() => setPlaying(false)} />
    <button className="winter-music" type="button" aria-label={label} title={label} data-playing={playing}
      onClick={() => {
        const audio = ref.current!;
        if (audio.paused) void audio.play().catch(() => setPlaying(false));
        else audio.pause();
      }}>
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor">
        {[6, 11, 8, 14, 7].map((height, i) => (
          <g key={i} style={{ '--step': Math.abs(i - 2), '--peak': height / 14 } as React.CSSProperties}>
            <rect x={1.3 + i * 3} y="1" width="1.4" height="14" />
          </g>
        ))}
        {[2,5,8,11,14].map(x => <circle key={x} cx={x} cy="8" r=".7" />)}
      </svg>
    </button>
  </>, document.body);
}

function Snow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current!, ctx = el.getContext('2d')!;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0, dead = false;
    function setup() {
      if (dead) return;
      cancelAnimationFrame(frame);
      const W = el.clientWidth, H = el.clientHeight, d = Math.min(devicePixelRatio,2);
      el.width = W*d; el.height = H*d; ctx.scale(d,d);
      const flakes = Array.from({length:Math.round(Math.min(W*H/8900,160))},()=>({
        x:Math.random()*W,y:Math.random()*H,r:.5+Math.random()*1.45,phase:Math.random()*6.28
      }));
      let last = 0;
      function draw(t:number) {
        if (!media.matches) frame = requestAnimationFrame(draw);
        if (last && t-last<32) return;
        const dt = Math.min(.06,(t-last)/1000); last=t;
        ctx.clearRect(0,0,W,H);
        for(const f of flakes) {
          const dy=dt*(17+f.r*17);
          f.y+=dy; f.x+=dt*12*Math.sin(t*.0009+f.phase);
          if(f.y>H){f.y=-4;f.x=Math.random()*W;}
          ctx.fillStyle='rgba(20,20,20,'+(.12+f.r*.22)+')';
          ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();
        }
      }
      draw(0);
    }
    const observer=new ResizeObserver(setup);observer.observe(el);
    media.addEventListener('change',setup);
    return ()=>{dead=true;observer.disconnect();cancelAnimationFrame(frame);media.removeEventListener('change',setup);};
  },[]);
  return createPortal(<canvas aria-hidden="true" ref={canvas} className="winter-snow"/>,document.body);
}

export function Winter() {
  return <>
    <div className="winter-tray" aria-hidden="true">
      <img src="/winter-tray.png" alt="" draggable={false} />
    </div>
    <svg className="winter-star" viewBox="-24 -24 48 48" aria-hidden="true">
      <path fill="currentColor" d="M0-24 2-5 15-15 5-2 24 0 5 2 15 15 2 5 0 24 -2 5 -15 15 -5 2 -24 0 -5-2 -15-15 -2-5Z"/>
    </svg>
  </>;
}
