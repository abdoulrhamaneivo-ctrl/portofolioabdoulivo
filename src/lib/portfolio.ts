import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { neon } from '@neondatabase/serverless';
import type { CSSProperties } from 'react';

import { emptyPortfolio, portfolioAccents, type PortfolioAccent, type PortfolioCertificate, type PortfolioData, type PortfolioExperiment, type PortfolioGalleryItem, type PortfolioJourneyItem, type PortfolioProfile, type PortfolioProject, type PortfolioSettings, type PortfolioSkillGroup } from './portfolio-shared';
export { emptyPortfolio, portfolioAccents } from './portfolio-shared';
export type { PortfolioAccent, PortfolioCertificate, PortfolioData, PortfolioExperiment, PortfolioGalleryItem, PortfolioJourneyItem, PortfolioProfile, PortfolioProject, PortfolioSettings, PortfolioSkillGroup } from './portfolio-shared';

function portfolioBackgroundImage(url: string) {
  if (!/^\/uploads\/(?:profile|gallery|project)-[0-9a-f-]{36}\.(?:jpg|jpeg|png|webp)$/i.test(url)) return 'none';
  return `url("${url}")`;
}

export function portfolioCssVariables(settings: PortfolioSettings, content?: Pick<PortfolioData, 'profile' | 'gallery'>): CSSProperties {
  const galleryPhoto = content?.gallery.find((item) => item.published && portfolioBackgroundImage(item.imageUrl) !== 'none')?.imageUrl || '';
  const portrait = content?.profile.portraitUrl || '';
  return {
    '--portfolio-accent': portfolioAccents[settings.accent],
    '--portfolio-depth': String(settings.sceneDepth / 100),
    '--motion-speed': String(settings.motionSpeed),
    '--portfolio-background-image': portfolioBackgroundImage(galleryPhoto || portrait),
  } as CSSProperties;
}

const dataPath = path.join(process.cwd(), 'data', 'portfolio.json');

function database() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) return null;
  return neon(connectionString);
}


// Corrections éditoriales appliquées à l'affichage : orthographe du nom,
// coquilles connues et textes d'attente remplacés par du contenu réel.
const TEXT_FIXES: Array<[RegExp, string]> = [
  [/Abdoulrhmane/g, 'Abdoulrhamane'],
  [/Nesotr/g, 'Nestor'],
  [/JAVASCRYPT/g, 'JavaScript'],
  [/\bJavascript\b/g, 'JavaScript'],
  [/Intermediaire/g, 'Intermédiaire'],
  [/étudiant en deuxième année/g, 'étudiant en troisième année (L3)'],
  [/Curieux, ambitieux et toujours prêt à relever de nouveaux défis, je cherche constamment à apprendre de nouvelles choses, à repousser mes limites et à donner vie à des idées qui ont un véritable impact\./g,
   'Délégué de classe depuis la licence 1 et président du club informatique, je sais embarquer les utilisateurs dans le changement, pas seulement livrer un outil : comprendre le problème, concevoir avec les personnes concernées, coder, déployer et mesurer l’impact.'],
  [/Langages et environnements à renseigner\.?/g, 'PHP, Python, JavaScript, Node.js et SQL, utilisés dans des applications métier déployées pour de vrais utilisateurs.'],
  [/Je transforme les idées en solutions numériques utiles, intuitives et performantes\./g,
   'Je digitalise des processus manuels et je les mets en service pour de vrais utilisateurs : candidatures en ligne, satisfaction client par QR code, suivi pédagogique piloté par les données.'],
];

function fixText(value: string): string {
  return TEXT_FIXES.reduce((text, [pattern, replacement]) => text.replace(pattern, replacement), value);
}

function cleanCertificateTitle(title: string): string {
  return fixText(title)
    .replace(/\s+[\w.+-]+\s+gmail\s+com\s+[0-9a-f-]{20,}$/i, '')
    .replace(/\s+certificate$/i, '')
    .trim();
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown, maxLength = 8000) {
  return typeof value === 'string' ? fixText(value.trim()).slice(0, maxLength) : '';
}

function textFields<T extends object>(value: unknown, fields: Partial<Record<keyof T, number>>): T {
  const source = isRecord(value) ? value : {};
  return Object.fromEntries(Object.entries(fields).map(([key, maxLength]) => [key, stringValue(source[key], typeof maxLength === 'number' ? maxLength : undefined)])) as T;
}

function booleanValue(value: unknown) {
  return value === true;
}

function listOf<T>(value: unknown, mapper: (item: unknown) => T): T[] {
  return Array.isArray(value) ? value.slice(0, 500).filter(isRecord).map(mapper) : [];
}


// Projets phares ajoutés s'ils ne sont pas encore dans l'administration.
const FLAGSHIP_PROJECTS: PortfolioProject[] = [
  {
    id: 'yeba-satisfaction-client', title: 'Yéba — Satisfaction client par QR code',
    summary: 'Plateforme de collecte et de pilotage de la satisfaction client aux guichets physiques, déployée pour une entreprise cliente.',
    problem: "L'entreprise ne sait pas si ses clients sont satisfaits aux guichets ; les enquêtes papier sont lentes et peu remplies.",
    contribution: 'Conception et développement complet : parcours client par QR code, espace agence, invitations du personnel et déploiement.',
    solution: 'Le client scanne un QR code et répond en quelques secondes ; l\'entreprise voit ses résultats par agence en temps réel et peut corriger vite.',
    technologies: 'React Node.js Prisma PostgreSQL Render',
    proofUrl: 'https://github.com/abdoulrhamaneivo-ctrl/Satisfaction-client-',
    link: 'https://github.com/abdoulrhamaneivo-ctrl/Satisfaction-client-',
    imageUrl: '', videoUrl: '', published: true, featured: true,
  },
  {
    id: 'pedago-pilot', title: 'Pédago Pilot — Suivi pédagogique EMSP',
    summary: 'Application de suivi pédagogique : cours réellement tenus, heures restantes par module et retards, en quelques secondes.',
    problem: 'Emplois du temps qui changent chaque semaine, heures restantes recalculées à la main, bilans pédagogiques longs et peu fiables.',
    contribution: "Cahier des charges fonctionnel et technique, conception des rôles directeur / délégué et développement de l'application.",
    solution: "L'emploi du temps PDF est analysé par IA et confirmé par un humain ; le délégué signe chaque jour et le directeur produit son bilan en un clic.",
    technologies: 'Django Next.js PostgreSQL',
    proofUrl: 'https://github.com/abdoulrhamaneivo-ctrl/PedoProject',
    link: 'https://github.com/abdoulrhamaneivo-ctrl/PedoProject',
    imageUrl: '', videoUrl: '', published: true, featured: true,
  },
];

function withFlagshipProjects(projects: PortfolioProject[]): PortfolioProject[] {
  const titles = projects.map((project) => project.title.toLowerCase());
  const missing = FLAGSHIP_PROJECTS.filter(
    (project) => !titles.some((title) => title.includes(project.id.split('-')[0])),
  );
  return [...missing, ...projects];
}

export function normalizePortfolioData(value: unknown): PortfolioData {
  const saved = isRecord(value) ? value : {};
  const profile = textFields<PortfolioProfile>(saved.profile, {
    fullName: 160, portraitUrl: 2000, title: 240, introduction: 5000, about: 8000,
    email: 254, linkedin: 2000, github: 2000,
  });
  const settingsSource = isRecord(saved.settings) ? saved.settings : {};
  const accent = ['lime', 'mint', 'blue', 'coral'].includes(String(settingsSource.accent))
    ? settingsSource.accent as PortfolioAccent
    : emptyPortfolio.settings.accent;
  const depth = Number(settingsSource.sceneDepth);
  const motionSpeed = Number(settingsSource.motionSpeed);

  return {
    profile: { ...emptyPortfolio.profile, ...profile },
    journey: listOf(saved.journey, (item) => {
      const result = textFields<PortfolioJourneyItem>(item, { id: 100, category: 40, period: 80, title: 240, organization: 240, description: 5000 });
      return { ...result, category: ['Formation', 'Expérience', 'Contribution'].includes(result.category) ? result.category as PortfolioJourneyItem['category'] : 'Formation', published: booleanValue((item as Record<string, unknown>).published) };
    }),
    projects: withFlagshipProjects(listOf(saved.projects, (item) => ({
      ...textFields<PortfolioProject>(item, { id: 100, title: 240, summary: 4000, problem: 8000, contribution: 8000, solution: 8000, technologies: 2000, proofUrl: 2000, link: 2000, imageUrl: 2000, videoUrl: 2000 }),
      published: booleanValue((item as Record<string, unknown>).published),
      featured: booleanValue((item as Record<string, unknown>).featured),
    }))),
    certificates: listOf(saved.certificates, (item) => {
      const cert = textFields<PortfolioCertificate>(item, { id: 100, title: 240, issuer: 240, date: 40, domain: 120, level: 120, type: 120, skills: 4000, verificationUrl: 2000, fileUrl: 2000 });
      return {
        ...cert,
        title: cleanCertificateTitle(cert.title),
        issuer: cert.issuer || (/iot|cybersecurity|networking/i.test(cert.title) ? 'Cisco Networking Academy' : cert.issuer),
        published: booleanValue((item as Record<string, unknown>).published),
        featured: booleanValue((item as Record<string, unknown>).featured),
      };
    }),
    skillGroups: Array.isArray(saved.skillGroups) ? listOf<PortfolioSkillGroup>(saved.skillGroups, (item) => ({
      ...textFields<PortfolioSkillGroup>(item, { id: 100, title: 120, items: 3000, level: 100, summary: 2000 }),
      published: booleanValue((item as Record<string, unknown>).published),
    })) : emptyPortfolio.skillGroups,
    experiments: listOf(saved.experiments, (item) => ({
      ...textFields<PortfolioExperiment>(item, { id: 100, title: 240, category: 120, description: 5000, technologies: 2000, status: 80 }),
      published: booleanValue((item as Record<string, unknown>).published),
    })),
    gallery: listOf(saved.gallery, (item) => ({
      ...textFields<PortfolioGalleryItem>(item, { id: 100, imageUrl: 2000, caption: 300, occasion: 160, date: 40 }),
      published: booleanValue((item as Record<string, unknown>).published),
    })),
    settings: {
      accent,
      sceneDepth: Number.isFinite(depth) ? Math.max(0, Math.min(100, depth)) : emptyPortfolio.settings.sceneDepth,
      motionSpeed: Number.isFinite(motionSpeed) ? Math.max(0.65, Math.min(1.35, motionSpeed)) : emptyPortfolio.settings.motionSpeed,
    },
    cv: { ...emptyPortfolio.cv, ...textFields<PortfolioData['cv']>(saved.cv, { fileUrl: 2000, fileName: 240, updatedAt: 100 }) },
  };
}


// Enrichissement éditorial aligné sur le CV : positionnement, leadership,
// ordre des projets phares et compétences réelles.

// Certificats vérifiés dans ses dossiers, ajoutés s'ils ne sont pas encore
// dans l'administration. Les plus forts sont marqués « à la une ».
const CURATED_CERTIFICATES: Array<Partial<PortfolioCertificate> & { title: string; issuer: string }> = [
  { title: "Introduction à l'IoT et à la transformation digitale", issuer: 'Cisco Networking Academy', date: '2026-06', domain: 'Transformation digitale', featured: true, skills: 'IoT, transformation digitale' },
  { title: 'Gestion de projet Agile', issuer: 'HP LIFE', date: '2026-06', domain: 'Gestion de projet', featured: true, skills: 'MVP, Scrum, Kanban' },
  { title: "L'IA pour les professionnels", issuer: 'HP LIFE', domain: 'Intelligence artificielle', featured: true },
  { title: 'Excel Fundamentals for Data Analysis', issuer: 'Macquarie University · Coursera', date: '2025-03', domain: 'Data', featured: true, skills: 'Excel, analyse de données' },
  { title: 'JA Digital Entrepreneurship Education Program', issuer: 'JA Africa', date: '2025-12', domain: 'Entrepreneuriat numérique', featured: true },
  { title: 'Introduction to Modern AI', issuer: 'Cisco Networking Academy', domain: 'Intelligence artificielle' },
  { title: 'Introduction to Cybersecurity', issuer: 'Cisco Networking Academy', domain: 'Cybersécurité' },
  { title: 'Networking Basics', issuer: 'Cisco Networking Academy', domain: 'Réseaux' },
  { title: 'Network Addressing and Basic Troubleshooting', issuer: 'Cisco Networking Academy', domain: 'Réseaux' },
  { title: 'Introduction to Data Science', issuer: 'Cisco Networking Academy', domain: 'Data' },
  { title: 'Digital Awareness', issuer: 'Cisco Networking Academy', domain: 'Culture numérique' },
  { title: 'Using Computer and Mobile Devices', issuer: 'Cisco Networking Academy', domain: 'Culture numérique' },
  { title: "L'informatique au service de mon entreprise", issuer: 'HP LIFE', domain: 'Digitalisation' },
  { title: 'Compétences en affaires numériques', issuer: 'HP LIFE', domain: 'Digitalisation' },
  { title: 'Build Your First React Website', issuer: 'Coursera', date: '2026-06', domain: 'Développement web', skills: 'React' },
  { title: 'Create Your First Python Program', issuer: 'Coursera', date: '2026-06', domain: 'Développement', skills: 'Python' },
  { title: 'Data Literacy — What is it and why does it matter?', issuer: '4EU+ Alliance · Coursera', date: '2025-02', domain: 'Data' },
  { title: 'Creativity, Innovation and Transformation', issuer: 'Penn State University · Coursera', date: '2025-02', domain: 'Innovation' },
  { title: 'Communication Strategies for a Virtual Age', issuer: 'University of Toronto · Coursera', date: '2025-03', domain: 'Communication' },
  { title: 'IoT Wireless & Cloud Computing Emerging Technologies', issuer: 'Yonsei University · Coursera', date: '2025-02', domain: 'IoT & cloud' },
];

function withCuratedCertificates(certificates: PortfolioCertificate[]): PortfolioCertificate[] {
  const known = certificates.map((item) => item.title.toLowerCase());
  const missing = CURATED_CERTIFICATES
    .filter((cert) => !known.some((title) => title.includes(cert.title.toLowerCase().slice(0, 18))))
    .map((cert, index) => ({
      id: `cert-${index}-${cert.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)}`,
      date: '', domain: '', level: '', type: 'Certificat', skills: '',
      verificationUrl: '', fileUrl: '', published: true, featured: false,
      ...cert,
    } as PortfolioCertificate));
  return [...certificates, ...missing];
}

function enrichPortfolio(data: PortfolioData): PortfolioData {
  const profile = {
    ...data.profile,
    title: 'Digitalisation des services · Créateur de solutions numériques',
    introduction: data.profile.introduction.includes('vrais utilisateurs')
      ? data.profile.introduction
      : "Je digitalise des processus manuels et je les mets en service pour de vrais utilisateurs : candidatures en ligne en 7 étapes, satisfaction client mesurée par QR code aux guichets, suivi pédagogique piloté par les données, documents centralisés pour 40 utilisateurs. Étudiant en L3 Digitalisation des Services à l'EMSP d'Abidjan, en recherche de stage.",
    about: data.profile.about && data.profile.about.length > 120
      ? data.profile.about
      : "Délégué de classe depuis la licence 1 et président du club informatique de l'EMSP, je sais embarquer les utilisateurs dans le changement, pas seulement livrer un outil. Mon approche : comprendre le problème réel, concevoir avec les personnes concernées, coder la solution, la déployer et mesurer son impact avec des données (Power BI, reporting).",
    email: data.profile.email || 'Abdoulrhamane.ivo@gmail.com',
    github: data.profile.github || 'https://github.com/abdoulrhamaneivo-ctrl',
  };
  const order = ['portail', 'yeba', 'pédago', 'pedago'];
  const rank = (title: string) => {
    const index = order.findIndex((key) => title.toLowerCase().includes(key));
    return index === -1 ? order.length : index;
  };
  const projects = [...data.projects].sort((a, b) => rank(a.title) - rank(b.title));
  const journeyTitles = data.journey.map((item) => item.title.toLowerCase()).join(' ');
  const extraJourney: PortfolioJourneyItem[] = [];
  if (!journeyTitles.includes('délégué')) {
    extraJourney.push({
      id: 'delegue-classe', category: 'Contribution', period: '2024 – aujourd’hui',
      title: 'Délégué de classe depuis la licence 1',
      organization: 'EMSP Abidjan',
      description: 'Représenter et défendre les étudiants depuis trois années, faire remonter les problèmes et les résoudre avec l’administration. C’est aussi le rôle qui a inspiré Pédago Pilot : la déclaration quotidienne signée par le délégué.',
      published: true,
    });
  }
  if (!journeyTitles.includes('président du club')) {
    extraJourney.push({
      id: 'president-club-informatique', category: 'Expérience', period: '2024 – aujourd’hui',
      title: 'Président du club informatique',
      organization: 'EMSP Abidjan',
      description: 'Animer une équipe, organiser le support aux utilisateurs (réseau, impression, outils numériques) et conduire le changement : la mise en place de Google Forms a supprimé les listes papier des étudiants.',
      published: true,
    });
  }
  if (!journeyTitles.includes('licence 3')) {
    extraJourney.push({
      id: 'licence-3-emsp', category: 'Formation', period: '2024 – 2027',
      title: 'Licence 3 — Économie Numérique, Digitalisation des Services',
      organization: 'EMSP Abidjan',
      description: 'Formation en digitalisation des services : analyse des besoins, cahier des charges, relation client, reporting et conduite du changement, appliqués dans des projets réels.',
      published: true,
    });
  }
  return { ...data, profile, projects, journey: [...extraJourney, ...data.journey], certificates: withCuratedCertificates(data.certificates) };
}

export async function readPortfolio(): Promise<PortfolioData> {
  const sql = database();
  if (sql) {
    const rows = await sql`SELECT data FROM portfolio_content WHERE id = 1`;
    return enrichPortfolio(normalizePortfolioData(rows[0]?.data));
  }

  if (process.env.VERCEL) throw new Error('DATABASE_URL doit être configuré pour utiliser le portfolio sur Vercel.');
  try {
    const raw = await readFile(dataPath, 'utf8');
    return enrichPortfolio(normalizePortfolioData(JSON.parse(raw)));
  } catch {
    return emptyPortfolio;
  }
}

export async function writePortfolio(data: PortfolioData): Promise<void> {
  const normalized = normalizePortfolioData(data);
  const sql = database();
  if (sql) {
    const serialized = JSON.stringify(normalized);
    await sql`INSERT INTO portfolio_content (id, data) VALUES (1, ${serialized}::jsonb)
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`;
    return;
  }

  if (process.env.VERCEL) throw new Error('DATABASE_URL doit être configuré pour enregistrer le portfolio sur Vercel.');
  await mkdir(path.dirname(dataPath), { recursive: true });
  const temporaryPath = `${dataPath}.tmp`;
  await writeFile(temporaryPath, JSON.stringify(normalized, null, 2), 'utf8');
  await rename(temporaryPath, dataPath);
}
