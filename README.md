# Publio

## Montrer l'interface sur ton lien Cloudflare

Ce dossier remplace l'écran d'accès privé par un **aperçu visuel sans code**, sur ton adresse Cloudflare existante. Aucun compte réel n'est créé : l'inscription mène à l'interface de démonstration. Ne pas saisir de vrais identifiants ni de données personnelles. Réseaux, publications, paiements et emails ne sont pas actifs.

1. Décompresse l'archive. Ouvre le dossier `Publio` et dépose **son contenu**, en conservant les sous-dossiers, à la racine du dépôt GitHub `Maleklabbaci/Publio`. Remplace les fichiers de même nom. Ne téléverse pas le ZIP lui-même.
2. Dans Cloudflare, vérifie pour le Worker `publio` :
   - Build command : `node preparer-apercu-cloudflare.js`
   - Deploy command : `npx wrangler deploy`
3. Attends la réussite du déploiement, puis ouvre `https://publio.marcolabbaci.workers.dev/inscription` ou `https://publio.marcolabbaci.workers.dev/app`. Aucun code privé n'est demandé. Si la page ancienne reste affichée, actualise ou ouvre une fenêtre privée.

La variable `PUBLIO_CODE_PRIVE` n'est pas utilisée par cet aperçu : il n'est pas nécessaire de créer un code. Les changements ne sont pas en ligne avant ton déploiement. Le parcours a été vérifié localement mais pas sur ton compte Cloudflare. Cette version n'est pas une plateforme prête à recevoir des clients ou leurs informations.

Le code des autres parties du projet reste dans les dossiers `serveur/`, `cloudflare/` et `legal/` pour la suite. Le Worker de cet aperçu ne les active pas. Les photos et logos sont accompagnés de leurs fichiers de sources.
