# MPC, My Personal Coach

Application mobile (PWA) de suivi de perte de poids, d'entraînement, de pas et d'eau.
Elle reprend le programme du tableur de coaching : 4 séances de force (Push, Pull, Legs, Half haut)
et 1 séance de cardio fondamental par semaine. Le suivi des performances (volume, charges estimées,
records, progression par exercice) et la projection de poids sont calculés à partir de tes saisies.

- Aucune installation de build : HTML, CSS et JavaScript, hébergés sur GitHub Pages.
- Données enregistrées sur le téléphone, avec sauvegarde en ligne chiffrée par une clé personnelle (Supabase).
- Fonctionne hors ligne une fois installée sur l'écran d'accueil.

## Structure

| Fichier | Rôle |
|---|---|
| `js/data.js` | Séances, jours d'entraînement, compléments |
| `js/store.js` | État, calculs de performance et de projection, sauvegarde locale et en ligne |
| `js/app.js` | Écrans et actions |
| `js/ui.js` | Composants (barre chargée, courbes, barres, fenêtres) |
| `sw.js` | Cache hors ligne |
