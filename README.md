# Portfolio — Abdoulrhamane Ivo

Portfolio professionnel personnel présentant mon parcours, mes projets numériques, mes compétences et mes certifications.

**Site en ligne :** https://portfolio-abdoulrhamane.vercel.app/cv  
**GitHub :** https://github.com/abdoulrhamaneivo-ctrl

## Objectif

Ce portfolio centralise la présentation de mes réalisations en développement web, digitalisation des services et conception de solutions numériques. Il est conçu pour rendre les projets et les documents professionnels faciles à consulter.

## Fonctionnalités

- Présentation du profil et du parcours.
- CV consultable en ligne.
- Bibliothèque de certificats et de documents.
- Catalogue de projets avec publication et gestion depuis un espace d’administration protégé.
- Gestion du contenu et des fichiers envoyés.

## Stack technique

- Next.js et React avec TypeScript.
- Tailwind CSS.
- Neon Postgres pour les données en production.
- Stockage objet pour les documents.
- Déploiement web sur Vercel.

Les versions précises des dépendances sont définies dans `package.json` et `package-lock.json`.

## Lancer en local

Prérequis : Node.js et npm.

```bash
git clone https://github.com/abdoulrhamaneivo-ctrl/portofolioabdoulivo.git
cd portofolioabdoulivo
npm install
cp .env.example .env.local
npm run dev
```

Ouvrir ensuite http://localhost:3000.

Pour vérifier une version de production :

```bash
npm run build
npm run start
```

L’espace d’administration utilise les variables décrites dans `.env.example`. Ne partage pas les identifiants d’administration et ne commite jamais `.env.local`, des certificats privés ou des documents personnels.

## Stockage et déploiement

En local, le projet peut utiliser les données et fichiers du répertoire de travail. En production, la configuration s’appuie sur Neon et le stockage objet, avec les variables configurées dans l’environnement Vercel.

Vérifier les quotas et conditions des services d’hébergement avant tout usage commercial ou institutionnel.

## Structure principale

```
src/        Application Next.js
public/     Ressources statiques
db/         Ressources liées aux données
scripts/    Scripts utilitaires
```

## Auteur

**Abdoulrhamane Ivo**  
Étudiant en Digitalisation des services — EMSP  
Langues : français et anglais.


## Documentation complémentaire

- [README de profil GitHub prêt à publier](docs/GITHUB_PROFILE_README.md)
- [Catalogue des projets](docs/PROJECTS.md)
- [Guide de présentation des projets et des preuves à préparer](docs/PROJECT_PRESENTATION_GUIDE.md)
