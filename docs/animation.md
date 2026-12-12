# Mouvement et références

Le Reel https://www.instagram.com/reel/DgqFvxBSE9o/ présente en parallèle le bureau et le téléphone. On voit notamment le passage des rubriques au livre, une photo à gauche et une feuille crème en rotation sur la reliure. Observation partielle, sans mesure image par image. Les timings du prototype sont originaux.

Les neuf captures et la méthode de https://github.com/alagappan567/restaurant-premium ont servi de référence, en particulier les vues 01, 02 et 07. Aucun code ni visuel du restaurant de référence n’est distribué. Pas de licence confirmée à la racine de cafe-3d-scroll, aucun emprunt.

Rendu en 2,5D. Les composants détourés, vus du dessus, suivent une chute parabolique puis un petit rebond. Le changement de hauteur agit sur la taille et l’ombre. La pâte, la tomate et la mozzarella utilisent des masques radiaux successifs. Les garnitures tournent séparément. Les frites tombent dans un cornet. Une grille redistribue les produits à chaque ajout. Le filet de sauce suit un tracé SVG. La table utilise huit positions angulaires, une contre-rotation et un rappel vers le plat le plus proche. Le livre tourne autour de son axe vertical en perspective CSS.

La caméra fixe a motivé le choix des animations natives du navigateur. Aucun moteur de collisions, aucune simulation de fluide ni mesure comparative WebGL. Le mode de réduction des animations supprime les chutes et les transitions. Les essais mobiles utilisent une fenêtre Chrome de 390 × 844, pas un appareil physique.

## Portrait mobile

Le fichier frontend/src/portrait.css transforme le livre en porte-documents à 760 px de largeur ou moins, ainsi que sur les tablettes verticales jusqu’à 1100 px. La feuille précédente pivote autour de la pince. Le balayage vertical, les boutons et les flèches du clavier permettent de feuilleter. Le seuil du geste est de 42 pixels CSS. Le changement de page annule la sélection involontaire d’un plat. Les trajectoires des garnitures sont raccourcies en portrait dans Scene.tsx.
