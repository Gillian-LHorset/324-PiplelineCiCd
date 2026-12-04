import { defineConfig } from 'wxt';

// https://wxt.dev/guide/essentials/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  // Firefox : pas de collecte de données dans cette extension.
  suppressWarnings: {
    firefoxDataCollection: true,
  },
  manifest: {
    name: 'Background Color Addon',
    description:
      'Change la couleur de fond des pages web visitées depuis un popup React.',
    version: '0.0.1',
    author: {
      // À compléter avec votre adresse e-mail.
      email: '',
    },
    permissions: ['storage', 'activeTab'],
    icons: {
      16: '/icon-16.png',
      32: '/icon-32.png',
    },
    browser_specific_settings: {
      gecko: {
        id: 'background-color-addon@example.com',
        strict_min_version: '109.0',
      },
    },
  },
});
