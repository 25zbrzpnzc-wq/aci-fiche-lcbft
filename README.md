# Fiche dossier LCB-FT · ACI Immobilier

Outil des collaborateurs du réseau ACI Immobilier pour remplir la fiche dossier LCB-FT (annexe 3 de la procédure) : une fiche par client, le vendeur au mandat, l'acquéreur à l'offre. À la fin, la fiche se télécharge en PDF avec les pièces en annexe, à ranger dans le dossier de vente.

- **Aucune donnée n'est envoyée ni stockée sur un serveur.** Cloudflare sert seulement la page vide ; la saisie, les photos et le PDF restent dans le navigateur de l'agent. La politique de sécurité (`public/_headers` et la balise CSP de la page) interdit toute connexion sortante.
- Chaque push sur `main` redéploie le site sur Cloudflare (`npx wrangler deploy`, dossier `public/`).
- La même page existe en fichier autonome (`dist/ACI_Fiche_dossier_LCB-FT.html`, après `npm run build`) : elle marche aussi hors ligne, ouverte depuis l'ordinateur.

Mise à jour : voir `CLAUDE.md`.
