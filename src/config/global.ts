export const globalConfig = {
  site: {
    name: "The Living Portfolio",
    author: "Abdoulrhamane Ivo",
    description: "Un portfolio vivant : projets numériques, parcours, expérimentations et apprentissages documentés.",
    url: "/"
  },
  navigation: {
    aria: "Navigation principale",
    // Ordre du parcours recruteur : accueil → projets → compétences →
    // certifications → profil → CV → contact. Le laboratoire et les
    // articles restent accessibles par URL directe, hors navigation.
    items: [
      { title: "Accueil", href: "/" },
      { title: "Projets", href: "/projects" },
      { title: "Compétences", href: "/competences" },
      { title: "Certifications", href: "/certifications" },
      { title: "Profil", href: "/about" },
      { title: "CV", href: "/cv" },
      { title: "Contact", href: "/about#contact" }
    ]
  },
  footer: {
    aria: "Navigation de pied de page",
    copyright: "© 2026 The Living Portfolio. Tous droits réservés.",
    social: {
      twitter: "#",
      github: "#",
      email: ""
    }
  }
} as const; 
