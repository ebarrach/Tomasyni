# Contribuer

Ouvre le dépôt dans WebStorm avec Node 24. Demande à Codex de lire AGENTS.md.
Crée une branche feature/nom depuis develop, lance npm test, npm run lint
et npm run build, puis ouvre une PR vers develop. Une fois la version validée,
ouvre une PR vers main. Render déploie main après fusion.

Les recettes et prix se modifient dans shared/data/pizzas.json, les articles de
friterie dans shared/data/friterie.json, et les images dans frontend/public/images.
Conserve les identifiants et les conventions de nommage des variantes WebP.
Si la modification concerne aussi le catalogue Neon, ajoute une migration SQL.
Teste les parcours client et restaurant sur grand écran et mobile.
