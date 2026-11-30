# Publio

Version préparée pour un essai personnel privé sur Cloudflare. Elle n'est pas prête pour les clients : utilise uniquement des données fictives et des mots de passe qui ne servent nulle part ailleurs. Ne connecte pas de comptes sociaux réels. Les réseaux, publications, paiements, vérification et récupération par email ne sont pas encore opérationnels. Les pages d'accueil restent publiques.

## Installation

1. Dans Cloudflare : **Workers & Pages → publio → Settings → Variables and Secrets → Add**. Type : **Secret**. Nom : `PUBLIO_CODE_PRIVE`. Valeur : un code aléatoire d'au moins 32 caractères créé par ton gestionnaire de mots de passe. Ne mets jamais ce code sur GitHub et ne l'envoie à personne. Enregistre et déploie le changement si Cloudflare le demande.
2. Décompresse le ZIP. Place le **contenu du dossier Publio** à la racine de ton dépôt GitHub `Maleklabbaci/Publio`, en conservant les dossiers et en remplaçant les fichiers de même nom. Le ZIP lui-même ne doit pas être envoyé tel quel : GitHub ne le décompresse pas. Attends le déploiement automatique.
3. Dans Cloudflare, vérifie **Settings → Builds** :
   - Build command : `node preparer-apercu-cloudflare.js`
   - Deploy command : `npx wrangler deploy`
4. Ouvre ton site, choisis Inscription et saisis ton code privé. Crée un compte fictif, puis essaie la connexion et l'interface.

Le bucket R2 privé existant `publio-prive` est lié par la configuration ; aucune clé API R2 n'est nécessaire. Les données sont rangées sous `publio-prive-v1/`. R2 peut facturer les dépassements. Pas de sauvegarde automatique ni de nettoyage automatique complet. Ne considère pas ces comptes comme des comptes définitifs.

## Vérifications et limites

L'inscription en quatre étapes, la connexion, la déconnexion, les doublons et la limitation des tentatives ont été vérifiés localement, pas sur ton vrai compte Cloudflare. Le code privé protège l'espace client. Les limites anti-abus sur IP et compte sont expérimentales et peuvent bloquer temporairement un compte : elles ne remplacent pas une protection complète ni un audit de sécurité.

Il n'y a pas encore de vérification d'adresse email ni de récupération de mot de passe : ne pas utiliser de compte réel ou client. Le hachage de mot de passe est un compromis spécifique à l'essai Cloudflare et n'est pas suffisant pour le lancement. Si l'inscription ou la connexion échoue avec l'erreur 1102, la limite CPU du forfait Workers gratuit peut en être la cause : ne change pas d'offre sans vérifier les coûts, et relève l'erreur. Ne pas lancer commercialement en l'état.

Les conditions d'utilisation des photos et logos sont indiquées dans `serveur/PHOTOS-SOURCES.md`, `serveur/ICONES-SOURCES.md` et `serveur/logos-reseaux/SOURCES.md`.
