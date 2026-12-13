export type PortfolioProfile = {
  fullName: string;
  portraitUrl: string;
  title: string;
  introduction: string;
  about: string;
  email: string;
  linkedin: string;
  github: string;
};

export type PortfolioProject = {
  id: string;
  title: string;
  summary: string;
  problem: string;
  contribution: string;
  solution: string;
  technologies: string;
  proofUrl: string;
  link: string;
  imageUrl: string;
  videoUrl: string;
  published: boolean;
  featured: boolean;
};

export type PortfolioJourneyItem = {
  id: string;
  category: 'Formation' | 'Expérience' | 'Contribution';
  period: string;
  title: string;
  organization: string;
  description: string;
  published: boolean;
};

export type PortfolioCertificate = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  domain: string;
  level: string;
  type: string;
  skills: string;
  verificationUrl: string;
  fileUrl: string;
  published: boolean;
  featured: boolean;
};

export type PortfolioExperiment = {
  id: string;
  title: string;
  category: string;
  description: string;
  technologies: string;
  status: string;
  published: boolean;
};

export type PortfolioGalleryItem = {
  id: string;
  imageUrl: string;
  caption: string;
  occasion: string;
  date: string;
  published: boolean;
};

export type PortfolioSkillGroup = {
  id: string;
  title: string;
  items: string;
  level: string;
  summary: string;
  published: boolean;
};

export type PortfolioAccent = 'lime' | 'mint' | 'blue' | 'coral';

export type PortfolioSettings = {
  accent: PortfolioAccent;
  sceneDepth: number;
  motionSpeed: number;
};

export type PortfolioData = {
  profile: PortfolioProfile;
  journey: PortfolioJourneyItem[];
  projects: PortfolioProject[];
  certificates: PortfolioCertificate[];
  skillGroups: PortfolioSkillGroup[];
  experiments: PortfolioExperiment[];
  gallery: PortfolioGalleryItem[];
  settings: PortfolioSettings;
  cv: { fileUrl: string; fileName: string; updatedAt: string };
};

export const emptyPortfolio: PortfolioData = {
  profile: { fullName: '', portraitUrl: '', title: '', introduction: '', about: '', email: '', linkedin: '', github: '' },
  journey: [],
  projects: [],
  certificates: [],
  skillGroups: [
    { id: 'programming', title: 'Programmation', items: 'PHP, Python, JavaScript, Node.js, SQL', level: 'Intermédiaire', summary: 'Applications métier, API et déploiement pour de vrais utilisateurs.', published: true },
    { id: 'networks', title: 'Réseaux & assistance', items: 'LAN / Wi-Fi, TCP/IP, DHCP, DNS, Active Directory, Windows Server', level: 'Pratique', summary: 'Administration réseau et assistance aux utilisateurs depuis 2024.', published: true },
    { id: 'office', title: 'Pilotage & bureautique', items: 'Power BI, MS Project, Excel, Microsoft 365', level: 'Pratique', summary: 'Tableaux de bord, reporting et planning de projet.', published: true },
    { id: 'project-management', title: 'Digitalisation de services', items: 'Analyse des besoins, cahier des charges, relation client, conduite du changement', level: 'Pratique', summary: 'Prendre un processus manuel, le digitaliser et le faire adopter.', published: true },
  ],
  experiments: [],
  gallery: [],
  settings: { accent: 'lime', sceneDepth: 54, motionSpeed: 1 },
  cv: { fileUrl: '', fileName: '', updatedAt: '' },
};

export const portfolioAccents: Record<PortfolioAccent, string> = {
  lime: '#C7F36B',
  mint: '#8EE1B5',
  blue: '#9BB9FF',
  coral: '#FF9B7A',
};
