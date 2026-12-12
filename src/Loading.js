import React, { useState } from 'react';
import ThemeToggle from './ThemeToggle';

// A portrait that keeps its space while loading and shows initials if the file fails.
export function PortraitImage({ src, alt, className = '', priority = false }) {
  const [status, setStatus] = useState('loading');
  return <span className={`portrait ${className} ${status}`} aria-busy={status === 'loading'}>
    {status === 'error'
      ? <span className="portrait-fallback" role="img" aria-label={alt}>JJ</span>
      : <img src={src} alt={alt} fetchPriority={priority ? 'high' : 'auto'} decoding="async" onLoad={() => setStatus('ready')} onError={() => setStatus('error')}/>}
  </span>;
}

// Shown only while the JSON content is on its way: the page's own shapes, without words.
export default function PortfolioLoading({ isCv = false }) {
  return <div className="portfolio-loading skeleton-page" aria-busy="true">
    <div className="skeleton-top"><ThemeToggle/></div>
    <div role="status" className="sr-only">{isCv ? 'Loading digital CV' : 'Loading portfolio'}</div>
    <div className="skeleton-grid" aria-hidden="true">
      <div><i className="sk sk-line short"/><i className="sk sk-title"/><i className="sk sk-title"/><i className="sk sk-line"/><i className="sk sk-line"/></div>
      {!isCv && <i className="sk sk-stage"/>}
    </div>
  </div>;
}
