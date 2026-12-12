# Tomasyni · Consignes de développement

Lire README.md et DATA_A_VALIDER.md. Travailler à la racine avec Node.js 24 et npm ci. Utiliser npm run dev pour la prévisualisation.

- Conserver le français de Belgique, les euros, le design crème et rouge, le logo, les portraits et les animations. Respecter la réduction des mouvements.
- Modifier les recettes dans shared/data. Garder les identifiants existants, dont 4 réservé au plateau vide. Les prix sont en centimes. Une valeur null est inconnue. Vérifier les associations visuelles dans frontend/src/Scene.tsx.
- Garder backend/src indépendant de React. La simulation locale partage un ticket entre onglets du même profil. Ne jamais collecter de carte réelle. La préférence de carte est un booléen.
- Préserver les parcours manuel et automatique. Une commande mixte est prête uniquement après les deux validations. Tester aussi une commande simple.
- Après modification, exécuter npm test, npm run lint et npm run build. Contrôler dans le navigateur la carte, le plateau, le panier, les deux rôles et le suivi. Signaler les contrôles non effectués.

Lire ARCHITECTURE.md avant de modifier les parcours. Toute évolution du
schéma passe par une migration numérotée. Utiliser une base de test distincte.
Le mode Restaurant simule les deux postes avec des tickets fictifs.
Les comptes clients, la fidélité et l’administration commerciale sont hors
du périmètre actuel. Préserver les animations, les ressources et le responsive.
