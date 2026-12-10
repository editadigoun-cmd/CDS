# CDS Music

Application web CDS Music, déployée séparément sur Cloudflare Pages depuis ce dépôt.

## Architecture de production
- Interface : React 19 + Vite 6.
- API : Cloudflare Pages Functions.
- Base de données : Cloudflare D1 (utilisateurs, sessions, créations, paroles, commandes, projets invités, réinitialisations et crédits).
- Fichiers audio : Cloudflare R2.
- Paroles : Cloudflare Workers AI avec `@cf/meta/llama-3.1-8b-instruct-fast` (modèle texte léger).
- Audio : MiniMax Music 2.6 via Cloudflare AI Gateway `cds-music-audio`, appelé depuis le service Worker `cds-music-ai`.
- Traitement en arrière-plan : Cloudflare Queues (`cds-music-generation`) avec file d'échec (`cds-music-generation-dlq`).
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
- File de génération : `MUSIC_GENERATION_QUEUE` (Cloudflare Queue `cds-music-generation`)
- AI Gateway : `cds-music-audio` (journalisation désactivée, limite de 30 requêtes/minute, mode de facturation actuel `postpaid`)

Le Worker `cds-music-ai` possède les liaisons `AI`, `DB` et `AUDIO_BUCKET`. Il expose la rédaction des paroles et consomme la file `cds-music-generation` pour générer les chansons en arrière-plan. Le modèle texte est `@cf/meta/llama-3.1-8b-instruct-fast` ; le modèle audio est `minimax/music-2.6`.

## Parcours fonctionnels
- Inscription, connexion, déconnexion et réinitialisation de mot de passe.
- Parcours guidé en quatre étapes : idée, direction musicale, paroles proposées par l'IA et modifiables, validation.
- Enregistrement des créations et des paroles validées dans D1.
- Un visiteur peut créer sa chanson sans compte. À la dernière étape, son adresse e-mail est demandée avant le paiement.
- Les projets invités sont conservés dans D1 avec un jeton de téléchargement aléatoire ; après paiement, l'audio est généré en arrière-plan et un lien de téléchargement sécurisé est envoyé par Brevo.
- Les visiteurs peuvent consentir à recevoir au maximum deux rappels (24 h puis 48 h) si le paiement n'est pas terminé ; un lien de désinscription est inclus.
- Si un crédit est disponible, la génération audio est mise en file d'attente et se poursuit en arrière-plan ; la bibliothèque actualise automatiquement le statut.
- Sans crédit, le projet est conservé comme « À débloquer » ; le paiement est demandé quand l'utilisateur appuie sur Télécharger. Après confirmation FedaPay, la génération démarre automatiquement.
- Commandes FedaPay en XOF.
- Confirmation de paiement par vérification serveur de la transaction au retour FedaPay. Pour les projets invités, le webhook est nécessaire pour lancer la génération et l'e-mail de livraison lorsque le client ferme la page après paiement sans revenir sur le site. À défaut, le retour FedaPay lance le traitement lorsque le client revient.
- Attribution idempotente des crédits : un forfait de 1, 3 ou 5 chansons donne le nombre correspondant de générations.
- Débit d'un crédit à chaque génération ; restitution du crédit si la génération échoue.
- Audio stocké dans R2 et servi uniquement au propriétaire de la création.

## Endpoints de diagnostic
- `GET /api/email/status` : état de configuration Brevo.
- `GET /api/credits` : solde de crédits de l'utilisateur connecté.

## Configuration externe à vérifier
Si tu souhaites activer la réconciliation automatique des paiements même lorsque le client ne revient pas sur le site, créer le webhook de production :
`https://cds-music.pages.dev/api/fedapay/webhook`

Activer les notifications de transactions (approbation, annulation, déclin et remboursement). Copier la clé secrète propre à ce webhook et l'ajouter dans Cloudflare Pages > `cds-music` > Settings > Variables and Secrets > Production sous le nom `FEDAPAY_WEBHOOK_SECRET` (type Secret), puis relancer un déploiement. Cette configuration n'est pas nécessaire au parcours de paiement standard : le retour FedaPay vérifie déjà la transaction auprès de l'API. Elle ajoute une sécurité de réconciliation si le navigateur est fermé avant le retour.

Dans Brevo, vérifier que l'expéditeur `editadigoun@gmail.com` est autorisé pour l'envoi. Les secrets sont gérés dans Cloudflare et ne doivent jamais être ajoutés au dépôt.

## Paiement et facturation de la génération audio
- Le modèle `minimax/music-2.6` est fourni par MiniMax via Cloudflare AI Gateway. Le tarif publié est de 0,15 USD par piste générée. Vérifier le tarif courant avant de modifier les prix CDS Music.
- Le Worker audio passe par le gateway `cds-music-audio`. Son mode est actuellement `postpaid`, facturé directement sur le compte Cloudflare ; aucune recharge prépayée n'a encore été effectuée.
- Pour basculer vers un solde prépayé, charger les crédits AI Gateway puis modifier `Workers AI Billing` du gateway vers `Unified billing`. Le Worker transmet déjà l'identifiant du gateway à `env.AI.run()`.
- Les crédits AI Gateway sont prépayés en USD ; les achats ont des frais de 5 % et nécessitent une carte de crédit/débit non prépayée. Montant minimal documenté : 10 USD.
- Le modèle Llama utilisé pour les paroles relève de la facturation Workers AI en Neurons (allocation gratuite de 10 000 Neurons/jour, partagée par les modèles concernés).

## Consommation Workers AI
Le tableau de bord Cloudflare > Workers AI permet de consulter les Neurons consommés. La documentation indique une allocation gratuite de 10 000 Neurons par jour, partagée entre les modèles Workers AI ; au-delà, un compte Workers Paid facture la consommation supplémentaire. Les paroles utilisent le modèle 8B afin de limiter la consommation. Les limites quotidiennes se réinitialisent à 00:00 UTC.
