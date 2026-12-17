import React, { useEffect, useMemo, useRef, useState } from 'react';
import { localize, useLang } from '../../lib/i18n';
import { PIN_STEP, pinnedStepIndex } from '../../lib/pinnedSteps';
import type { ProjectStory as Story, StoryClip, StoryImage, StoryRow, StorySection, StoryText } from '../../lib/projectStories';

type Film = { url: string; poster?: string };
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad = (n: number) => String(n).padStart(2, '0');
const content = { gridColumn: '3 / 13' };
const ratioOf = (image: StoryImage) => image.video ? image.video.w / image.video.h : (image.frame?.w || image.w) / (image.frame?.h || image.h);

function MotionImage({ clip, active }: { clip: StoryClip; active: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const intent = useRef<'auto' | 'play' | 'pause'>('auto');
  const syncRef = useRef<() => void>(() => {});
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, disposed = false;
    const sync = () => {
      const allowed = active && visible && !document.hidden && intent.current !== 'pause'
        && (intent.current === 'play' || !motion.matches);
      if (allowed) {
        video.play().then(() => { if (disposed) video.pause(); }).catch(() => {});
      } else video.pause();
    };
    syncRef.current = sync;
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .25; sync();
    }, { threshold: [0, .25] });
    observer.observe(video);
    motion.addEventListener('change', sync); document.addEventListener('visibilitychange', sync);
    video.addEventListener('canplay', sync);
    return () => {
      disposed = true; observer.disconnect(); video.pause(); syncRef.current = () => {};
      motion.removeEventListener('change', sync); document.removeEventListener('visibilitychange', sync);
      video.removeEventListener('canplay', sync);
    };
  }, [clip.src, active, failed]);
  if (failed) return <img src={clip.poster} alt={clip.caption} width={clip.w} height={clip.h} />;
  return <>
    <video ref={ref} src={clip.src} poster={clip.poster} width={clip.w} height={clip.h}
      muted loop playsInline preload="none" aria-label={clip.caption}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
    {clip.guide && <div className="story-reaction-guide"><div>
      {clip.guide.icon && <img src={clip.guide.icon} alt="" />}
      <p>{clip.guide.sub}</p><p>{clip.guide.title}</p>
    </div></div>}
    <button className={'story-motion-toggle' + (playing ? ' is-playing' : '')} type="button" tabIndex={active ? 0 : -1}
      aria-label={`${clip.caption} — ${playing ? 'Pause' : 'Play'}`} onClick={() => {
        intent.current = playing ? 'pause' : 'play'; syncRef.current();
      }}><span aria-hidden="true" /></button>
  </>;
}

function Figure({ image, alt, priority = false, delay = 0, drift = false, revealed = false, active = true, style,
  sizes = '(max-width: 900px) calc(100vw - 36px), 78vw' }:
  { image: StoryImage; alt: string; priority?: boolean; sizes?: string; delay?: number;
    drift?: boolean; revealed?: boolean; active?: boolean; style?: React.CSSProperties }) {
  return <figure className="story-figure" style={{ flex: `${ratioOf(image)} 1 0`, ...style }}>
    <div className={'story-media' + (revealed ? ' is-in' : '')}
      style={{ aspectRatio: String(ratioOf(image)), transitionDelay: `${delay}s` }}>
      <div className="story-reveal-zoom"><div className={'story-image-plane' + (drift ? ' has-drift' : '')}>
        {image.video ? <MotionImage clip={image.video} active={active} /> : <img draggable={false}
        src={image.src} srcSet={image.srcSet} sizes={image.srcSet ? sizes : undefined}
        alt={alt} width={image.w} height={image.h} style={image.focus ? { objectPosition:image.focus } : undefined} loading={priority ? 'eager' : 'lazy'}
        decoding="async" />}
      </div></div>
    </div>
    {image.caption && <figcaption className="story-rv">{image.caption}</figcaption>}
  </figure>;
}

function Row({ row, alt }: { row: StoryRow; alt: string }) {
  const span = row.span || 10, start = row.align === 'end' ? 13 - span : 3;
  return <div className={'story-row' + (row.images.length > 1 ? ' is-multiple' : '')}
    style={{ gridColumn: `${start} / ${start + span}`, gridRow: row.line }}>
    {row.images.map((image, i) => <Figure key={image.src} image={image} delay={i * .1}
      alt={image.caption || `${alt} — ${i + 1}`}
      sizes={`(max-width: 900px) ${row.images.length > 1 ? '46vw' : '92vw'}, ${Math.round(span / 12 * 100 / row.images.length)}vw`} />)}
  </div>;
}

function Copy({ text, chapter }: { text: StoryText; chapter: string }) {
  const showTitle = text.title.toLowerCase() !== chapter.toLowerCase();
  return <div className={'story-copy' + (!showTitle ? ' is-caption' : '')}>
    {showTitle && <h3 className="story-rv">{text.title}</h3>}
    <p className="story-rv">{text.body}</p>
  </div>;
}

// Plays a muted video while at least a quarter of it is on screen and pauses it once it leaves (or the tab is hidden).
// A visitor's own pause is kept until they press play again.
function useAutoPlay(videoRef: React.RefObject<HTMLVideoElement | null>, key: string) {
  useEffect(() => {
    const video = videoRef.current!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false, userPaused = false, automaticPause = false;
    const sync = () => {
      if (visible && !motion.matches && !userPaused && !document.hidden) {
        video.play().catch(() => { /* Native controls remain available if autoplay is blocked. */ });
      } else if (!video.paused) {
        automaticPause = true; video.pause();
      }
    };
    const onPause = () => {
      if (!automaticPause && visible && !document.hidden) userPaused = true;
      automaticPause = false;
    };
    const onPlay = () => { userPaused = false; };
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting && entry.intersectionRatio >= .25; sync(); }, { threshold: [0, .25] });
    observer.observe(video);
    video.addEventListener('pause', onPause); video.addEventListener('play', onPlay);
    motion.addEventListener('change', sync); document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect(); motion.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      video.removeEventListener('pause', onPause); video.removeEventListener('play', onPlay);
      video.pause();
    };
  }, [key]);
}

function BackgroundClip({ clip }: { clip: StoryClip }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useAutoPlay(videoRef, clip.src);
  return <figure className="story-reference-clip">
    <video ref={videoRef} src={clip.src} poster={clip.poster} width={clip.w} height={clip.h}
      muted loop playsInline controls preload="none" aria-label={clip.caption} />
    <figcaption>{clip.caption}</figcaption>
  </figure>;
}

// The clips that open and close a story: muted and looping so the browser lets them play on their own while in view.
function Bookend({ clip }: { clip: StoryClip }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useAutoPlay(videoRef, clip.src);
  return <div className="story-grid story-bookend"><figure style={content}>
    <video ref={videoRef} src={clip.src} poster={clip.poster} width={clip.w} height={clip.h}
      muted loop playsInline preload="metadata" aria-label={clip.caption}
      style={{ aspectRatio: `${clip.w} / ${clip.h}` }} />
  </figure></div>;
}

function Pinned({ steps, chapter, title }: {
  steps: Extract<StorySection, { kind: 'pinned' }>['steps']; chapter: string; title: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const element = root.current!;
    const mode = window.matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    // The scene follows ordinary scrolling: it changes every PIN_STEP of a screen as the section passes.
    const update = () => {
      frame = 0;
      setActive(pinnedStepIndex(-element.getBoundingClientRect().top, window.innerHeight * PIN_STEP, steps.length));
    };
    const changeMode = () => { setPinned(mode.matches); update(); };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    // One swipe, one scene. A trackpad flick keeps sending wheel events while it coasts, which used to carry the page
    // through every scene at once. While the stage is pinned, a gesture moves exactly one scene and the rest of its
    // coasting is swallowed; the next scene needs a new push. Leaving past the first or last scene scrolls as usual.
    let lastTime = 0, lastSize = 0, pushed = 0, spent = false, heldUntil = 0, wasInside = false;
    const wheel = (event: WheelEvent) => {
      const now = performance.now(), size = Math.abs(event.deltaY);
      // a new push: after a pause, or stronger than the event before it (coasting only ever gets weaker)
      const fresh = now - lastTime > 140 || size > lastSize * 1.5 + 6 || (size >= 50 && size >= lastSize && now > heldUntil);
      lastTime = now; lastSize = size;
      if (!mode.matches || event.ctrlKey || Math.abs(event.deltaX) > size) { wasInside = false; return; }
      const step = window.innerHeight * PIN_STEP, last = (steps.length - 1) * step, at = -element.getBoundingClientRect().top;
      const inside = at >= -2 && at <= last + 2;
      if (!inside) { wasInside = false; return; }
      const index = pinnedStepIndex(at, step, steps.length), down = event.deltaY > 0;
      const go = (to: number) => {
        window.scrollTo({ top: window.scrollY + (to * step - at), behavior: 'smooth' });
        spent = true; pushed = 0; heldUntil = now + 450;
      };
      if (!wasInside) {   // coasted in from outside: stop on the nearest scene
        wasInside = true;
        if (!fresh) { event.preventDefault(); go(index); return; }
      }
      if (spent && (!fresh || now < heldUntil)) { event.preventDefault(); return; }
      if (spent) { spent = false; pushed = 0; }
      const aligned = Math.abs(at - index * step) < 3;
      if (aligned && (down ? index === steps.length - 1 : index === 0)) { wasInside = false; return; }   // out past either end
      event.preventDefault();
      pushed += event.deltaY;
      if (!aligned) go(index);
      else if (Math.abs(pushed) >= 24) go(index + (down ? 1 : -1));
    };
    changeMode();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('resize', request);
    mode.addEventListener('change', changeMode);
    return () => {
      cancelAnimationFrame(frame); window.removeEventListener('scroll', request); window.removeEventListener('resize', request);
      window.removeEventListener('wheel', wheel);
      mode.removeEventListener('change', changeMode);
    };
  }, [steps]);
  return <div className="story-grid story-pin" ref={root}
    style={{ '--pin-count': steps.length } as React.CSSProperties} role="region" aria-label="Mechanism studies">
    <div className="story-pin-stage">
      <div className="story-pin-frame">{steps.map((step, i) => {
        const ratio = step.images.reduce((sum, image) => sum + ratioOf(image), 0);
        return <div className={'story-pin-layer' + (i === active ? ' is-active' : '')} key={step.text.title}
          aria-hidden={i !== active} data-step={step.text.title}>
          <div className="story-pin-visual"><div className="story-row" style={{ width: `min(100%, calc(100cqh * ${ratio}))` }}>
            {step.images.map((image, j) => <Figure key={image.video?.src || image.src} image={image} revealed active={i === active}
              alt={`${title} — ${step.text.title} ${j + 1}`}
              sizes="(max-width: 900px) 90vw, 50vw" />)}
          </div></div>
          {step.details && <div className="story-pin-details">{step.details.map(image => <Figure key={image.src}
            image={image} alt={`${title} — ${step.text.title} construction drawing`} revealed active={i === active}
            sizes="(max-width: 900px) 90vw, 54vw" />)}</div>}
        </div>;
      })}</div>
    </div>
    <div className="story-pin-steps"><div className="story-pin-copy-frame">{steps.map((step, i) => <article className={'story-pin-step' + (i === active ? ' is-active' : '')}
      key={step.text.title} data-step={step.text.title} aria-hidden={pinned && i !== active ? true : undefined}>
      <Copy text={step.text} chapter={chapter} />
      <div className="story-row story-pin-inline">{step.images.map((image, j) => <Figure key={image.video?.src || image.src}
        image={image} alt={`${title} — ${step.text.title} ${j + 1}`} sizes="(max-width: 600px) 90vw, 44vw" />)}</div>
      {step.details && <div className="story-pin-details story-pin-inline-details">{step.details.map(image => <Figure
        key={image.src} image={image} alt={`${title} — ${step.text.title} construction drawing`} sizes="90vw" />)}</div>}
    </article>)}</div></div>
  </div>;
}

function ScrollSequence({ children, label, className = '' }: { children: React.ReactNode; label: string; className?: string }) {
  const outer = useRef<HTMLDivElement>(null), track = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = outer.current!, rail = track.current!, viewport = el.querySelector<HTMLElement>('.story-strip-sticky')!;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const pinned = () => window.innerWidth > 900 && !motion.matches;
    const place = () => {
      frame = 0;
      if (!pinned()) { rail.style.transform = ''; return; }
      const travel = Math.max(0, rail.scrollWidth - viewport.clientWidth), box = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -box.top / Math.max(1, box.height - window.innerHeight)));
      rail.style.transform = `translate3d(${-progress * travel}px,0,0)`;
    };
    const size = () => {
      const travel = Math.max(0, rail.scrollWidth - viewport.clientWidth);
      const stationary = !!el.closest('.is-editorial-draft') && travel < 1;
      el.dataset.stationary = String(stationary);
      el.style.height = pinned() && !stationary ? `${window.innerHeight * el.clientWidth / el.getBoundingClientRect().width + travel}px` : '';
      place();
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(place); };
    const observer = new ResizeObserver(size);
    observer.observe(rail); observer.observe(viewport);
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', size); motion.addEventListener('change', size); size();
    return () => {
      cancelAnimationFrame(frame); observer.disconnect();
      window.removeEventListener('scroll', request); window.removeEventListener('resize', size);
      motion.removeEventListener('change', size);
    };
  }, []);
  return <div className={`story-strip ${className}`} ref={outer}>
    <div className="story-strip-sticky" tabIndex={0} role="region" aria-label={label}>
      <div className="story-strip-track" ref={track}>{children}</div>
    </div>
  </div>;
}

function Strip({ images, title, chapter = 'Prototyping' }: { images: StoryImage[]; title: string; chapter?: string }) {
  return <ScrollSequence label={`${title} ${chapter} images`}>
    {images.map((image, i) => <Figure key={image.src} image={image} revealed
      alt={`${title} — ${chapter} ${i + 1}`} sizes="(max-width: 900px) 90vw, 70vw"
      style={{ flex: 'none', width: `calc(var(--strip-h) * ${ratioOf(image)})` }} />)}
  </ScrollSequence>;
}

function CompanionRail({ section, title }: { section: Extract<StorySection, { kind: 'companion' }>; title: string }) {
  const cards = [...section.modes, ...section.arm.images.map((image, i) => ({
    image: { ...image, frame: { w: 450, h: 685 }, focus: i === 0 ? '0% 50%' : image.focus },
    text: { title: i ? 'Robot Arm — detail' : section.arm.text.title, body: i ? '' : section.arm.text.body },
  }))];
  return <ScrollSequence label="Companion Robot images" className="story-robot-strip">
        <div className="story-companion-slide is-hero"><Figure image={section.image} alt={`${title} — Companion robot`} revealed sizes="(max-width: 600px) 85vw, 40vw" /></div>
        {cards.map(card => <article className="story-companion-slide" key={card.image.src}>
          {/* cards crop landscape renders to a tall frame, so ask for the width the crop needs, not the card's */}
          <Figure image={card.image} alt={`${title} — ${card.text.title}`} revealed
            sizes={`(max-width: 600px) 65vw, ${Math.round(22 * Math.max(1, ratioOf(card.image) / .66))}vw`} />
          <h3>{card.text.title}</h3>{card.text.body && <p>{card.text.body}</p>}
        </article>)}
  </ScrollSequence>;
}

function Part({ section, title, chapterNumber }: { section: StorySection; title: string; chapterNumber: number }) {
  const chapter = section.chapter;
  const after = 'after' in section ? section.after : undefined;
  const rows = (items: StoryRow[]) => <div className="story-grid story-rows">
    {items.map((row, i) => <Row key={i} row={row} alt={`${title} — ${chapter}`} />)}
  </div>;
  const copy = (text: StoryText) => <div className="story-grid"><div style={content}><Copy text={text} chapter={chapter} /></div></div>;
  switch (section.kind) {
    // the title and text first, then the clip and the images in one row beneath them (as in the edited Figma page)
    case 'context': return <div className="story-part story-context">
      {copy(section.text)}
      <div className="story-grid story-context-media">
        <div className="story-context-video"><BackgroundClip clip={section.clip} /></div>
        {section.rows.map((row, i) => <Row key={i} row={row} alt={`${title} — ${chapter}`} />)}
      </div>
    </div>;
    case 'companion': return <div className="story-part story-companion">
      <div className="story-grid"><div className="story-companion-content" style={content}>
        <div className="story-companion-intro"><Copy text={section.text} chapter={chapter} /></div>
      </div></div>
      <CompanionRail section={section} title={title} />
    </div>;
    case 'feature': return <div className="story-part story-feature">
      <div className="story-grid"><div style={content}><Figure image={section.image} alt={`${title} — ${section.text.title}`} /></div></div>
      {section.before && <div className="story-prelude">{rows(section.before)}</div>}
      <div className="story-grid story-feature-caption"><div style={content}>
        <h2 className="story-feature-heading story-rv"><span>{pad(chapterNumber)}</span>{chapter}</h2>
        <Copy text={section.text} chapter={chapter} />
      </div></div>
      {after && rows(after)}
    </div>;
    case 'pinned': return <div className="story-part story-mechanisms">
      <Pinned steps={section.steps} chapter={chapter} title={title} />
      {after && rows(after)}
    </div>;
    case 'compare': return <div className="story-part">
      {section.text && copy(section.text)}
      <div className="story-grid"><div className="story-compare" style={content}>
        {section.items.map(item => <article key={item.text.title}>
          <Figure image={item.image} alt={`${title} — ${item.text.title}`}
            sizes="(max-width: 600px) 90vw, (max-width: 900px) 44vw, 38vw" />
          <Copy text={item.text} chapter={chapter} />
        </article>)}
      </div></div>
    </div>;
    case 'strip': return <div className="story-part story-process">
      {copy(section.text)}
      <Strip images={section.images} title={title} chapter={section.text.title} />
    </div>;
    case 'gallery': return <div className="story-part story-exhibition">
      <Strip images={section.images} title={title} chapter={chapter} />
      {section.text && copy(section.text)}
    </div>;
    default: if (section.aside) return <div className="story-part" data-part={section.texts[0]?.title}>
      <div className="story-grid story-aside">
        <div className="story-aside-copy"><Copy text={section.texts[0]} chapter={chapter} /></div>
        {section.rows.map((row, i) => <Row key={i} row={{ ...row, align: 'end' }} alt={`${title} — ${chapter}`} />)}
      </div>
    </div>;
    return <div className="story-part" data-part={section.texts[0]?.title}>
      {section.texts.map(text => <React.Fragment key={text.title}>{copy(text)}</React.Fragment>)}
      {rows(section.rows)}
    </div>;
  }
}

function FilmVideo({ film, label, style }: { film: Film; label: string; style?: React.CSSProperties }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useAutoPlay(videoRef, film.url);
  return <video ref={videoRef} src={film.url} poster={film.poster} controls muted playsInline
    preload="metadata" aria-label={label} style={style}
    onLoadedMetadata={({ currentTarget: video }) => {
      if (video.videoWidth && video.videoHeight) video.style.aspectRatio = `${video.videoWidth} / ${video.videoHeight}`;
    }} />;
}

export default function ProjectStory({ story: source, year, films: projectFilms = [] }: { story: Story; year?: string; films?: Film[] }) {
  // in English every Korean text of the story is swapped for its translation
  const lang = useLang(), story = useMemo(() => localize(source, lang), [source, lang]);
  // the story's own films first, then any the project carries
  const films = [...(story.films || []).map(film => ({ url: film.src, poster: film.poster })), ...projectFilms];
  const rootRef = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const chapters = story.sections.reduce<Array<{ name: string; sections: StorySection[] }>>((list, section) => {
    const last = list[list.length - 1];
    if (last?.name === section.chapter) last.sections.push(section);
    else list.push({ name: section.chapter, sections: [section] });
    return list;
  }, []);
  const index = ['Overview', ...chapters.map(c => c.name), ...(films.length ? ['Film'] : [])];

  useEffect(() => {
    const root = rootRef.current!, motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const parts = Array.from(root.querySelectorAll<HTMLElement>('.story-chapter'));
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-in'); reveal.unobserve(entry.target); }
    }), { threshold: .01, rootMargin: '0px 0px -6% 0px' });
    root.querySelectorAll('.story-rv, .story-media:not(.is-in)').forEach(el => reveal.observe(el));
    const planes = Array.from(root.querySelectorAll<HTMLElement>('.story-image-plane.has-drift'));
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * .35;
      let active = 0;
      parts.forEach((part, i) => { if (part.getBoundingClientRect().top <= line) active = i; });
      setCurrent(active);
      planes.forEach(el => {
        const box = el.parentElement!.getBoundingClientRect();
        const shift = !motion.matches && window.innerWidth > 900
          ? Math.max(-box.height * .025, Math.min(box.height * .025, (window.innerHeight * .5 - box.top - box.height * .5) * .04)) : 0;
        el.closest<HTMLElement>('.story-figure')?.style.setProperty('--story-drift', `${shift}px`);
      });
    };
    const request = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request);
    return () => {
      cancelAnimationFrame(frame);
      reveal.disconnect();
      window.removeEventListener('scroll', request);
      window.removeEventListener('resize', request);
    };
  }, [story, films.length]);

  const jump = (i: number) => {
    const target = rootRef.current?.querySelectorAll<HTMLElement>('.story-chapter')[i];
    const anchor = target?.querySelector<HTMLElement>('.story-chapter-head > div, .story-title > div');
    if (anchor) window.scrollTo({ top: anchor.getBoundingClientRect().top + window.scrollY - 80 * (Number(getComputedStyle(document.documentElement).getPropertyValue("--display-scale")) || 1),
      behavior: reduceMotion() ? 'auto' : 'smooth' });
  };
  const head = (i: number, name: string) => <header className="story-grid story-chapter-head">
    <div style={content}><span className="story-rv">{pad(i)}</span><h2 className="story-rv">{name}</h2></div>
  </header>;

  const editorial = story.presentation === 'editorial';
  const intro = <>
    <div className="story-intro-main">
      <p className="story-lead story-rv">{lang === 'en' ? source.intro.en ?? story.intro.ko : source.intro.ko}</p>
      {lang === 'ko' && source.intro.en && <p className="story-lead-en story-rv" lang="en">{source.intro.en}</p>}
    </div>
    <dl className="story-facts">{story.facts.map(([term, value]) =>
      <div className="story-rv" key={term}><dt>{term}</dt><dd>{value}</dd></div>)}</dl>
  </>;
  return <div className={'story' + (editorial ? ' is-editorial-draft' : '')} data-story={story.name.toLowerCase()} ref={rootRef}>
    <nav className="story-index" aria-label={`${story.name} chapters`}>
      <p>{story.name}</p>
      <ol>{index.map((name, i) => <li key={name}>
        <button type="button" className={current === i ? 'is-current' : undefined}
          aria-current={current === i ? 'location' : undefined} onClick={() => jump(i)}>
          <span>{pad(i)}</span>{name}
        </button>
      </li>)}</ol>
    </nav>
    <section className="story-chapter story-overview" aria-label="Overview">
      <header className="story-grid story-title">
        <div style={content}><h1 className="story-rv">{story.name}</h1><p className="story-rv">{story.discipline || 'Space mobility'}<br />{year}</p></div>
      </header>
      {editorial ? <div className={'story-grid story-editorial-opening' + (ratioOf(story.hero) < .9 ? ' is-portrait' : '')}>
        <div className="story-editorial-cover"><Figure image={story.hero} alt={`${story.name} — cover`} priority sizes="(max-width: 900px) 90vw, 48vw" /></div>
        <div className="story-editorial-summary">{intro}</div>
      </div> : <>
      <div className="story-grid story-hero"><div style={content}>
        <Figure image={story.hero} alt={`${story.name} — wearable tail in zero gravity`} priority />
      </div></div>
      <div className="story-grid story-intro">{intro}</div>
      </>}
      {story.intro.image && <div className="story-grid"><div className="story-intro-image" style={content}>
        <Figure image={story.intro.image} alt={story.name} />
      </div></div>}
      {story.opening && <Bookend clip={story.opening} />}
    </section>
    {chapters.map((chapter, i) => <section className="story-chapter" key={chapter.name} aria-label={chapter.name}>
      {chapter.sections[0].kind === 'feature'
        ? <div className="story-grid story-feature-start"><div style={content} /></div>
        : head(i + 1, chapter.name)}
      {chapter.sections.map((section, j) => <Part key={j} section={section} title={story.name} chapterNumber={i + 1} />)}
      {chapter.sections.some(section => section.links?.length) && <div className="story-grid story-links"><p style={content}>
        {chapter.sections.flatMap(section => section.links || []).map(link =>
          <a key={link.href} className="detail-external-link" href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>)}
      </p></div>}
    </section>)}
    {story.closing && <Bookend clip={story.closing} />}
    {story.links && <div className="story-grid story-links"><p style={content}>{story.links.map(link =>
      <a key={link.href} className="detail-external-link" href={link.href} target="_blank" rel="noopener noreferrer">{link.label}</a>)}</p></div>}
    {films.length > 0 && <section className="story-chapter" aria-label="Film">
      {head(chapters.length + 1, 'Film')}
      <div className="story-grid story-films">{films.map((film, i) =>
        <FilmVideo key={film.url} film={film} label={`${story.name} film ${i + 1}`} style={content} />)}</div>
    </section>}
  </div>;
}
