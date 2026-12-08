# Outil « Fiche dossier LCB-FT » (réseau ACI Immobilier)

Page web autonome utilisée par les collaborateurs des agences pour remplir la fiche dossier LCB-FT et la télécharger en PDF avec les pièces jointes. Tout se passe dans le navigateur.

## Structure

```
src/app.js         logique, parcours, contrôles, génération du PDF (pdf-lib)
src/app.css        styles, DA « Registre » : rouge ACI #D81734 en repère, graphite #2B2B2B, Marcellus (titres), Source Sans 3 (texte)
src/logo_aci.png   logo ACI (fond transparent), intégré à la page et au PDF
src/shell.html     page de base ; le build y insère bibliothèques, polices et code
build.mjs          assemble tout en un seul fichier : public/index.html (en ligne) et dist/ (fichier à envoyer)
public/            ce que Cloudflare publie : index.html, _headers, manifest, icônes
wrangler.jsonc     déploiement Cloudflare (actifs statiques seulement, pas de Worker)
```

## Mettre à jour

1. Modifier `src/`, puis `npm ci` (une fois) et `npm run build`.
2. Augmenter `VERSION` en haut de `src/app.js` : elle s'affiche dans la page et sur chaque PDF.
3. Tester le parcours complet jusqu'au PDF (vendeur, acquéreur, société, photo HEIC), puis regarder le PDF généré (`pdftoppm`).
4. Commit de `src/` **et** de `public/index.html` (Cloudflare ne lance pas de build), push sur `main`.

Ajouter une agence : une ligne dans `AGENCES` (nom affiché « Agence ACI de … » et clé de la société) ; l'agent choisit son agence, la société titulaire de la carte en découle et figure sur le PDF. Ajouter une société du réseau : une entrée dans `SOCIETES` en haut de `src/app.js` (nom, forme, SIREN, dirigeant dans le champ `gerant`, seuil de vigilance renforcée en euros, agences). Depuis la v2.0 : TLI, L.T.I. et les 5 sociétés AMI (Chars 450 000 €, Chaumont 450 000 €, Gisors 600 000 €, Étrépagny 300 000 €, Gasny 350 000 €).

## Règles

- Aucune connexion sortante : ne jamais ajouter de script, police, image ou statistique chargés depuis internet. Garder `connect-src 'none'` dans `public/_headers` et dans la balise CSP de `src/shell.html`.
- Aucune mention de Tony Da Costa ni titre de « référent » dans la page ou dans le PDF : c'est un document des sociétés.
- Langage simple pour les agents ; « Continuer » ne bloque jamais. Seul le téléchargement du PDF exige une fiche complète, pièces comprises.
- Le PDF reprend les rubriques de l'annexe 3 de la procédure. Le prêt est déclaratif (montant et banque, sans justificatif) ; une attestation sur l'origine des fonds n'est demandée que dans les cas du § 7.
