import React from 'react';
import { ArrowLeft, ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';

import { PortraitImage } from './Loading';

const base = process.env.PUBLIC_URL || '';
const linkLabel = { github: 'GitHub', linkedin: 'LinkedIn', instagram: 'Instagram @jaafar.dev' };

export default function DigitalCV({ data }) {
  const { profile, contact, skills, experience, education, products = [], projects } = data;
  return <section id="cv" className="cv wrap">
    <a href="#home" className="back"><ArrowLeft size={17}/> Back to portfolio</a>
    <header className="cv-head">
      <PortraitImage className="cv-photo" src={`${base}${profile.photo}`} alt={`Portrait of ${profile.name}`}/>
      <div>
        <h1 tabIndex={-1}>{profile.name}</h1>
        <p className="cv-role">{profile.role}, {profile.location}</p>
        <p className="availability"><span aria-hidden="true"/>{profile.availability}</p>
      </div>
      <a href={`mailto:${contact.email}`} className="btn primary">Get in touch <Mail size={17}/></a>
    </header>
    <div className="cv-grid">
      <aside>
        <div className="cv-block">
          <h2>Contact</h2>
          <ul className="cv-contact">
            <li><MapPin size={16}/>{profile.location}</li>
            <li><a href={`mailto:${contact.email}`}><Mail size={16}/>{contact.email}</a></li>
            <li><a href={`tel:${contact.phone.replace(/[^+\d]/g, '')}`}><Phone size={16}/>{contact.phone}</a></li>
            {Object.keys(linkLabel).filter((key) => contact[key]).map((key) => <li key={key}><a href={contact[key]} target="_blank" rel="noreferrer">{linkLabel[key]} <ArrowUpRight size={14}/></a></li>)}
          </ul>
        </div>
        <div className="cv-block">
          <h2>Technical skills</h2>
          <dl className="skills">{skills.groups.map((group) => <div key={group.name}><dt>{group.name}</dt><dd>{group.items.join(', ')}</dd></div>)}</dl>
        </div>
        <div className="cv-block">
          <h2>Languages</h2>
          <dl className="skills">{profile.languages.map((language) => <div key={language.name}><dt>{language.name}</dt><dd>{language.level}</dd></div>)}</dl>
        </div>
      </aside>
      <div className="cv-main">
        <article className="cv-block">
          <h2>Profile</h2>
          <p>{profile.professionalSummary}</p>
          <dl className="metrics">{profile.metrics.map((metric) => <div key={metric.label}><dt>{metric.value}</dt><dd>{metric.label}</dd></div>)}</dl>
        </article>
        <article className="cv-block">
          <h2>Professional experience</h2>
          {experience.map((item) => <div className="entry" key={item.company}>
            <p className="when">{item.period}</p><h3>{item.title}</h3><p className="where">{item.company}</p>
            <p>{item.description}</p>
            {item.highlights && <ul className="points">{item.highlights.map((point) => <li key={point}>{point}</li>)}</ul>}
          </div>)}
        </article>
        <article className="cv-block">
          <h2>Education</h2>
          {education.map((item) => <div className="entry" key={item.title}>
            <p className="when">{item.period}</p><h3>{item.title}</h3><p className="where">{item.institution}</p><p>{item.details}</p>
          </div>)}
        </article>
        <article className="cv-block">
          <h2>Selected projects</h2>
          {[...products, ...projects].map((project) => <div className="entry" key={project.id}>
            <h3>{project.url ? <a href={project.url} target="_blank" rel="noreferrer">{project.title} <ArrowUpRight size={16}/></a> : project.title}</h3>
            <p className="where">{project.category}</p>
            <p>{project.description}</p>
            <ul className="points">{project.highlights.map((point) => <li key={point}>{point}</li>)}</ul>
            <p className="stack">{project.tags.join(', ')}</p>
          </div>)}
        </article>
        <article className="cv-block">
          <h2>Key achievements</h2>
          <ul className="points">{profile.achievements.map((point) => <li key={point}>{point}</li>)}</ul>
        </article>
      </div>
    </div>
  </section>;
}
