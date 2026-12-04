# Background Color Addon

Extension Firefox construite avec le framework [WXT](https://wxt.dev) et le
module React (`@wxt-dev/module-react`). Elle permet de changer la couleur de
fond des pages web visitées depuis un popup React : palette de couleurs
prédéfinies, sélecteur de couleur libre, persistance via l'API `storage` et
bouton de réinitialisation.

## Prérequis

- Node.js >= 22 (Node 24 recommandé)
- npm
- Firefox >= 109

## Installation des dépendances

```bash
npm install
```

## Mode développement

```bash
npm run dev
```

WXT lance un serveur de développement et reconstruit l'extension à chaque
modification. Le build de développement se trouve dans `.output/firefox-mv3/`.

## Charger l'extension temporairement dans Firefox

1. Ouvrez Firefox et rendez-vous sur `about:debugging#/runtime/this-firefox`.
2. Cliquez sur **« Charger un module complémentaire temporaire… »**
   (*Load Temporary Add-on…*).
3. Sélectionnez le fichier `manifest.json` situé dans le dossier de sortie,
   par exemple `.output/firefox-mv3/manifest.json`.
4. L'icône de l'extension apparaît dans la barre d'outils : cliquez dessus
   pour ouvrir le popup, choisissez une couleur et la page active change de
   couleur de fond. La couleur persiste après redémarrage du navigateur.

> Astuce : en mode dev, utilisez l'icône de rechargement de WXT dans
> `about:debugging` pour recharger l'extension après chaque modification.

## Build de production

```bash
# Build pour le navigateur par défaut (Chrome MV3)
npm run build

# Build pour Firefox (sortie dans .output/firefox-mv3/)
npm run build:firefox
```

Pour empaqueter l'extension en `.zip` (envoi sur addons.mozilla.org) :

```bash
npx wxt zip --browser firefox
```

## Autres scripts

| Script               | Description                                        |
| -------------------- | -------------------------------------------------- |
| `npm run dev`        | Serveur de dev WXT (rechargement à chaud)          |
| `npm run build`      | Build de production (navigateur par défaut)        |
| `npm run build:firefox` | Build de production pour Firefox                |
| `npm run compile`    | `wxt prepare` : génère les types/`.wxt` du projet |
| `npm run lint`       | ESLint sur tout le projet                          |

## Structure du projet

```
├── assets/                  # Sources SVG des icônes
│   ├── icon-16.svg
│   └── icon-32.svg
├── public/                  # Fichiers copiés tels quels à la racine du build
│   ├── icon-16.png          # Icône 16x16 (générée depuis assets/icon-16.svg)
│   └── icon-32.png          # Icône 32x32 (générée depuis assets/icon-32.svg)
├── entrypoints/
│   ├── content.content.js   # Content script : applique la couleur à la page
│   └── popup/               # Popup React de la barre d'outils
│       ├── index.html
│       ├── main.jsx         # Point d'entrée React
│       ├── App.jsx          # Palette, sélecteur de couleur, réinitialisation
│       └── style.css
├── wxt.config.ts            # Config WXT : module React + manifest
├── eslint.config.mjs        # Config ESLint (flat config)
└── package.json
```

Pour régénérer les icônes PNG depuis les SVG :

```bash
convert -background none -depth 8 assets/icon-16.svg -resize 16x16 public/icon-16.png
convert -background none -depth 8 assets/icon-32.svg -resize 32x32 public/icon-32.png
```

## Fonctionnement

1. Le popup (`entrypoints/popup/`) envoie un message à l'onglet actif via
   `browser.tabs.sendMessage` et sauvegarde la couleur avec
   `browser.storage.local`.
2. Le content script (`entrypoints/content.content.js`) écoute ces messages
   et injecte une balise `<style>` qui applique `background-color` à `html`
   et `body`.
3. Au chargement de chaque page, le content script relit la couleur
   sauvegardée et la réapplique (persistance entre les sessions).
4. **Réinitialiser** supprime la balise injectée (la page retrouve sa
   couleur d'origine) et efface la valeur stockée.
