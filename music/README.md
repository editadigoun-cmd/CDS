# CDS Music

Application React indépendante, isolée dans le dossier `music/` du dépôt CDS existant. Le site vitrine racine n'est pas modifié.

## Stack
- React 19
- Vite 6
- Lucide React
- CSS responsive, expérience mobile/PWA-ready

## Lancer localement
```bash
cd music
npm install
npm run dev
```

## Build
```bash
npm run build
```

## État actuel
Première base d'interface : studio d'accueil, parcours de création guidé, choix du type de chanson, style, ambiance, langue et voix, bibliothèque illustrative et page de forfaits.

Les paiements, comptes, stockage des commandes, génération audio et téléchargements réels ne sont pas encore raccordés. Les éléments de bibliothèque sont des données de démonstration. Le tarif du forfait 10 chansons reste à définir.

Pour déployer séparément sur Cloudflare Pages, configurer le dossier racine du projet Pages sur `music`, la commande de build sur `npm run build` et le dossier de sortie sur `dist`.


## Déploiement Cloudflare Pages
Projet : `cds-music` · Branche : `main` · Racine : `/music` · Build : `npm install && npm run build` · Sortie : `dist`.
