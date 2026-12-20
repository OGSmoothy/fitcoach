import { init } from './app.js';
import { toast } from './ui.js';

init();
const sp = document.getElementById('splash');
if (sp) setTimeout(() => sp.remove(), 2000);
if ('serviceWorker' in navigator) {
  const avait = !!navigator.serviceWorker.controller;
  // Une nouvelle version prend la main : on propose de recharger pour l'afficher.
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (avait) toast('Une nouvelle version de MPC est prête.', [{ label: 'Recharger', primary: true, run: () => location.reload() }], 0);
  });
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
