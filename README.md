# IFMSAS Anatomy Lab

Plateforme pédagogique interactive en français consacrée au système digestif humain, destinée aux étudiants en Opérateur de Stérilisation (1re année, IFMSAS).

## Lancer en local

1. Installer Node.js (version 20.19+ ou 22.12+).
2. Dans ce dossier, exécuter `npm install`.
3. Exécuter `npm run dev` pour lancer le serveur de développement.
4. Exécuter `npm run build` pour générer la version de production dans `dist/`.

## Déploiement

Le projet peut être importé dans GitHub, puis connecté à Vercel ou Netlify. Utiliser `npm run build` comme commande de build et `dist` comme dossier de sortie.

Le branding « IFMSAS Anatomy Lab » est intégré au code. Le bandeau « Built with Arena » montré dans l'aperçu Arena est un élément de la plateforme d'aperçu ; il n'est pas présent dans les fichiers du site exporté.
