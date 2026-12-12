# Tomasyni

Prototype interactif en français de Belgique. Ouvre ce dossier dans WebStorm ou IntelliJ IDEA avec JavaScript et TypeScript activés. Choisis Node.js 24 et exécute dans le terminal Windows :

```powershell
npm ci
npm run dev
```

Ouvre l’adresse affichée par Vite. Aucun secret à configurer. Pour vérifier le projet, lance npm test, npm run lint puis npm run build. Le dossier dist peut être servi à la racine d’un hébergement statique. Le serveur doit répondre en HTTP, pas en file://.

## Présentation

Clique sur Parcours démo et laisse le scénario se dérouler sans intervention. En 69 secondes, il présente les plats, les ajouts au panier, la table, la validation, la saisie de la carte fictive sans sauvegarde, le paiement simulé, les deux tickets de cuisine et le retrait. Le suivi final reste affiché. Panier → saute les 27 premières secondes. Pause, Recommencer et Quitter restent accessibles. Le scénario utilise un panier mixte isolé et ne modifie ni la commande manuelle ni la préférence de carte.

## Mode manuel

Le bouton Restaurant entre Parcours démo et Panier ouvre la cuisine. Sans commande, tu peux créer un ticket mixte pour tester les deux postes. Le bouton Client ouvre le suivi ou revient à la carte si la cuisine est vide. Pour tout rejouer, ajoute un plat puis choisis Parcours démo · Paiement dans le panier.

1. Validez le panier puis cliquez sur Remplir avec la carte de test. Vous pouvez aussi recopier les chiffres fournis. Le choix de garder la carte fictive enregistre uniquement une préférence locale. Aucun moyen de paiement réel ne doit être saisi.
2. Cliquez sur Payer pour afficher le suivi. L’adresse ouvre la fiche Google Maps dans un nouvel onglet.
3. Passez côté restaurant ou ouvrez le chemin /#restaurant dans un deuxième onglet du même navigateur et du même profil. Sélectionnez Mani pour la pizzeria, Tom pour la friterie. Chaque poste accepte son ticket, choisit son délai avant acceptation et le marque prêt à la fin.
4. Le suivi /#suivi se met à jour entre onglets. Seuls les postes concernés doivent confirmer. L’expiration du délai ne déclenche jamais le retrait. Une nouvelle simulation remplace la précédente.
5. Les bulles proposent téléphone, adresse, précautions pour les allergènes et suivi. Les réponses sont prédéfinies. Le micro et la lecture vocale dépendent du navigateur, de ses services vocaux et des permissions accordées. L'intégration Google Maps sollicite Google.

Sur la carte, faites glisser un plat ou utilisez les flèches. La table tourne à la souris ou au toucher. La carte se feuillette, chaque ligne ouvre une recette. Les boutons Personnaliser puis Ajouter au panier enregistrent les options. Modifier permet de reprendre une ligne. Terminer sans paiement clôt la simulation simple sans créer de ticket cuisine.

## Reprise avec Codex et JetBrains AI Assistant

- shared/catalog.ts regroupe les exemples, les prix en centimes, les règles de composition et la validation Zod. Le plateau est à l’indice 4. Les autres entrées sont les 41 pizzas. Une modification de prix se fait ici, puis dans les attentes de tests.
- frontend/src/Scene.tsx calcule les trajectoires et les emplacements. frontend/src/Wheel.tsx gère les angles et le glissement. frontend/src/style.css contient le rendu, les transitions et les règles mobiles. Les images WebP et leurs miniatures sont dans frontend/public/images.
- frontend/src/main.tsx gère la navigation, le livre, le panier et le déroulé. Pose une branche Git par modification et donne à chaque assistant un périmètre distinct. Vérifie les différences et relance les tests.
- Pour une caisse réelle, créer un service serveur qui vérifie les prix, le stock et les options, puis transmet les lignes validées à la cuisine. Ne jamais valider le prix envoyé par le navigateur sans recalcul. Le suivi est une simulation locale, sans authentification ni synchronisation entre appareils. backend/src/order.ts contient les transitions, frontend/src/Service.tsx les vues de service.

Voir DATA_A_VALIDER.md et docs/animation.md avant toute utilisation commerciale.

## Repères dans WebStorm

Ouvre le dossier contenant package.json, puis sélectionne Node.js 24. Lance les scripts npm depuis le terminal à la racine. Consulte AGENTS.md pour les consignes de travail.

| Chemin | Contenu |
|---|---|
| frontend/src | Composants React, styles, animation et chronologie de la démo |
| frontend/public/images/pizzas/bases | Pâtes et cuissons, formats principaux et miniatures -s |
| frontend/public/images/pizzas/garnitures | Ingrédients assemblés à la volée dans Scene.tsx |
| frontend/public/images/friterie | Photos sources des snacks, frites et accompagnements |
| frontend/public/images/identite | Logo et portraits |
| backend/src/order.ts | Règles des tickets exécutées localement |
| shared/data/pizzas.json | Identifiants, noms, prix en centimes et clés de garnitures |
| shared/data/ingredients.json | Libellés des ingrédients |
| shared/data/friterie.json | Articles et prix inconnus à null |
| tests | Contrôles de la carte, du panier et du suivi |
| docs | Animations et références |

Les 41 pizzas sont composées en couches, sans photo finale distincte pour chaque recette. Les quatre planches de snacks sont découpées à l’affichage par les contours SVG de Scene.tsx. Les tarifs de la friterie restent exclus du total. Lors de leur confirmation, adapter aussi price dans shared/catalog.ts, les libellés de sous-total et les tests.

## Hébergement

Le frontend utilise le même catalogue JSON et les mêmes animations que la V6.
Avec `VITE_API_URL`, le dernier ticket de la simulation manuelle est copié
dans PostgreSQL. Le scénario guidé reste en mémoire. Le panier reste local.

Pour lancer le frontend dans WebStorm avec Node 24, exécute `npm ci` puis
`npm run dev`. Pour connecter une base de test, duplique `.env.example`
en `.env`, renseigne les variables, puis lance `npm start` dans un second terminal.
Voir [déploiement](DEPLOYMENT.md), [base de données](DATABASE.md) et
[contribution](CONTRIBUTING.md).
