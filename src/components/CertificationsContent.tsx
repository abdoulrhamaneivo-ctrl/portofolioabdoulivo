'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUpRight, Award, Search } from 'lucide-react';
import type { PortfolioCertificate } from '@/lib/portfolio';
import { safeExternalUrl } from '@/lib/urls';

const CHAPTERS = [
  {
    id: 'transformer', number: '01', title: 'Transformer',
    promise: 'Comprendre comment une organisation passe du papier au numérique, et mener le changement.',
    proof: 'Ce que ça prouve pour votre entreprise : je sais cadrer un projet de digitalisation, le découper en étapes agiles et utiliser l’IA là où elle sert vraiment.',
    match: ['transformation', 'agile', 'professionnels', 'entrepreneuriat', 'digitalisation', 'innovation', 'affaires numériques'],
  },
  {
    id: 'analyser', number: '02', title: 'Analyser',
    promise: 'Transformer des données brutes en décisions lisibles.',
    proof: 'Ce que ça prouve : tableaux de bord, reporting et culture de la donnée — la même logique que Yéba, qui mesure la satisfaction par agence en temps réel.',
    match: ['excel', 'data literacy', 'data science'],
  },
  {
    id: 'construire', number: '03', title: 'Construire',
    promise: 'Coder la solution, pas seulement la décrire.',
    proof: 'Ce que ça prouve : je développe et déploie des applications métier utilisées par de vrais utilisateurs, du portail d’admissions à Pédago Pilot.',
    match: ['react', 'python', 'iot wireless', 'modern ai'],
  },
  {
    id: 'connecter', number: '04', title: 'Connecter & sécuriser',
    promise: 'Le socle technique : réseaux, cybersécurité, appareils.',
    proof: 'Ce que ça prouve : je peux administrer un réseau, créer un Active Directory sous Windows Server et assister vos utilisateurs au quotidien.',
    match: ['cybersecurity', 'networking', 'network addressing', 'digital awareness', 'mobile devices', 'introduction to iot'],
  },
  {
    id: 'communiquer', number: '05', title: 'Communiquer',
    promise: 'Faire adopter le numérique par les personnes.',
    proof: 'Ce que ça prouve : délégué de classe depuis la licence 1 et président du club informatique, je sais embarquer les utilisateurs dans le changement.',
    match: ['communication', 'creativity'],
  },
];

function chapterOf(cert: PortfolioCertificate) {
  const text = cert.title.toLocaleLowerCase('fr');
  return CHAPTERS.find((chapter) => chapter.match.some((key) => text.includes(key))) || CHAPTERS[0];
}

function formatDate(value: string) {
  if (/^\d{4}-\d{2}$/.test(value)) return new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric' }).format(new Date(`${value}-01T12:00:00`));
  return value;
}

export default function CertificationsContent({ certificates }: { certificates: PortfolioCertificate[] }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(CHAPTERS[0].id);
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  const results = useMemo(() => certificates.filter((item) =>
    `${item.title} ${item.issuer} ${item.skills} ${item.domain}`.toLocaleLowerCase('fr').includes(query.toLocaleLowerCase('fr')),
  ), [certificates, query]);

  const byChapter = useMemo(() => CHAPTERS.map((chapter) => ({
    ...chapter,
    items: results.filter((cert) => chapterOf(cert).id === chapter.id)
      .sort((a, b) => Number(b.featured) - Number(a.featured)),
  })).filter((chapter) => chapter.items.length), [results]);

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id.replace('chapitre-', '')); });
    }, { rootMargin: '-40% 0px -50% 0px' });
    Object.values(sectionRefs.current).forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, [byChapter.length]);

  const issuers = new Set(certificates.map((item) => item.issuer).filter(Boolean)).size;

  return <section className="cert-journey">
    <header className="cert-journey-hero">
      <p className="portfolio-page-kicker"><span /> PARCOURS DE CERTIFICATION</p>
      <h1>{certificates.length} certificat{certificates.length > 1 ? 's' : ''}.<br /><em>Une seule histoire.</em></h1>
      <p className="portfolio-page-lead">Ne lisez pas une liste : suivez le parcours. Cinq chapitres, du pilotage de la transformation à la communication, chacun avec ce qu’il prouve concrètement pour une entreprise.</p>
      <div className="cert-journey-stats">
        <div><strong>{certificates.length}</strong><span>certificats vérifiés</span></div>
        <div><strong>{issuers}</strong><span>organismes</span></div>
        <div><strong>40+</strong><span>certificats de cours en réserve</span></div>
        <div><strong>05</strong><span>chapitres</span></div>
      </div>
      <a className="cert-journey-start" href="#chapitre-transformer">Commencer le parcours <ArrowDown size={16} /></a>
    </header>

    <nav className="cert-journey-nav" aria-label="Chapitres du parcours">
      {byChapter.map((chapter) => <a key={chapter.id} href={`#chapitre-${chapter.id}`} className={active === chapter.id ? 'is-active' : ''}>
        <span>{chapter.number}</span>{chapter.title}<i>{chapter.items.length}</i>
      </a>)}
      <label className="cert-journey-search"><Search size={15} aria-hidden="true" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Chercher un certificat…" aria-label="Rechercher un certificat" />
      </label>
    </nav>

    {byChapter.length ? byChapter.map((chapter) => <section
      key={chapter.id} id={`chapitre-${chapter.id}`} className="cert-chapter"
      ref={(node) => { sectionRefs.current[chapter.id] = node; }}>
      <div className="cert-chapter-head">
        <span className="cert-chapter-number" aria-hidden="true">{chapter.number}</span>
        <div>
          <p className="cert-chapter-kicker">CHAPITRE {chapter.number} / 05</p>
          <h2>{chapter.title}</h2>
          <p className="cert-chapter-promise">{chapter.promise}</p>
          <p className="cert-chapter-proof">{chapter.proof}</p>
        </div>
      </div>
      <div className="cert-chapter-grid">
        {chapter.items.map((item) => {
          const verification = safeExternalUrl(item.verificationUrl);
          return <article key={item.id} className={`cert-card${item.featured ? ' is-featured' : ''}`}>
            <div className="cert-card-top"><Award size={18} strokeWidth={1.5} aria-hidden="true" />
              {item.featured && <span className="cert-card-badge">À la une</span>}
              {item.date && <time>{formatDate(item.date)}</time>}
            </div>
            <h3>{item.title}</h3>
            <p className="cert-card-issuer">{item.issuer}</p>
            {item.skills && <div className="cert-card-tags">{item.skills.split(/[,;]+/).map((skill) => skill.trim()).filter(Boolean).map((skill) => <span key={skill}>{skill}</span>)}</div>}
            {(item.fileUrl || verification) && <div className="cert-card-links">
              {item.fileUrl && <a href={item.fileUrl} target="_blank" rel="noreferrer">Voir le certificat <ArrowUpRight size={14} /></a>}
              {verification && <a href={verification} target="_blank" rel="noreferrer">Vérifier <ArrowUpRight size={14} /></a>}
            </div>}
          </article>;
        })}
      </div>
    </section>) : <div className="portfolio-empty-state"><span>∅</span><div>
      <p className="portfolio-about-eyebrow">AUCUNE CORRESPONDANCE</p>
      <h2>Aucun certificat ne correspond à « {query} ».</h2>
      <p>Effacez la recherche pour reprendre le parcours complet.</p>
    </div></div>}

    <footer className="cert-journey-end">
      <h2>Et ce n’est que la partie visible.</h2>
      <p>Une quarantaine de certificats de cours supplémentaires (MTN Skills Challenge, Google, Microsoft 365) sont conservés comme preuves et disponibles sur demande. Le meilleur résumé reste mes projets : des solutions en service, pour de vrais utilisateurs.</p>
      <div className="cert-journey-end-actions">
        <a href="/projects">Voir mes projets <ArrowUpRight size={15} /></a>
        <a href="/cv">Consulter mon CV <ArrowUpRight size={15} /></a>
      </div>
    </footer>
  </section>;
}
