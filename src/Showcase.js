import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';

const base = process.env.PUBLIC_URL || '';

// Pain scale used by Kinora: cool for mild, hot for severe. Tapping an area steps through it.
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

  return <div className="bodymap">
    <div className="bodymap-figures">
      {['front', 'back'].map((side) => <figure key={side} className="figure">
        <img src={`${base}/assets/work/anatomy-${side}.webp`} alt={`Anatomy, ${side} view`} width="500" height="1100" loading="lazy"/>
        {areas[side].map((area) => {
          const score = scores[area.id];
          return <button key={area.id} type="button" className={`spot ${score ? 'on' : ''}`} style={{ left: `${area.x}%`, top: `${area.y}%`, '--spot': score ? painColour(score) : undefined }} onClick={() => step(area.id)} aria-label={`${area.label}: ${score ? `pain ${score} of 10` : 'not treated'}. Change`}>
            <span>{score || '+'}</span>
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
      {treated.length ? <ul className="treated" aria-live="polite">{treated.map((area) => <li key={area.id}><b style={{ background: painColour(scores[area.id]) }}>{scores[area.id]}</b>{area.label}</li>)}</ul> : <p className="empty">Nothing marked. Tap the body to add an area.</p>}
      {credit && <p className="credit"><a href={credit.url} target="_blank" rel="noreferrer">{credit.text}</a></p>}
    </div>
  </div>;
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
    <div className="viewer-bar"><strong>{title} · {shot.title}</strong><span>{index + 1} of {shots.length}</span><button type="button" className="icon-btn" onClick={close} aria-label="Close full-size view"><X size={20}/></button></div>
    <img src={`${base}${shot.src}`} alt={`${title}: ${shot.caption}`} width={shot.w} height={shot.h}/>
    <p>{shot.caption}</p>
    <div className="viewer-nav"><button type="button" className="icon-btn" onClick={() => move(-1)} aria-label="Previous screen"><ChevronLeft size={22}/></button><button type="button" className="icon-btn" onClick={() => move(1)} aria-label="Next screen"><ChevronRight size={22}/></button></div>
  </dialog>;
}

export function Gallery({ shots, title, note }) {
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const shot = shots[index];
  return <div className="gallery">
    <figure className={`stage ${shot.phone ? 'is-phone' : ''}`}>
      <button type="button" className="stage-btn" onClick={() => setOpen(true)} aria-label={`View ${shot.title} full size`}>
        <img key={shot.src} src={`${base}${shot.src}`} alt={`${title}: ${shot.caption}`} width={shot.w} height={shot.h} loading="lazy"/>
        <span className="expand"><Expand size={16}/> Full size</span>
      </button>
      <figcaption><strong>{shot.title}.</strong> {shot.caption}</figcaption>
    </figure>
    <div className="thumbs" role="group" aria-label={`${title} screens`}>
      {shots.map((item, i) => <button key={item.src} type="button" className="thumb" aria-pressed={i === index} onClick={() => setIndex(i)}>
        <img src={`${base}${item.src}`} alt="" loading="lazy"/>
        <span>{item.title}</span>
      </button>)}
    </div>
    {note && <p className="shots-note">{note}</p>}
    {open && <Viewer shots={shots} index={index} setIndex={setIndex} close={() => setOpen(false)} title={title}/>}
  </div>;
}

export function Product({ product, children }) {
  return <article id={product.id} className={`product product-${product.id}`} aria-labelledby={`${product.id}-title`}>
    <div className="wrap">
      <header className="product-head">
        <h3 id={`${product.id}-title`}>{product.title}</h3>
        <p className="kicker">{product.category}</p>
        <p className="lede">{product.summary}</p>
      </header>
      {children}
      <dl className="facts">{product.facts.map((fact) => <div key={fact.label}><dt>{fact.value}</dt><dd>{fact.label}</dd></div>)}</dl>
      <Gallery shots={product.shots} title={product.title} note={product.shotsNote}/>
      <div className="product-body">
        <div><h4>What it does</h4><p>{product.description}</p><ul className="tags">{product.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul></div>
        <ul className="points">{product.highlights.map((point) => <li key={point}>{point}</li>)}</ul>
      </div>
      {product.url && <a className="btn light" href={product.url} target="_blank" rel="noreferrer">Visit {product.title} <ArrowUpRight size={17}/></a>}
    </div>
  </article>;
}
