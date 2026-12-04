import React, { useEffect, useState } from 'react';
import { browser } from 'wxt/browser';

const STORAGE_KEY = 'backgroundColor';
const DEFAULT_COLOR = '#ffffff';

// Palette de couleurs prédéfinies (12 couleurs).
const PRESET_COLORS = [
  '#ffffff',
  '#f5f5dc',
  '#ffe082',
  '#ffab91',
  '#ff8a80',
  '#ea80fc',
  '#b39ddb',
  '#8c9eff',
  '#80d8ff',
  '#84ffff',
  '#a7ffeb',
  '#ccff90',
];

async function getActiveTab() {
  const tabs = await browser.tabs.query({
    active: true,
    currentWindow: true,
  });
  return tabs[0];
}

async function sendToActiveTab(message) {
  const tab = await getActiveTab();
  if (tab?.id == null) return;
  try {
    await browser.tabs.sendMessage(tab.id, message);
  } catch {
    // L'onglet actif ne permet pas les content scripts (ex. about:, boutique).
  }
}

export default function App() {
  const [color, setColor] = useState(DEFAULT_COLOR);

  // Restaure la couleur sauvegardée au chargement du popup.
  useEffect(() => {
    browser.storage.local.get(STORAGE_KEY).then((result) => {
      if (typeof result[STORAGE_KEY] === 'string') {
        setColor(result[STORAGE_KEY]);
      }
    });
  }, []);

  const applyColor = (newColor) => {
    setColor(newColor);
    browser.storage.local.set({ [STORAGE_KEY]: newColor });
    sendToActiveTab({ type: 'bg-color:set', color: newColor });
  };

  const resetColor = () => {
    setColor(DEFAULT_COLOR);
    browser.storage.local.remove(STORAGE_KEY);
    sendToActiveTab({ type: 'bg-color:reset' });
  };

  return (
    <main className="popup">
      <h1>Background Color Addon</h1>

      <section className="palette" aria-label="Couleurs prédéfinies">
        {PRESET_COLORS.map((preset) => (
          <button
            key={preset}
            type="button"
            className={`swatch${preset === color ? ' selected' : ''}`}
            style={{ backgroundColor: preset }}
            title={preset}
            aria-label={`Appliquer la couleur ${preset}`}
            onClick={() => applyColor(preset)}
          />
        ))}
      </section>

      <label className="custom-color">
        Couleur libre
        <input
          type="color"
          value={color}
          onChange={(event) => applyColor(event.target.value)}
        />
      </label>

      <p className="current">
        Couleur actuelle : <code>{color}</code>
      </p>

      <button type="button" className="reset" onClick={resetColor}>
        Réinitialiser
      </button>
    </main>
  );
}
