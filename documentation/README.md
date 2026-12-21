# 📚 Documentation de PO-UX-UI-DATA

Index vérifié le 21 décembre 2026.

Pour démarrer, suivez [l’installation du README principal](../ReadMe.md#installation). Vous y trouverez les prérequis Node.js 24, la configuration Firebase et les commandes npm. Les [résultats des vérifications](../ReadMe.md#vérifications) regroupent les tests, la couverture, le lint, la compilation et l’audit des dépendances.

Certains guides décrivent une version antérieure du projet. Pour les versions et commandes actuelles, consultez [package.json](../package.json), [package-lock.json](../package-lock.json) et [.nvmrc](../.nvmrc).

## Choisir un guide

| Besoin | Ressources |
| --- | --- |
| Comprendre le produit | [Fonctionnalités et écrans](../ReadMe.md#fonctionnalités) · [Règles de gestion](./business-rules.md) |
| Développer une fonctionnalité | [Guide développeur](./developer-guide.md) · [Services et hooks](./api-guide.md) · [Aide-mémoire](./cheatsheet.md) |
| Contribuer et tester | [Conventions](./contributing.md) · [Stratégie de test](./testing-guide.md) · [Configuration Jest](../jest.config.js) |
| Préparer un déploiement | [Guide de sécurité](./security-guide.md) · [Analyse des performances](./PERFORMANCE_OPTIMIZATION.md) · [Optimisations Lighthouse](./LIGHTHOUSE_OPTIMIZATIONS.md) |

## Modules et données

### Tableau de bord et indicateurs

- [Tableau de bord UX](./dashboard-ux-dynamique-etape1.md) et [métriques utilisateurs](./dynamic-user-metrics.md).
- [Page des KPI et livrables BI](./metrics-dynamic-page.md) et [exemples de KPI produit](./guide-seed-po-kpis.md).

### Analyse et wireframes

- [Formats, limites et erreurs des wireframes](../public/wireframes/README.md) et [architecture technique](./wireframes-architecture.md).
- [Historique de la migration du stockage](./wireframes-migration-summary.md) et [évolution de la user story US-035](./us-035-update.md).

Les fichiers image sont écrits dans `public/wireframes/`. Les grilles et les métadonnées utilisent Firestore. Pour tester cette fonctionnalité, configurez Firebase et utilisez un serveur disposant d’un répertoire accessible en écriture.

### Backlog et sprints

- [Organisation du sprint et liens entre les tâches](./sprint-workflow-fix.md).
- [Création automatique des tâches](./sprint-auto-tasks.md).
- [Architecture de la Definition of Done](./definition-of-done-architecture.md).

## Routes API

| Méthode et route | Comportement | Code |
| --- | --- | --- |
| `POST /api/ai/us-quality` | Valide la user story avec Zod et renvoie une analyse simulée. Une entrée invalide au regard du schéma produit un statut 400 avec les détails de validation. | [Route](../app/api/ai/us-quality/route.ts) · [Test](../tests/api/us-quality-route.test.ts) |
| `POST /api/upload-wireframe` | Contrôle le nom, l’extension, le type MIME et la taille avant d’écrire le fichier. | [Route](../app/api/upload-wireframe/route.ts) · [Tests](../tests/api/upload-wireframe-route.test.ts) |
| `DELETE /api/delete-wireframe` | Supprime le fichier local. Le service met ensuite à jour Firestore si la suppression a réussi. | [Route](../app/api/delete-wireframe/route.ts) · [Tests](../tests/api/delete-wireframe-route.test.ts) |

Pour vérifier les trois routes depuis la racine du dépôt, lancez `npm test -- tests/api`. Les tests des fichiers locaux utilisent des simulations du système de fichiers.

## Maintenance des dépendances

Le projet utilise Next.js 16 et React 18. Consultez la [stack technique](../ReadMe.md#stack-technique) avant une migration majeure.

Les règles `overrides` du [manifeste npm](../package.json) concernent `sharp` ainsi que `glob` et `minimatch` dans les outils de test. Pour réévaluer ces deux dernières règles, inspectez les versions demandées par Jest et `test-exclude` avec `npm ls glob minimatch`. Vérifiez ensuite l’installation avec `npm ci`, la couverture avec `npm run test:coverage` et les alertes avec `npm audit`.

Les deux commandes `seed:*` du manifeste font appel à des fichiers du dossier `scripts/`, exclu du dépôt par [.gitignore](../.gitignore). Elles ne sont pas disponibles après un simple clonage.

## Historique et décisions techniques

Ces documents conservent les constats et objectifs de leur époque. Leurs mesures et échéances peuvent différer de l’état actuel.

- [Audit des dépendances du 18 novembre 2026](./AUDIT-DEPENDANCES-2026-11-18.md) et [mise à jour de Next.js et Node.js](./DEPENDENCY-UPDATES-2026-11-18.md).
- [Corrections ESLint et effets React](./eslint-useeffect-fixes.md) et [résolution des problèmes de chargement](./fix-loading-issues.md).
- [Feuille de route initiale](./roadmap-development.md), [résumé exécutif](./executive-summary.md) et [bilan technique antérieur](./project-final-state.md).
- [Journal des changements](../CHANGELOG.md).

## Ressources

- [Dépôt GitHub](https://github.com/Florence-Martin/PO-UX-UI-DATA) · [Florence Martin](https://www.linkedin.com/in/florence-martin-922b3861/)
- [Next.js](https://nextjs.org/docs) · [TypeScript](https://www.typescriptlang.org/docs/) · [Tailwind CSS 3](https://v3.tailwindcss.com/docs) · [Firebase](https://firebase.google.com/docs) · [shadcn/ui](https://ui.shadcn.com/)
