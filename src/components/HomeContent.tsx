'use client';

import { useMemo, useState, type PointerEvent } from 'react';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { PortfolioData } from '@/lib/portfolio';
import Hero3DScene from '@/components/Hero3DScene';
import { safeExternalUrl } from '@/lib/urls';

/* Accueil simplifié : un message par écran, titres-conclusions,
   détail relégué aux pages projets / compétences / certifications. */

const FALLBACK_PROJECTS = [
  { key: 'portail', title: 'Portail d’admissions EMSP', phrase: 'Candidature en ligne, dossiers incomplets détectés avant contrôle humain.', proof: '7 étapes · 10 pièces', tech: 'FastAPI' },
  { key: 'yeba', title: 'Yéba — Satisfaction client', phrase: 'Le client scanne un QR code au guichet, l’agence voit ses résultats en temps réel.', proof: 'QR code · par agence', tech: 'React · Node.js' },
  { key: 'pedago', title: 'Pédago Pilot', phrase: 'Cours tenus, heures restantes et retards, bilan en un clic.', proof: 'Suivi pédagogique EMSP', tech: 'Django · Next.js' },
  { key: 'docs', title: 'EMSP Docs', phrase: 'Les documents de l’école, centralisés et retrouvables.', proof: '40 utilisateurs', tech: 'PHP · MySQL' },
];

function fold(value: string) {
  return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function shortPhrase(value: string, fallback: string) {
  const first = value.split(/(?<=[.!?])\s/)[0]?.trim() || '';
  if (!first) return fallback;
  return first.length > 110 ? `${first.slice(0, 107).trimEnd()}…` : first;
}

function HeroScene() {
  const [opened, setOpened] = useState(false);
  const tilt = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    event.currentTarget.style.setProperty('--tilt-x', `${-y * 8}deg`);
    event.currentTarget.style.setProperty('--tilt-y', `${x * 10}deg`);
  };
  const resetTilt = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  };
  return <div className="zip-scene-wrap zip-reveal">
    <div className={`zip-scene${opened ? ' is-open' : ''}`} onPointerMove={tilt} onPointerLeave={resetTilt}>
      <div className="zip-scene-grid" aria-hidden="true" />
      <Hero3DScene />
      <button className="zip-scene-toggle" type="button" aria-pressed={opened} onClick={() => setOpened((value) => !value)}>{opened ? 'Recentrer' : 'Explorer la 3D'} <ArrowUpRight size={15} /></button>
    </div>
  </div>;
}

export default function HomeContent({ data }: { data: PortfolioData }) {
  const profile = data.profile;
  const name = profile.fullName.trim() || 'IVO ABDOULRHAMANE NESTOR';

  const projects = useMemo(() => {
    const published = data.projects.filter((project) => project.published);
    return FALLBACK_PROJECTS.map((fallback) => {
      const match = published.find((project) => fold(project.title).includes(fallback.key)
        || (fallback.key === 'yeba' && fold(project.title).includes('satisfaction'))
        || (fallback.key === 'docs' && fold(project.title).includes('document')));
      return {
        id: match?.id || fallback.key,
        title: match?.title || fallback.title,
        phrase: shortPhrase(match?.summary || '', fallback.phrase),
        proof: fallback.proof,
        tech: (match?.technologies || fallback.tech).split(/[,;\n]/).map((item) => item.trim()).filter(Boolean).slice(0, 3).join(' · '),
        href: match ? `/projects/${match.id}` : '/projects',
        external: match ? safeExternalUrl(match.link) : null,
      };
    });
  }, [data.projects]);

  const keywords = useMemo(() => {
    const seen = new Set<string>();
    const words: string[] = [];
    for (const group of data.skillGroups.filter((item) => item.published)) {
      for (const item of group.items.split(/[,;\n]/).map((part) => part.trim()).filter(Boolean)) {
        const key = fold(item);
        if (!seen.has(key) && words.length < 12) { seen.add(key); words.push(item); }
      }
    }
    return words;
  }, [data.skillGroups]);

  const certificates = useMemo(() => [...data.certificates.filter((item) => item.published)]
    .sort((a, b) => Number(b.featured) - Number(a.featured) || b.date.localeCompare(a.date))
    .slice(0, 3), [data.certificates]);

  const journey = useMemo(() => {
    const published = data.journey.filter((item) => item.published).slice(0, 3);
    if (published.length) return published;
    return [
      { id: 'l3', period: '2024 – 2027', title: 'Licence 3 Digitalisation des Services', organization: 'EMSP Abidjan', category: 'Formation' as const, description: '', published: true },
      { id: 'club', period: '2024 – aujourd’hui', title: 'Président du club informatique', organization: 'EMSP Abidjan', category: 'Expérience' as const, description: '', published: true },
      { id: 'delegue', period: '2024 – aujourd’hui', title: 'Délégué de classe depuis la L1', organization: 'EMSP Abidjan', category: 'Contribution' as const, description: '', published: true },
    ];
  }, [data.journey]);

  return <div className="zip-home zip-home-simple">
    <section className="zip-hero" id="accueil">
      <div className="zip-hero-copy">
        <p className="zip-eyebrow zip-reveal"><i /> L3 DIGITALISATION DES SERVICES <span>/</span> EMSP ABIDJAN</p>
        <h1 className="zip-reveal">{name}<em>Je digitalise des processus manuels.</em></h1>
        <p className="zip-hero-intro zip-reveal">Des outils en service, pour de vrais utilisateurs.</p>
        <div className="zip-hero-actions zip-reveal">
          <Link className="zip-button zip-button-accent" href="#projets">Voir les projets <ArrowRight size={16} /></Link>
          <Link className="zip-button zip-button-outline" href="/cv">Mon CV <ArrowUpRight size={16} /></Link>
        </div>
        <div className="zip-hero-meta zip-reveal">
          <span><i /> STAGE 3 MOIS · ABIDJAN · DÈS AVRIL 2027</span>
          <span>7 ÉTAPES · QR CODE GUICHETS · 40 UTILISATEURS</span>
        </div>
      </div>
      <HeroScene />
    </section>

    <section className="zip-simple-section" id="projets">
      <div className="zip-container">
        <header className="zip-simple-head zip-reveal">
          <p className="zip-kicker">PROJETS <span>/</span> 01</p>
          <h2>Quatre projets.<br /><em>En service.</em></h2>
        </header>
        <div className="zip-project-rows">
          {projects.map((project, index) => <article className="zip-project-row zip-reveal zip-tilt" key={project.id}>
            <span className="zip-project-row-index">{String(index + 1).padStart(2, '0')}</span>
            <div className="zip-project-row-main">
              <h3><Link href={project.href}>{project.title}</Link></h3>
              <p>{project.phrase}</p>
            </div>
            <div className="zip-project-row-side">
              <strong>{project.proof}</strong>
              <span>{project.tech}</span>
            </div>
            <Link className="zip-project-row-arrow" href={project.href} aria-label={`Voir ${project.title}`}><ArrowUpRight size={20} /></Link>
          </article>)}
        </div>
      </div>
    </section>

    <section className="zip-simple-section zip-simple-dark" id="competences">
      <div className="zip-container">
        <header className="zip-simple-head zip-reveal">
          <p className="zip-kicker">COMPÉTENCES <span>/</span> 02</p>
          <h2>Ce que je sais <em>faire.</em></h2>
        </header>
        <div className="zip-keywords zip-reveal">
          {keywords.map((word) => <span key={word}>{word}</span>)}
        </div>
        <p className="zip-simple-note zip-reveal">Cible de stage : digitalisation · support applicatif · SIRH. Oracle HCM Cloud : à apprendre en entreprise.</p>
        {certificates.length > 0 && <ul className="zip-cert-lines zip-reveal">
          {certificates.map((certificate) => <li key={certificate.id}>
            <span>{certificate.title}</span>
            <span>{[certificate.issuer, certificate.date].filter(Boolean).join(' · ')}</span>
          </li>)}
        </ul>}
        <div className="zip-simple-links zip-reveal">
          <Link href="/competences">Compétences <ArrowUpRight size={15} /></Link>
          <Link href="/certifications">Certifications <ArrowUpRight size={15} /></Link>
        </div>
      </div>
    </section>

    <section className="zip-simple-section" id="parcours">
      <div className="zip-container">
        <header className="zip-simple-head zip-reveal">
          <p className="zip-kicker">PARCOURS <span>/</span> 03</p>
          <h2>Terrain <em>EMSP.</em></h2>
        </header>
        <ul className="zip-journey-lines">
          {journey.map((item) => <li className="zip-reveal" key={item.id}>
            <span>{item.period}</span>
            <strong>{item.title}</strong>
            <span>{item.organization}</span>
          </li>)}
        </ul>
      </div>
    </section>

    <section className="zip-contact" id="contact">
      <div className="zip-container zip-contact-inner">
        <div className="zip-contact-copy zip-reveal">
          <p className="zip-kicker">CONTACT</p>
          <h2>Un processus manuel ?<br /><em>Parlons-en.</em></h2>
        </div>
        <div className="zip-contact-actions zip-reveal">
          {profile.email
            ? <a href={`mailto:${profile.email}`} className="zip-button zip-button-accent">M’écrire <ArrowUpRight size={16} /></a>
            : <Link href="/about#contact" className="zip-button zip-button-accent">Mes coordonnées <ArrowUpRight size={16} /></Link>}
          <Link href="/cv" className="zip-button zip-button-outline">Mon CV <ArrowUpRight size={16} /></Link>
        </div>
      </div>
    </section>
  </div>;
}
