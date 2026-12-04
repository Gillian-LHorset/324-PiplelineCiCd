import { defineContentScript } from 'wxt/utils/define-content-script';
import { browser } from 'wxt/browser';

const STORAGE_KEY = 'backgroundColor';
const STYLE_ID = 'background-color-addon-style';

// Injecte (ou met à jour) une balise <style> qui colore le fond de la page.
// Le !important + l'injection en fin de <html> priment sur la plupart des CSS.
function applyColor(color) {
  let style = document.getElementById(STYLE_ID);
  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    (document.head ?? document.documentElement).appendChild(style);
  }
  style.textContent = `html, body { background-color: ${color} !important; }`;
}

// Supprime la balise injectée : la page retrouve sa couleur d'origine.
function resetColor() {
  document.getElementById(STYLE_ID)?.remove();
}

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    // Réapplique la couleur sauvegardée au chargement de la page.
    browser.storage.local.get(STORAGE_KEY).then((result) => {
      const color = result[STORAGE_KEY];
      if (typeof color === 'string' && color) {
        applyColor(color);
      }
    });

    // Réception des messages envoyés par le popup.
    browser.runtime.onMessage.addListener((message) => {
      if (message?.type === 'bg-color:set' && typeof message.color === 'string') {
        applyColor(message.color);
      } else if (message?.type === 'bg-color:reset') {
        resetColor();
      }
    });
  },
});
