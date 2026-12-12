# Déploiement

Relier Render au seul dépôt ebarrach/Tomasyni et créer le Blueprint depuis main.
Le Blueprint cible un site statique et un service Node gratuit à Francfort.
Renseigner DATABASE_URL dans l’environnement du service API avec la chaîne
TLS Neon, puis vérifier /healthz. Vérifier les noms réellement attribués. Si un
nom diffère, régler FRONTEND_ORIGIN sur l’origine exacte de l’interface et
VITE_API_URL sur l’URL exacte du serveur, puis reconstruire l’interface.
Les variables VITE sont publiques. La chaîne PostgreSQL reste côté serveur.

Les tests GitHub vérifient la compilation, les tests Node et le format.
Chaque nouveau commit sur main déclenche le déploiement si Render dispose de
l’intégration GitHub. Les offres gratuites ont des quotas et des démarrages à
froid. Voir https://render.com/docs/free et https://neon.com/docs/introduction/plans.
