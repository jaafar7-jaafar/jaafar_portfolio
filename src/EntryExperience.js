import React, { useEffect, useRef, useState } from 'react';
import App from './App';
import { PortraitImage } from './Loading';

const base = process.env.PUBLIC_URL || '';
const SPLASH_DURATION = 2500;
const EXIT_DURATION = 400;

// A short welcome on each full page load. The portfolio loads underneath it, and "Skip intro" enters at once.
export default function EntryExperience() {
  const [open, setOpen] = useState(true);
  const [leaving, setLeaving] = useState(false);
  const [portfolio, setPortfolio] = useState(null);
  const content = useRef(null);
  // Skipping removes the focused button, so start keyboard focus again at the top of the page.
  const skip = () => { setOpen(false); requestAnimationFrame(() => content.current?.focus({ preventScroll: true })); };

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const exitTimer = setTimeout(() => setLeaving(true), SPLASH_DURATION - EXIT_DURATION);
    const closeTimer = setTimeout(() => setOpen(false), SPLASH_DURATION);
    return () => { clearTimeout(exitTimer); clearTimeout(closeTimer); document.body.style.overflow = previousOverflow; };
  }, [open]);

  const profile = portfolio?.profile;
  return <>
    <div ref={content} tabIndex={-1} className={`entry-content ${open ? 'entry-waiting' : 'entry-ready'}`} inert={open ? '' : undefined} aria-hidden={open ? 'true' : undefined}>
      <App onContentLoaded={setPortfolio}/>
    </div>
    {open && <div className={`entry-splash ${leaving ? 'entry-leaving' : ''}`} data-testid="entry-splash">
      <div className="splash-card">
        <PortraitImage key={profile?.photo || 'default'} src={`${base}${profile?.photo || '/assets/jaafar.jpeg'}`} alt={`Portrait of ${profile?.name || 'Jaafar Jaafar'}`} className="splash-avatar" priority/>
        <div className="splash-wordmark">jaafar<span>.dev</span></div>
        <p className="splash-name">{profile?.name || 'Jaafar Jaafar'}, {profile?.role || 'Full Stack Engineer'}</p>
        <div className="splash-line" aria-hidden="true"><span/></div>
        <span className="sr-only" role="status">Welcome to jaafar.dev. Opening the portfolio.</span>
      </div>
      <button type="button" className="splash-skip" onClick={skip}>Skip intro</button>
    </div>}
  </>;
}
