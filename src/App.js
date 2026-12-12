import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, FileUser, Home, Layers, Mail, Phone, UserRound, X } from 'lucide-react';

import DigitalCV from './DigitalCV';
import PortfolioLoading, { PortraitImage } from './Loading';
import { BodyMap, Product } from './Showcase';
import ThemeToggle from './ThemeToggle';

const base = process.env.PUBLIC_URL || '';
const navigation = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'work', label: 'Work', icon: Layers },
  { id: 'about', label: 'About', icon: UserRound },
  { id: 'cv', label: 'CV', icon: FileUser },
  { id: 'contact', label: 'Contact', icon: Mail },
];
const host = (url) => new URL(url).hostname.replace(/^www\./, '');

function ProjectDialog({ project, close }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current; const previous = document.activeElement;
    dialog.showModal(); const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { dialog.close(); document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  return <dialog ref={ref} className="project-dialog" aria-labelledby="project-dialog-title" onCancel={close} onClick={(event) => { if (event.target === event.currentTarget) close(); }}>
    <button type="button" className="icon-btn close" onClick={close} aria-label="Close project details"><X size={20}/></button>
    <p className="kicker">{project.category}</p>
    <h2 id="project-dialog-title">{project.title}</h2>
    <p>{project.description}</p>
    {project.highlights && <ul className="points">{project.highlights.map((item) => <li key={item}>{item}</li>)}</ul>}
    <ul className="tags">{project.tags.map((tag) => <li key={tag}>{tag}</li>)}</ul>
    {(project.url || project.github) && <div className="actions">
      {project.url && <a className="btn primary" href={project.url} target="_blank" rel="noreferrer">Visit project <ArrowUpRight size={17}/></a>}
      {project.github && <a className="btn ghost" href={project.github} target="_blank" rel="noreferrer">Source code <ArrowUpRight size={17}/></a>}
    </div>}
  </dialog>;
}

function Hero({ profile }) {
  return <section id="home" className="hero">
    <div className="hero-copy">
      <div className="who">
        <PortraitImage className="avatar" src={`${base}${profile.photo}`} alt={`Portrait of ${profile.name}`} priority/>
        <p><strong>{profile.name}</strong><span>{profile.role} in {profile.location}</span></p>
      </div>
      <h1>{profile.headline.join(' ')}</h1>
      <p className="intro">{profile.intro}</p>
      <div className="actions">
        <a className="btn primary" href="#work">See the work</a>
        <a className="btn ghost" href="#cv">View digital CV <FileUser size={17}/></a>
      </div>
      <p className="availability"><span aria-hidden="true"/>{profile.availability}</p>
    </div>
    <div className="hero-stage">
      <figure className="window">
        <div className="window-bar" aria-hidden="true"><i/><i/><i/><span>AURION POS</span></div>
        <img src={`${base}/assets/work/aurion-pos.webp`} alt="AURION POS selling screen with a bill priced in dollars and Lebanese pounds" width="1600" height="826" fetchPriority="high"/>
      </figure>
      <figure className="phone">
        <img src={`${base}/assets/work/kinora-bodymap.webp`} alt="Kinora client body map with the treated lower back marked" width="600" height="1131" fetchPriority="high"/>
      </figure>
      <p className="stage-note">AURION POS and Kinora, captured from the running apps.</p>
    </div>
  </section>;
}

function Work({ products, projects, open }) {
  const [aurion, kinora] = products;
  return <section id="work" className="work">
    <div className="wrap section-head">
      <h2>Two products I build and license</h2>
      <p>One runs the till in Lebanese shops with no internet. The other runs physiotherapy clinics from booking to progress report. Every screen below is a real capture.</p>
    </div>
    <Product product={aurion}/>
    <Product product={kinora}><BodyMap credit={kinora.credit}/></Product>
    <div className="wrap more">
      <div className="section-head">
        <h2>Client work and earlier projects</h2>
        <p>Platforms, stores and systems delivered for businesses in retail, fitness, education, healthcare and hospitality.</p>
      </div>
      <ul className="project-list">{projects.map((project) => <li key={project.id}>
        <button type="button" className="project-row" onClick={(event) => open(project, event.currentTarget)} aria-label={`View ${project.title} project details`}>
          <span className="row-title"><strong>{project.title}</strong><small>{project.category}</small></span>
          <span className="row-summary">{project.summary}</span>
          <span className="row-meta">{project.url ? host(project.url) : project.tags.slice(0, 2).join(', ')}</span>
          <ArrowUpRight className="row-arrow" size={22} aria-hidden="true"/>
        </button>
      </li>)}</ul>
    </div>
  </section>;
}

function About({ profile, experience, education, skills }) {
  return <section id="about" className="about">
    <div className="wrap about-top">
      <PortraitImage className="about-photo" src={`${base}${profile.photo}`} alt={`${profile.name} at work`}/>
      <div className="about-story">
        <h2>I learn the workflow first. Then I build the software.</h2>
        {profile.about.map((text) => <p key={text}>{text}</p>)}
        <p className="languages">{profile.languages.map((language) => <span key={language.name}><strong>{language.name}</strong> {language.level.toLowerCase()}</span>)}</p>
      </div>
    </div>
    <div className="wrap about-cols">
      <div>
        <h3>Experience</h3>
        <ol className="timeline">{experience.map((item) => <li key={item.company}>
          <p className="when">{item.period}</p>
          <h4>{item.title}</h4>
          <p className="where">{item.company}</p>
          <p>{item.description}</p>
        </li>)}
        {education.map((item) => <li key={item.title}>
          <p className="when">{item.period}</p>
          <h4>{item.title}</h4>
          <p className="where">{item.institution}</p>
          {item.details && <p>{item.details}</p>}
        </li>)}</ol>
      </div>
      <div>
        <h3>Tools I use</h3>
        <dl className="skills">{skills.groups.map((group) => <div key={group.name}><dt>{group.name}</dt><dd>{group.items.join(', ')}</dd></div>)}</dl>
      </div>
    </div>
  </section>;
}

function Contact({ contact }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  useEffect(() => { if (!copied) return undefined; const timer = setTimeout(() => setCopied(false), 2500); return () => clearTimeout(timer); }, [copied]);
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(contact.email); setCopied(true); setCopyError(false); } catch { setCopyError(true); }
  };
  const links = [['GitHub', contact.github], ['LinkedIn', contact.linkedin], ['Instagram @jaafar.dev', contact.instagram]].filter(([, url]) => url);
  return <section id="contact" className="contact">
    <div className="wrap">
      <h2>Have a product to build? Let’s talk.</h2>
      <p>{contact.message}</p>
      <div className="actions">
        <a className="btn primary" href={`mailto:${contact.email}`}>Let’s build something <Mail size={18}/></a>
        <button type="button" className="btn ghost copy" onClick={copyEmail} aria-label="Copy email address">{copied ? <Check size={17}/> : <Copy size={17}/>}<span>{copied ? 'Email copied' : contact.email}</span></button>
      </div>
      <p role="status" className="copy-status">{copyError ? 'Copy is unavailable here. Use the email button instead.' : ''}</p>
      <ul className="contact-links">
        {contact.phone && <li><a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}><Phone size={16}/> {contact.phone}</a></li>}
        {links.map(([label, url]) => <li key={label}><a href={url} target="_blank" rel="noreferrer">{label} <ArrowUpRight size={15}/></a></li>)}
      </ul>
    </div>
  </section>;
}

export default function App({ onContentLoaded }) {
  const [isCv, setIsCv] = useState(window.location.hash === '#cv');
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [active, setActive] = useState('home');
  const [project, setProject] = useState(null);

  useEffect(() => {
    const onHashChange = () => setIsCv(window.location.hash === '#cv');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`${base}/data/portfolio.json`, { signal: controller.signal })
      .then((response) => { if (!response.ok) throw new Error('Content unavailable'); return response.json(); })
      .then((content) => { setData(content); onContentLoaded?.(content); })
      .catch((reason) => { if (reason.name !== 'AbortError') setError(true); });
    return () => controller.abort();
  }, [onContentLoaded]);

  // Land on the right place after content loads, and when moving between the CV page and the portfolio.
  useEffect(() => {
    if (!data) return undefined;
    const frame = requestAnimationFrame(() => {
      if (isCv) { window.scrollTo({ top: 0, behavior: 'instant' }); setActive('cv'); document.querySelector('.cv-head h1')?.focus({ preventScroll: true }); return; }
      const id = window.location.hash.slice(1);
      if (id && id !== 'home') document.getElementById(id)?.scrollIntoView({ behavior: 'instant' }); else window.scrollTo({ top: 0, behavior: 'instant' });
    });
    return () => cancelAnimationFrame(frame);
  }, [isCv, data]);

  useEffect(() => {
    if (!data || isCv) return undefined;
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); }), { rootMargin: '-20% 0px -60% 0px' });
    document.querySelectorAll('main > section[id]').forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [data, isCv]);

  if (error) return <div className="state"><ThemeToggle/><h1>The portfolio didn’t load.</h1><p>Refresh the page to try again, or email me directly.</p><a className="btn primary" href="mailto:jaafarjaafar380@gmail.com">Email Jaafar <Mail size={18}/></a></div>;
  if (!data) return <PortfolioLoading isCv={isCv}/>;

  const { profile, products, projects, skills, experience, education, contact } = data;
  return <>
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="top">
      <a className="wordmark" href="#home" aria-label="jaafar.dev home">jaafar<span>.dev</span></a>
      <nav className="dock" aria-label="Main navigation">
        {navigation.map(({ id, label, icon: Icon }) => <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} aria-current={active === id ? 'location' : undefined} onClick={() => setActive(id)}><Icon size={19} aria-hidden="true"/><span>{label}</span></a>)}
      </nav>
      <div className="top-actions"><ThemeToggle/><a className="btn primary small" href={`mailto:${contact.email}`}>Email me</a></div>
    </header>
    <main id="main">
      {isCv ? <DigitalCV data={data}/> : <>
        <Hero profile={profile}/>
        <dl className="metrics wrap">{profile.metrics.map((metric) => <div key={metric.label}><dt>{metric.value}</dt><dd>{metric.label}</dd></div>)}</dl>
        <Work products={products} projects={projects} open={(item) => setProject(item)}/>
        <About profile={profile} experience={experience} education={education} skills={skills}/>
        <Contact contact={contact}/>
      </>}
    </main>
    <footer className="foot">
      <a className="wordmark" href="#home">jaafar<span>.dev</span></a>
      <p>© {new Date().getFullYear()} {profile.name}. Built in Tripoli.</p>
      <a href="#home">Back to top</a>
    </footer>
    {project && <ProjectDialog project={project} close={() => setProject(null)}/>}
  </>;
}
