# 📐 Images des wireframes

Dans `/analysis`, ouvrez **Wireframes**, configurez la grille (1 à 8 colonnes et 1 à 6 lignes), puis sélectionnez une case pour ajouter une image. Pour préparer l’environnement local, suivez le [guide d’installation](../../ReadMe.md#installation).

## Préparer une image

| Critère | Valeur acceptée par l’API |
| --- | --- |
| Format | PNG (`.png`), JPEG (`.jpg`, `.jpeg`) ou WebP (`.webp`) |
| Type MIME | `image/png`, `image/jpeg` ou `image/webp` |
| Taille maximale | 5 Mio par image, soit 5 242 880 octets |
| Nom du fichier | Lettres de A à Z sans accent, majuscules ou minuscules, chiffres, point, tiret et tiret bas |

Renommez par exemple `Écran accueil.png` en `ecran-accueil.png` avant l’envoi. Les GIF et les SVG sont refusés, même si le sélecteur de fichiers permet de les choisir.

## Stockage et accès

Le [service des wireframes](../../lib/services/wireframeService.ts) construit un nom au format `{gridId}_cell_{cellIndex}_{timestamp}_{originalName}`. L’index commence à zéro et l’horodatage est exprimé en millisecondes.

- Le serveur écrit le fichier dans `public/wireframes/`. Son URL publique commence par `/wireframes/`, par exemple `/wireframes/grille1_cell_0_1756994849580_ecran-accueil.png`.
- Firestore conserve la configuration dans `wireframe_grids` et les métadonnées de chaque image dans `wireframe_images`.
- Le dossier `public/` est destiné aux fichiers accessibles publiquement. Utilisez des maquettes sans données confidentielles.

Pour conserver les imports après un redémarrage ou un redéploiement, le serveur doit pouvoir écrire dans un stockage persistant. Si l’hébergement ne le permet pas, prévoyez un stockage externe pour les images. Les métadonnées Firestore seules ne permettent pas de les restaurer.

## Import et suppression

1. Lors de l’import, le service envoie les champs `file` et `fileName` en `multipart/form-data` à [POST /api/upload-wireframe](../../app/api/upload-wireframe/route.ts). Il enregistre les métadonnées après l’écriture du fichier.
2. Lors de la suppression, le service transmet `fileName` dans un objet JSON à [DELETE /api/delete-wireframe](../../app/api/delete-wireframe/route.ts). Il supprime le document Firestore après le succès de la route.

**Avant de remplacer une image, gardez une copie de l’original.** La [grille](../../hooks/useWireframeGrid.ts) supprime l’ancienne image avant d’envoyer la nouvelle. Un échec du nouvel envoi peut laisser la case vide.

## Résoudre une erreur

| Statut HTTP | Vérification |
| --- | --- |
| `400` | Contrôlez le nom et l’extension. Lors d’un import, vérifiez aussi la présence du fichier et son type MIME. |
| `413` | Réduisez la taille de l’image à 5 Mio maximum. |
| `404` lors de la suppression | Le fichier est introuvable. Le service conserve les métadonnées Firestore. Comparez le champ `fileName` au contenu du dossier. |
| `500` | Consultez les journaux du serveur et vérifiez les droits d’écriture dans le dossier. |

Pour vérifier les règles sans modifier les images, lancez `npm test -- --runInBand wireframe` à la racine du projet. Consultez aussi les [contrôles appliqués par l’API](../../lib/utils/wireframeFileValidation.ts) et le [schéma d’architecture](../../documentation/wireframes-architecture.md).
