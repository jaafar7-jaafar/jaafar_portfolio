import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, Pause, Play, X } from 'lucide-react';

import { Count, Words, reducedMotion, useVisible } from './motion';

const base = process.env.PUBLIC_URL || '';

// Pain scale used by Kinora: warm for mild, hot for severe. Tapping an area steps through it.
const painSteps = [0, 2, 5, 8];
const painColour = (score) => (score >= 7 ? 'var(--pain-high)' : score >= 4 ? 'var(--pain-mid)' : 'var(--pain-low)');

// Positions are percentages of each figure. The client's right side is on the viewer's left in the front view.
const areas = {
  front: [
    { id: 'neck', label: 'Neck', x: 50, y: 12.5 },
    { id: 'r-shoulder', label: 'Right shoulder', x: 27, y: 23 },
    { id: 'abdomen', label: 'Abdomen', x: 50, y: 38 },
    { id: 'r-wrist', label: 'Right wrist', x: 15.5, y: 50 },
    { id: 'l-knee', label: 'Left knee', x: 60, y: 74 },
  ],
  back: [
    { id: 'upper-back', label: 'Upper back', x: 50, y: 25 },
    { id: 'lower-back', label: 'Lower back', x: 50, y: 41 },
    { id: 'l-hamstring', label: 'Left hamstring', x: 40, y: 61 },
    { id: 'r-calf', label: 'Right calf', x: 60, y: 79 },
  ],
};
const allAreas = [...areas.front, ...areas.back];

export function BodyMap({ credit }) {
  const [scores, setScores] = useState({ 'r-shoulder': 8, 'lower-back': 5, 'l-knee': 2 });
  const step = (id) => setScores((current) => {
    const next = painSteps[(painSteps.indexOf(current[id] || 0) + 1) % painSteps.length];
    const copy = { ...current };
    if (next) copy[id] = next; else delete copy[id];
    return copy;
  });
  const treated = allAreas.filter((area) => scores[area.id]).sort((a, b) => scores[b.id] - scores[a.id]);

  return <div className="bodymap" data-reveal>
    <div className="bodymap-figures">
      <span className="scan" aria-hidden="true"/>
      {['front', 'back'].map((side) => <figure key={side} className="figure">
        <img src={`${base}/assets/work/anatomy-${side}.webp`} alt={`Anatomy, ${side} view`} width="500" height="1100" loading="lazy"/>
        {areas[side].map((area) => {
          const score = scores[area.id];
          return <button key={area.id} type="button" className={`spot ${score ? 'on' : ''}`} style={{ left: `${area.x}%`, top: `${area.y}%`, '--spot': score ? painColour(score) : undefined }} onClick={() => step(area.id)} aria-label={`${area.label}: ${score ? `pain ${score} of 10` : 'not treated'}. Change`}>
            <span key={score || 0}>{score || '+'}</span>
          </button>;
        })}
        <figcaption>{side === 'front' ? 'Front' : 'Back'}</figcaption>
      </figure>)}
    </div>
    <div className="bodymap-panel">
      <h4>Try the body map</h4>
      <p>Tap an area to mark it treated and step its pain score. In Kinora, every session’s marks build the client’s heat map and progress report.</p>
      <div className="scale" aria-hidden="true"><span>No pain</span><i/><span>Worst pain</span></div>
      <h5>Treated areas</h5>
      {treated.length ? <ul className="treated" aria-live="polite">{treated.map((area) => <li key={area.id}><b style={{ background: painColour(scores[area.id]) }}>{scores[area.id]}</b>{area.label}<i style={{ '--w': `${scores[area.id] * 10}%`, '--c': painColour(scores[area.id]) }} aria-hidden="true"/></li>)}</ul> : <p className="empty">Nothing marked. Tap the body to add an area.</p>}
      {credit && <p className="credit"><a href={credit.url} target="_blank" rel="noreferrer">{credit.text}</a></p>}
    </div>
  </div>;
}

// Kinora's progress chart for the sample client in the report screen: pain at the start and end of each session.
export function PainChart() {
  const x = [36, 168, 300];
  const y = (pain) => 168 - pain * 13.5;
  const startPain = [8, 7, 5];
  const endPain = [6, 4];
  const line = (values) => values.map((v, i) => `${i ? 'L' : 'M'}${x[i]} ${y(v)}`).join(' ');
  return <figure className="chart-card" role="img" aria-label="Pain per session for a sample client: 8, 7 and 5 out of 10 at the start of three sessions, falling to 6 and 4 by the end of the first two.">
    <div className="chart-head" aria-hidden="true"><strong>Pain per session</strong><span><i className="k-start"/>Start <i className="k-end"/>End</span></div>
    <svg viewBox="0 0 336 200" aria-hidden="true">
      {[0, 5, 10].map((v) => <g key={v}><line x1="28" x2="312" y1={y(v)} y2={y(v)} className="grid"/><text x="6" y={y(v) + 4}>{v}</text></g>)}
      {['20 Nov', '1 Dec', '11 Dec'].map((d, i) => <text key={d} x={x[i]} y="194" textAnchor="middle">{d}</text>)}
      <path d={`${line(startPain)} L300 168 L36 168 Z`} className="area"/>
      <path d={line(startPain)} pathLength="1" className="draw start"/>
      <path d={line(endPain)} pathLength="1" className="draw end"/>
      {startPain.map((v, i) => <circle key={`s${i}`} cx={x[i]} cy={y(v)} r="5.5" className="dot start" style={{ '--i': i }}/>)}
      {endPain.map((v, i) => <circle key={`e${i}`} cx={x[i]} cy={y(v)} r="5.5" className="dot end" style={{ '--i': i + 1 }}/>)}
    </svg>
    <figcaption aria-hidden="true"><b>8 → 5</b> in three sessions. Sample client from the report screen below.</figcaption>
  </figure>;
}

// The receipt of the sale captured in the selling screen, feeding out of a thermal printer under a barcode scanner.
const receiptLines = [['بسكويت 1 × 2', '$19.50'], ['بيبسي 1', '$7.25'], ['تونة 2', '$7.75'], ['سيدرز 3 × 3', '$8.25'], ['شوكولا 2', '$2.50']];
const bars = '3112212133211121131221213211122131121231213113211211321212'.split('').map(Number);
export function ReceiptPrint() {
  let left = 0;
  return <figure className="printer" role="img" aria-label="Receipt for the sale shown in the selling screen: 8 items, total $45.25 or 4,051,000 Lebanese pounds, paid with $40 and 470,000 pounds.">
    <div className="scanner" aria-hidden="true">
      <svg viewBox={`0 0 ${bars.reduce((sum, w) => sum + w, 0)} 48`} preserveAspectRatio="none">{bars.map((w, i) => { const rect = i % 2 === 0 ? <rect key={i} x={left} width={w} height="48"/> : null; left += w; return rect; })}</svg>
      <span className="laser"/>
    </div>
    <div className="printer-body" aria-hidden="true"><span className="led"/><span className="slot"/></div>
    <div className="paper" aria-hidden="true">
      <div className="receipt" dir="rtl">
        <strong>Aurion Market</strong>
        <small>فاتورة رقم 001</small>
        <ul>{receiptLines.map(([name, price]) => <li key={name}><span>{name}</span><span dir="ltr">{price}</span></li>)}</ul>
        <p className="total"><span>المجموع</span><span dir="ltr">$45.25</span></p>
        <p className="lbp"><span dir="ltr">4,051,000 ل.ل</span></p>
        <p className="paid"><span dir="ltr">$40.00 + 470,000 ل.ل</span></p>
        <span className="cut"/>
      </div>
    </div>
  </figure>;
}

function Viewer({ shots, index, setIndex, close, title }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current; const previous = document.activeElement;
    dialog.showModal(); const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  const shot = shots[index];
  const move = (delta) => setIndex((index + delta + shots.length) % shots.length);
  const onKey = (event) => { if (event.key === 'ArrowRight') move(1); if (event.key === 'ArrowLeft') move(-1); };
  return <dialog ref={ref} className="viewer" aria-label={`${title}: ${shot.title}`} onCancel={close} onKeyDown={onKey} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <div className="viewer-bar"><strong>{title}: {shot.title}</strong><span>{index + 1} of {shots.length}</span><button type="button" className="icon-btn" onClick={close} aria-label="Close full-size view"><X size={20}/></button></div>
    <img key={shot.src} src={`${base}${shot.src}`} alt={`${title}: ${shot.caption}`} width={shot.w} height={shot.h}/>
    <p>{shot.caption}</p>
    <div className="viewer-nav"><button type="button" className="icon-btn" onClick={() => move(-1)} aria-label="Previous screen"><ChevronLeft size={22}/></button><button type="button" className="icon-btn" onClick={() => move(1)} aria-label="Next screen"><ChevronRight size={22}/></button></div>
  </dialog>;
}

// Screens advance on their own while the gallery is on screen. The progress bar's animation drives the timing,
// so hovering, focusing or pausing freezes both together. Reduced motion turns autoplay off.
export function Gallery({ shots, title, note }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(() => !reducedMotion());
  const [held, setHeld] = useState(false);
  const [ref, visible] = useVisible(false, '0px');
  const shot = shots[index];
  const running = playing && visible && !held && !open;
  return <div ref={ref} className={`gallery ${running ? 'running' : 'paused'}`}
    onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
    onFocus={() => setHeld(true)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false); }}>
    <figure className={`stage ${shot.phone ? 'is-phone' : ''}`}>
      <button type="button" className="stage-btn" onClick={() => setOpen(true)} aria-label={`View ${shot.title} full size`}>
        <img key={shot.src} src={`${base}${shot.src}`} alt={`${title}: ${shot.caption}`} width={shot.w} height={shot.h} loading="lazy"/>
        <span className="expand"><Expand size={16}/> Full size</span>
      </button>
      <figcaption key={shot.title}><strong>{shot.title}.</strong> {shot.caption}</figcaption>
    </figure>
    <div className="thumbs-wrap">
      <div className="thumbs" role="group" aria-label={`${title} screens`}>
        {shots.map((item, i) => <button key={item.src} type="button" className="thumb" aria-pressed={i === index} onClick={() => setIndex(i)}>
          <img src={`${base}${item.src}`} alt="" loading="lazy"/>
          <span>{item.title}</span>
          {i === index && playing && <i key={index} className="timer" aria-hidden="true" onAnimationEnd={() => setIndex((index + 1) % shots.length)}/>}
        </button>)}
      </div>
      <button type="button" className="play" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pause slideshow' : 'Play slideshow'}>{playing ? <Pause size={15}/> : <Play size={15}/>}<span>{playing ? 'Pause' : 'Play'}</span></button>
    </div>
    {note && <p className="shots-note">{note}</p>}
    {open && <Viewer shots={shots} index={index} setIndex={setIndex} close={() => setOpen(false)} title={title}/>}
  </div>;
}

export function Product({ product, graphic, children }) {
  return <article id={product.id} className={`product product-${product.id}`} aria-labelledby={`${product.id}-title`}>
    <span className="glow" aria-hidden="true"/>
    <div className="wrap">
      <header className="product-head">
        <div data-reveal>
          <h3 id={`${product.id}-title`} className="split"><Words text={product.title}/></h3>
          <p className="kicker">{product.category}</p>
          <p className="lede">{product.summary}</p>
        </div>
        {graphic && <div className="product-graphic" data-reveal style={{ '--d': '.15s' }}>{graphic}</div>}
      </header>
      <dl className="facts">{product.facts.map((fact, i) => <div key={fact.label} data-reveal style={{ '--d': `${i * 0.08}s` }}><dt><Count value={fact.value}/></dt><dd>{fact.label}</dd></div>)}</dl>
      {children}
      <div data-reveal><Gallery shots={product.shots} title={product.title} note={product.shotsNote}/></div>
      <div className="product-body" data-reveal>
        <div><h4>What it does</h4><p>{product.description}</p><ul className="tags">{product.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul></div>
        <ul className="points">{product.highlights.map((point) => <li key={point}>{point}</li>)}</ul>
      </div>
      {product.url && <a className="btn light" href={product.url} target="_blank" rel="noreferrer">Visit {product.title} <ArrowUpRight size={17}/></a>}
    </div>
  </article>;
}
