# PostgreSQL

| Table | Données |
|---|---|
| schema_versions | Versions de migrations appliquées |
| catalog_products | Produits, catégories, prix en centimes et disponibilité |
| catalog_ingredients | Identifiants et noms des ingrédients |
| catalog_recipe | Composition ordonnée des recettes |
| demo_orders | Dernier ticket fictif par session et état des postes en JSONB |
| demo_order_lines | Références, quantités, garnitures et prix figés |

La migration et le seed se font en transaction avec verrou PostgreSQL au démarrage
ou via `npm run db:setup`. Les inserts initiaux préservent les lignes existantes.
Pour modifier ces lignes dans Neon, ajouter une migration et l’enregistrer dans
le programme de migration. La carte publiée lit shared/data directement.
Les tickets vieux de sept jours sont purgés lors du prochain enregistrement.
Pour les tests d’intégration, utiliser une base dédiée ou une branche Neon de
test sans données personnelles et définir son URL dans le fichier local ignoré.

Une branche de test temporaire, copiée en mode schéma seul, est disponible
jusqu’au 13 décembre 2026 à 20 h 06 (heure de Bruxelles). Sur une branche
créée de cette manière, lance le seed pour réinsérer le catalogue.
