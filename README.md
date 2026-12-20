# MPC, My Personal Coach

Application mobile (PWA) de suivi de perte de poids, d'équilibre alimentaire et d'entraînement.
Elle reprend le programme du tableur de coaching : plan repas jour d'entraînement et jour de repos,
base de 140 aliments, 4 séances de force (Push, Pull, Legs, Half haut) et 1 séance de cardio fondamental par semaine.

- Aucune installation de build : HTML, CSS et JavaScript, hébergés sur GitHub Pages.
- Données enregistrées sur le téléphone, avec sauvegarde en ligne chiffrée par une clé personnelle (Supabase).
- Fonctionne hors ligne une fois installée sur l'écran d'accueil.

## Structure

| Fichier | Rôle |
|---|---|
| `js/data.js` | Aliments, repas, séances, compléments, questions du check-in |
| `js/store.js` | État, calculs, sauvegarde locale et en ligne, photos |
| `js/app.js` | Écrans et actions |
| `js/ui.js` | Composants (barre chargée, anneaux, courbe, fenêtres) |
| `sw.js` | Cache hors ligne |
