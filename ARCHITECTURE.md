# Architecture Tomasyni

| Dossier | Responsabilité |
|---|---|
| frontend/src | React, CSS, animations, panier, parcours et suivi |
| frontend/public/images | Photos, garnitures, portraits et textures |
| backend/src | Règles des tickets et API HTTP Node |
| shared/data | Prix, recettes, ingrédients et articles de friterie |
| database/migrations | Schéma PostgreSQL versionné |
| tests et .github/workflows | Vérifications locales et CI |

Le frontend et le backend partagent les données du catalogue. Le serveur
calcule les prix depuis ces données. La simulation manuelle utilise un jeton
aléatoire par navigateur et conserve une copie locale du dernier ticket.
Le serveur conserve uniquement le condensat du jeton et le ticket fictif.
Le visiteur ne peut accéder qu’au ticket de son jeton. L’interface Restaurant
permet de simuler la préparation de ce ticket. Il n’existe aucune route
commerciale ou administrative, aucun compte personnel et aucune fidélité
opérationnelle. Un futur espace personnel devra vérifier les rôles côté serveur.
