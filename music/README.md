# CDS Music

Application web CDS Music, déployée séparément sur Cloudflare Pages depuis ce dépôt.

## Architecture de production
- Interface : React 19 + Vite 6.
- API : Cloudflare Pages Functions.
- Base de données : Cloudflare D1 (utilisateurs, sessions, créations, commandes, réinitialisations et crédits).
- Fichiers audio : Cloudflare R2.
- Génération : Cloudflare Workers AI, MiniMax Music 2.6 via le service Worker `cds-music-ai`.
- Paiements : FedaPay (XOF).
- E-mails transactionnels : Brevo.

## Développement local
```bash
npm install
npm run dev
```

## Compilation
```bash
npm run build
```

## Déploiement
- Projet Cloudflare Pages : `cds-music`
- Branche de production : `main`
- Racine : `/music`
- Commande : `npm install && npm run build`
- Sortie : `dist`

## Variables et liaisons Cloudflare
Variables de production :
- `BREVO_API_KEY` (secret)
- `BREVO_SENDER_EMAIL`
- `BREVO_SENDER_NAME`
- `FEDAPAY_SECRET_KEY` (secret)
- `FEDAPAY_WEBHOOK_SECRET` (secret unique copié depuis les paramètres du webhook FedaPay)
- `FEDAPAY_PUBLIC_KEY` (secret, conservée pour les intégrations front éventuelles)
- `FEDAPAY_ENVIRONMENT` (`LIVE` ou `SANDBOX`)

Liaisons :
- D1 : `DB`
- R2 : `AUDIO_BUCKET`
- Service Worker : `MUSIC_AI`

Le Worker `cds-music-ai` doit conserver sa liaison Workers AI `AI` et le modèle `minimax/music-2.6`.

## Parcours fonctionnels
- Inscription, connexion, déconnexion et réinitialisation de mot de passe.
- Enregistrement des créations dans D1.
- Commandes FedaPay en XOF.
- Confirmation de paiement par vérification serveur de la transaction, au retour FedaPay et via webhook.
- Attribution idempotente des crédits : un forfait de 1, 3 ou 5 chansons donne le nombre correspondant de générations.
- Débit d'un crédit à chaque génération ; restitution du crédit si la génération échoue.
- Audio stocké dans R2 et servi uniquement au propriétaire de la création.

## Endpoints de diagnostic
- `GET /api/email/status` : état de configuration Brevo.
- `GET /api/credits` : solde de crédits de l'utilisateur connecté.

## Configuration externe à vérifier
Dans le tableau de bord FedaPay, créer le webhook de production :
`https://cds-music.pages.dev/api/fedapay/webhook`

Activer les notifications de transactions (approbation, annulation, déclin et remboursement). Copier la clé secrète propre à ce webhook et l'ajouter dans Cloudflare Pages > `cds-music` > Settings > Variables and Secrets > Production sous le nom `FEDAPAY_WEBHOOK_SECRET` (type Secret), puis relancer un déploiement. Le webhook refuse les notifications tant que cette clé n'est pas configurée et vérifie la signature HMAC FedaPay avec une tolérance de cinq minutes avant de relire la transaction auprès de l'API.

Dans Brevo, vérifier que l'expéditeur `editadigoun@gmail.com` est autorisé pour l'envoi. Les secrets sont gérés dans Cloudflare et ne doivent jamais être ajoutés au dépôt.
