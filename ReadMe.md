# 🧭 PO-UX-UI-DATA

**Where product discovery, design and development meet.**

Ce cockpit collaboratif permet aux équipes produit de passer de la recherche utilisateur au suivi des livraisons. Une équipe peut y rédiger des user stories, les prioriser, planifier un sprint et suivre ses indicateurs.

![Tests](https://img.shields.io/badge/Tests-227%20passing-brightgreen)
![Couverture des lignes](https://img.shields.io/badge/Lines-72.07%25-yellow)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue)
![Next.js](https://img.shields.io/badge/Next.js-16.5.3-black)
![Licence](https://img.shields.io/badge/License-MIT-green)

[Installation](#installation) · [Fonctionnalités](#fonctionnalités) · [Vérifications](#vérifications) · [Stack technique](#stack-technique) · [Documentation](#documentation)

> **Mode démonstration** — Utilisez un projet Firebase de test et des données fictives. Avant de mettre l’application en production, vérifiez l’authentification, les rôles, les règles Firestore et les droits d’accès aux routes d’administration et aux API.

## Installation

Le projet utilise **Node.js 24.x à partir de 24.12.0**. La version minimale tient compte du SDK Firebase. Les vérifications du 21 décembre 2026 ont été réalisées avec Node.js 24.24.0 et npm 11.21.3.

### 1. Préparer le projet

```bash
git clone https://github.com/Florence-Martin/PO-UX-UI-DATA.git
cd PO-UX-UI-DATA

# Avec nvm, installer et activer Node.js 24 depuis .nvmrc
nvm install

# Installer les versions exactes de package-lock.json
npm ci
cp .env.example .env.local
```

Si vous gérez Node.js sans nvm, vérifiez la version avec `node -v` et passez directement à `npm ci` après le clonage.

### 2. Configurer Firebase

Dans un projet Firebase de test, enregistrez une application Web et activez Cloud Firestore. Dans `.env.local`, remplacez les six valeurs `NEXT_PUBLIC_FIREBASE_*` du [modèle](./.env.example) par celles de votre application. Ces paramètres sont utilisés par [lib/firebase.ts](./lib/firebase.ts) et [lib/auth.ts](./lib/auth.ts).

Les variables `NEXT_PUBLIC_*` sont accessibles au navigateur. Gardez les clés privées et les identifiants de service hors de ces variables. Ne versionnez pas `.env.local`.

### 3. Lancer l’application

```bash
npm run dev
```

Ouvrez [localhost:3000](http://localhost:3000). Redémarrez le serveur après toute modification de `.env.local`.

## Fonctionnalités

| Page | Utilisation |
| --- | --- |
| Tableau de bord · `/` | Consulter la feuille de route, les KPI, les métriques utilisateurs et l’activité récente. |
| Analyse · `/analysis` | Préparer les questionnaires et entretiens, créer des personas et des scénarios, rédiger des user stories et organiser les wireframes. |
| Backlog · `/backlog` | Rechercher les user stories et les prioriser avec la méthode MoSCoW. |
| Sprints · `/sprint` | Planifier un sprint, suivre les tâches dans le Kanban, vérifier les critères de fin et consulter les bilans de clôture. |
| Indicateurs et BI · `/metrics` | Documenter les KPI et suivre les livrables BI. |
| Validation · `/validation` | Consulter les checklists, le diagramme de données et les règles de gestion. |
| Confidentialité · `/privacy-policy` | Comprendre quelles données sont enregistrées, qui peut y accéder et comment demander leur modification ou leur suppression. |

### Clôture et historique des sprints

Dans **Sprints → Sprint actif → Audit DoD**, vérifiez les critères de fin (*Definition of Done*) de chaque user story. À la clôture, vous pouvez renvoyer les stories incomplètes au backlog. Firestore conserve le bilan du sprint pour que les modifications ultérieures des stories ne changent pas les résultats.

Dans **Sprints → Historique** (`/sprint?tab=history`), les vues **Cartes** et **Timeline** présentent les mêmes bilans. Le filtre permet d’afficher tous les sprints clôturés ou seulement les trois ou six derniers.

- **Vélocité** — Seuls les points des stories livrées sont comptés. Les stories reportées indiquent leur sprint de destination. Si le bilan historique manque, les résultats apparaissent comme « Indéterminé ».
- **Revue et rétrospective** — Enregistrez séparément dans Firestore la date et le compte rendu de chaque réunion. Si la date est inconnue, laissez le champ vide.

### Confidentialité de la démonstration

La [bannière d’accueil](./components/GDPRBanner.tsx) renvoie à la [politique de confidentialité](./app/privacy-policy/page.tsx). Les contenus saisis ne sont pas anonymisés automatiquement. Utilisez des données fictives, y compris dans les comptes rendus et les fichiers importés.

### Wireframes

Dans **Analyse → Wireframes**, configurez une grille de 1 à 8 colonnes et de 1 à 6 lignes. Les images PNG, JPEG ou WebP sont limitées à 5 Mio chacune. L’application écrit les fichiers dans `public/wireframes/` et enregistre les grilles et les métadonnées dans Firestore. Consultez le [guide des wireframes](./public/wireframes/README.md) pour les contraintes de stockage et les erreurs d’import.

### Fonctions en démonstration

- L’onglet **Sprints → Vélocité** affiche un [graphique de burndown](./components/sprint/SprintVelocity.tsx) avec des données d’exemple sur sept jours. Pour consulter les points réellement livrés par sprint, ouvrez **Sprints → Historique**.
- La route [POST /api/ai/us-quality](./app/api/ai/us-quality/route.ts) valide les données avec Zod et renvoie une analyse prédéfinie. Elle n’appelle aucun modèle externe.
- L’onglet [Tests API](./components/validation/ApiTesting.tsx) affiche des exemples de requêtes et de résultats. Pour exécuter les tests automatisés des routes, utilisez `npm test -- tests/api`.
- Les boutons [Maquettes HD et Design System](./components/analysis/Wireframes.tsx) redirigent actuellement vers `/not-found`.

## Vérifications

Résultats locaux du **21 décembre 2026** après la [correction de l’historique des sprints](https://github.com/Florence-Martin/PO-UX-UI-DATA/commit/e407fa53d1b61535667480db58d3291359ccf380).

| Commande | Résultat |
| --- | --- |
| `npm run type-check` | Aucune erreur TypeScript |
| `npm run lint` | 0 erreur et 21 avertissements |
| `npm run test:coverage -- --runInBand` | 227 tests réussis dans 25 suites |
| `npm run build` | Compilation de production réussie avec Turbopack sur une copie propre du projet |

Jest mesure **72,07 % des lignes**, 71,67 % des instructions, 65,45 % des branches et 72,35 % des fonctions sur les fichiers inclus dans le rapport. La [configuration Jest](./jest.config.js) ne demande pas de mesurer tous les fichiers du dépôt.

Lors de la [mise à jour des dépendances](https://github.com/Florence-Martin/PO-UX-UI-DATA/commit/be4874c255119d368cb9e81bfc2c10c7de33fa3e) du 21 décembre 2026, `npm audit` n’a signalé aucune vulnérabilité, dépendances de développement incluses.

### Autres commandes

| Commande | Effet |
| --- | --- |
| `npm test` / `npm run test:watch` | Exécuter les tests une fois ou en continu. |
| `npm run start` | Servir l’application après `npm run build`. |
| `npm run lint:fix` | Appliquer les corrections automatiques d’ESLint. |
| `npm run format:check` / `npm run format` | Vérifier ou appliquer le formatage Prettier. |
| `npm run clean` | Supprimer `.next` et réinstaller les dépendances avec `npm ci` en conservant le verrouillage. |

## Stack technique

- Next.js 16.5.3 avec App Router, React 18.3.1 et TypeScript 5.9.3 en mode strict.
- Tailwind CSS 3.4.19, composants shadcn/ui et Radix UI, icônes Lucide.
- Chart.js, Recharts et Framer Motion pour les graphiques et animations.
- Firebase 13.5.1 et Firestore pour les données métier, dont les sprints, personas et KPI.
- Jest 30.5.2, ts-jest, ESLint et Prettier pour les contrôles.

Les versions déclarées figurent dans [package.json](./package.json) et les versions installées par `npm ci` dans [package-lock.json](./package-lock.json). Next.js 16 signale la fin de prise en charge de React 18 pour Next.js 17. Prévoyez la migration des composants concernés avant ce changement de version.

## Documentation

- [Index technique](./documentation/README.md) — guides de développement, architecture et historique.
- [Règles de gestion](./documentation/business-rules.md) — contenu affiché dans l’onglet de validation.
- [Guide API](./documentation/api-guide.md) — services et hooks.
- [Guide de contribution](./documentation/contributing.md) — conventions du projet.
- [Historique du projet](./documentation/README.md#historique-et-décisions-techniques) — feuille de route, bilans et travaux de maintenance.

## Licence et attribution

Projet conçu par **Florence Martin – Product Owner / UX-UI / Developer** et distribué sous [licence MIT](./LICENSE).
