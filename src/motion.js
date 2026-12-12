import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

// Motion helpers. Everything here does nothing under prefers-reduced-motion, so content shows in its final state.
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// True once the intro has closed, so entrance animations play where the visitor can see them.
export const Entered = createContext(true);

// Adds "in" to every [data-reveal] element as it scrolls into view. The hidden starting state only
// applies while <html> has the "motion" class, which index.html sets before React loads.
export function useReveal(deps) {
  useEffect(() => {
    const items = document.querySelectorAll('[data-reveal]:not(.in)');
    if (reducedMotion() || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('in')); return undefined; }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add('in'); observer.unobserve(entry.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.1 });
    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, deps);
}

// [ref, visible]: whether the element is on screen now (once = stays true after the first time).
export function useVisible(once = false, rootMargin = '0px 0px -10% 0px') {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) { setVisible(true); return undefined; }
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (once && entry.isIntersecting) observer.disconnect();
    }, { rootMargin });
    observer.observe(el);
    return () => observer.disconnect();
  }, [once, rootMargin]);
  return [ref, visible];
}

// Counts the number inside a value such as "3,000+" or "4 taps" up from zero when it comes into view.
export function Count({ value }) {
  const entered = useContext(Entered);
  const [ref, visible] = useVisible(true);
  const match = /^(\D*)([\d,]+)(.*)$/.exec(value);
  const target = match ? Number(match[2].replace(/,/g, '')) : 0;
  const [shown, setShown] = useState(() => (reducedMotion() ? target : 0));
  useEffect(() => {
    if (!match || !visible || !entered) return undefined;
    if (reducedMotion()) { setShown(target); return undefined; }
    let frame; const start = performance.now(); const duration = 1300 + Math.min(target, 4000) / 10;
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      setShown(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, entered, target]);
  if (!match) return <span>{value}</span>;
  return <span ref={ref} className="count"><span className="sr-only">{value}</span><span aria-hidden="true">{match[1]}{shown.toLocaleString('en-US')}{match[3]}</span></span>;
}

// Splits a heading into words that rise into place in sequence.
export function Words({ text, start = 0 }) {
  return text.split(' ').map((word, i) => <React.Fragment key={`${word}${i}`}>
    <span className="word"><span style={{ '--i': i + start }}>{word}</span></span>{' '}
  </React.Fragment>);
}

// Sets --px and --py (-0.5 to 0.5) on the element from the pointer position, for layered depth.
export function useParallax() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion() || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined;
    let frame;
    const move = (event) => {
      const box = el.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3)); });
    };
    const leave = () => { cancelAnimationFrame(frame); el.style.setProperty('--px', '0'); el.style.setProperty('--py', '0'); };
    el.addEventListener('pointermove', move, { passive: true });
    el.addEventListener('pointerleave', leave);
    return () => { cancelAnimationFrame(frame); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', leave); };
  }, []);
  return ref;
}

// Writes scroll progress (0 to 1) to --progress on <html>, and marks the page as scrolled.
export function useScrollProgress(deps) {
  useEffect(() => {
    let frame;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const range = document.documentElement.scrollHeight - window.innerHeight;
        document.documentElement.style.setProperty('--progress', range > 0 ? (window.scrollY / range).toFixed(4) : '0');
        document.documentElement.classList.toggle('scrolled', window.scrollY > 8);
      });
    };
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, deps);
}
