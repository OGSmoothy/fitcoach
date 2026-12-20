// Guide des exercices : figures animées (squelette en SVG animé), carte des muscles et fiches explicatives.
import { esc } from './ui.js';

// ---------------------------------------------------------------- cinématique
const L = { T: 42, H: 16, UA: 27, FA: 26, TH: 35, SH: 35, FT: 12 };
const rad = (a) => (a * Math.PI) / 180;
const dir = (a) => [Math.cos(rad(a)), Math.sin(rad(a))];
const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l];
const BASE = { P: [110, 80], t: -90, th: 90, sh: 90, ft: 0, u: 90, f: 90, tl: 1, sl: 1 };

function joints(pose, front) {
  const o = { ...BASE, ...pose }, P = o.P;
  const J = {};
  const td = dir(o.t);
  J.P = P; J.N = add(P, td, L.T); J.Hd = add(P, td, L.T + L.H);
  const leg = (hip, th, sh, sx = 1) => {
    const a = (v) => (sx === 1 ? v : 180 - v);
    const K = add(hip, dir(a(th)), L.TH * o.tl), A = add(K, dir(a(sh)), L.SH * o.sl);
    return { K, A, F: add(A, dir(sx === 1 ? o.ft : 180 - o.ft), L.FT) };
  };
  const arm = (S, sx = 1) => {
    const a = (v) => (sx === 1 ? v : 180 - v);
    const E = add(S, dir(a(o.u)), L.UA), W = add(E, dir(a(o.f)), L.FA);
    return { S, E, W };
  };
  if (!front) {
    Object.assign(J, leg(P, o.th, o.sh), arm(J.N));
  } else {
    const Pr = [P[0] + 7, P[1]], Pl = [P[0] - 7, P[1]], Sr = [J.N[0] + 11, J.N[1] + 3], Sl = [J.N[0] - 11, J.N[1] + 3];
    const r = leg(Pr, o.th, o.sh, 1), l = leg(Pl, o.th, o.sh, -1), ar = arm(Sr, 1), al = arm(Sl, -1);
    Object.assign(J, { Pr, Pl, Sr, Sl, Kr: r.K, Ar: r.A, Kl: l.K, Al: l.A, Er: ar.E, Wr: ar.W, El: al.E, Wl: al.W, S: Sr, E: ar.E, W: ar.W, K: r.K, A: r.A });
  }
  return J;
}

const f1 = (n) => (Math.round(n * 10) / 10);
const ANIM = 'dur="3.4s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.42;.55;.97;1" keySplines=".45 0 .25 1;0 0 1 1;.45 0 .25 1;0 0 1 1"';
const an = (attr, a, b) => (a === b ? '' : `<animate attributeName="${attr}" values="${f1(a)};${f1(b)};${f1(b)};${f1(a)};${f1(a)}" ${ANIM}/>`);
const pt = (J, k) => J[k];
function line(JA, JB, a, b, w, cls = 'lb') {
  const A = JA[a], B = JA[b], A2 = JB[a], B2 = JB[b];
  return `<line class="${cls}" stroke-width="${w}" x1="${f1(A[0])}" y1="${f1(A[1])}" x2="${f1(B[0])}" y2="${f1(B[1])}">${an('x1', A[0], A2[0])}${an('y1', A[1], A2[1])}${an('x2', B[0], B2[0])}${an('y2', B[1], B2[1])}</line>`;
}
function dot(JA, JB, k, r, cls, off = [0, 0]) {
  const A = JA[k], B = JB[k];
  return `<circle class="${cls}" r="${r}" cx="${f1(A[0] + off[0])}" cy="${f1(A[1] + off[1])}">${an('cx', A[0] + off[0], B[0] + off[0])}${an('cy', A[1] + off[1], B[1] + off[1])}</circle>`;
}
function mid(J, a, b, t) { return [J[a][0] + (J[b][0] - J[a][0]) * t, J[a][1] + (J[b][1] - J[a][1]) * t]; }

// ---------------------------------------------------------------- décor
const bench = (x1, y, x2, h = 138) => `<rect class="eq" x="${x1}" y="${y}" width="${x2 - x1}" height="8" rx="4"/><path class="eqs" d="M${x1 + 12} ${y + 8}V${h}M${x2 - 12} ${y + 8}V${h}"/>`;
const seat = (x1, y, x2, h = 138) => `<rect class="eq" x="${x1}" y="${y}" width="${x2 - x1}" height="8" rx="4"/><path class="eqs" d="M${(x1 + x2) / 2} ${y + 8}V${h}"/>`;
const padLine = (a, b, w = 9) => `<line class="eqp" stroke-width="${w}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`;
const pulley = (x, y) => `<circle class="eqs" fill="none" cx="${x}" cy="${y}" r="5"/><path class="eqs" d="M${x} ${y - 5}V${y - 18}"/>`;

// ---------------------------------------------------------------- exercices
const STAND = { P: [110, 80] };
const LYING = { P: [150, 100], t: 180, th: 0, sh: 90 };
export const EX = {
  'Développé couché haltère': {
    floor: 138, stat: bench(88, 107, 178), A: { ...LYING, u: -92, f: -90 }, B: { ...LYING, u: 35, f: -95 }, hold: 'db', glow: ['N', 'P', .3],
    main: ['pecs'], sec: ['delts', 'triceps'], tags: 'Pectoraux, épaules, triceps',
    steps: ['Allonge-toi, pieds à plat, omoplates serrées et plaquées sur le banc.', 'Pars bras tendus au-dessus de la poitrine, haltères alignés avec les épaules.', 'Descends en 2 à 3 secondes, coudes à environ 45° du corps, jusqu\'à sentir l\'étirement des pecs.', 'Pousse en soufflant, sans claquer les coudes en haut.'],
    erreurs: ['Décoller les fesses ou cambrer à l\'excès.', 'Écarter les coudes à 90° : l\'épaule souffre.'], astuce: 'Imagine que tu veux rapprocher les poignets au sommet, pas seulement pousser vers le haut.',
  },
  'Développé machine': {
    floor: 138, stat: `${seat(98, 106, 150)}${padLine([114, 104], [109, 42], 8)}`, A: { P: [120, 100], t: -95, th: 0, sh: 90, u: 0, f: 0 }, B: { P: [120, 100], t: -95, th: 0, sh: 90, u: 60, f: -20 }, hold: 'bar', glow: ['N', 'P', .25],
    main: ['pecs'], sec: ['delts', 'triceps'], tags: 'Pectoraux, épaules, triceps',
    steps: ['Règle le siège pour que les poignées soient à hauteur du milieu de la poitrine.', 'Dos collé au dossier, épaules basses, pieds au sol.', 'Pousse devant toi sans verrouiller complètement les coudes.', 'Reviens lentement, en gardant les poids suspendus entre les séries.'],
    erreurs: ['Hausser les épaules vers les oreilles.', 'Laisser le poids retomber d\'un coup en revenant.'], astuce: 'Mouvement guidé : profites-en pour chercher la contraction des pecs à chaque répétition.',
  },
  'Élévation Y avec haltère': {
    floor: 152, stat: '', A: { P: [100, 80], t: -60, th: 75, sh: 100, u: 95, f: 95 }, B: { P: [100, 80], t: -60, th: 75, sh: 100, u: -25, f: -25 }, hold: 'db', glow: ['N', 'E', .12],
    main: ['rdelts', 'traps'], sec: ['delts'], tags: 'Arrière d\'épaules, trapèzes inférieurs',
    steps: ['Penche-toi en avant, dos plat, genoux légèrement fléchis, haltères légers.', 'Bras tendus vers le bas, légèrement fléchis aux coudes.', 'Lève les bras en Y, vers l\'avant et en haut, pouces vers le plafond.', 'Redescends en contrôlant. Charges progressives pour ménager l\'épaule droite.'],
    erreurs: ['Prendre trop lourd et lancer avec le dos.', 'Monter les épaules jusqu\'aux oreilles.'], astuce: 'Pense à écarter les haltères plus qu\'à les lever : ça active mieux les omoplates.',
  },
  'Extension poulie barre Z': {
    floor: 152, stat: pulley(128, -2), A: { P: [105, 80], t: -88, u: 95, f: -15 }, B: { P: [105, 80], t: -88, u: 95, f: 80 }, hold: 'bar', cable: [128, -7], glow: ['S', 'E', .5],
    main: ['triceps'], sec: [], tags: 'Triceps',
    steps: ['Debout face à la poulie haute, coudes collés aux côtes.', 'Pars avec les avant-bras relevés, un peu au-dessus de l\'horizontale.', 'Pousse la barre vers le bas jusqu\'à tendre complètement les bras.', 'Remonte lentement sans bouger les coudes.'],
    erreurs: ['Laisser les coudes partir vers l\'avant.', 'Se pencher sur la barre pour pousser avec le poids du corps.'], astuce: 'Marque une petite pause bras tendus pour bien sentir le triceps.',
  },
  'Skull-crusher avec haltère': {
    floor: 138, stat: bench(88, 107, 178), A: { ...LYING, u: -90, f: -90 }, B: { ...LYING, u: -82, f: 160 }, hold: 'db', glow: ['S', 'E', .5],
    main: ['triceps'], sec: [], tags: 'Triceps',
    steps: ['Allonge-toi, bras verticaux au-dessus des épaules.', 'Plie uniquement les coudes pour amener l\'haltère vers le front ou derrière la tête.', 'Garde les bras immobiles, coudes pointés vers le plafond.', 'Tends les bras en soufflant.'],
    erreurs: ['Laisser les coudes s\'écarter.', 'Descendre trop vite avec une charge trop lourde.'], astuce: 'Commence léger : les coudes n\'aiment pas la triche sur cet exercice.',
  },
  'Tirage vertical prise pronation': {
    floor: 136, stat: `${seat(100, 106, 142, 136)}${padLine([140, 88], [162, 92], 8)}${pulley(131, -2)}`, A: { P: [120, 100], t: -100, th: -5, sh: 90, u: -70, f: -70 }, B: { P: [120, 100], t: -100, th: -5, sh: 90, u: 120, f: -45 }, hold: 'bar', cable: [131, -7], glow: ['N', 'P', .35],
    main: ['lats'], sec: ['biceps', 'rdelts'], tags: 'Grand dorsal, biceps',
    steps: ['Cale les cuisses sous les coussins, saisis la barre un peu plus large que les épaules, mains en pronation.', 'Bascule légèrement le buste en arrière, poitrine sortie.', 'Tire la barre vers le haut de la poitrine en menant avec les coudes vers le bas.', 'Remonte lentement jusqu\'à sentir les dorsaux s\'étirer.'],
    erreurs: ['Tirer avec les biceps et les bras seulement.', 'Se balancer d\'avant en arrière pour lancer la barre.'], astuce: 'Imagine glisser tes coudes dans tes poches arrière.',
  },
  'Tirage horizontal prise serrée': {
    floor: 132, stat: `${seat(78, 116, 122, 132)}<rect class="eq" x="158" y="105" width="6" height="27" rx="3"/>${pulley(205, 56)}`, A: { P: [100, 110], t: -90, th: -15, sh: 50, u: -10, f: -10 }, B: { P: [100, 110], t: -100, th: -15, sh: 50, u: 100, f: 5 }, hold: 'bar', cable: [205, 56], glow: ['N', 'P', .4],
    main: ['lats', 'traps'], sec: ['biceps', 'rdelts'], tags: 'Dos (épaisseur), biceps',
    steps: ['Assieds-toi, pieds sur la plateforme, genoux légèrement fléchis, dos droit.', 'Pars bras tendus, épaules relâchées vers l\'avant sans arrondir le dos.', 'Tire la poignée vers le bas du ventre en serrant les omoplates.', 'Reviens lentement, bras tendus, sans te pencher en avant.'],
    erreurs: ['Se balancer fortement pour tirer.', 'Arrondir le bas du dos en fin d\'extension.'], astuce: 'Garde la poitrine haute et pense à « coudes vers l\'arrière » plutôt que « mains vers le ventre ».',
  },
  'Rowing haltère sur banc incliné': {
    floor: 152, stat: padLine([84, 108], [140, 52], 9), A: { P: [95, 92], t: -50, th: 135, sh: 100, u: 92, f: 90 }, B: { P: [95, 92], t: -50, th: 135, sh: 100, u: 165, f: 95 }, hold: 'db', glow: ['N', 'P', .45],
    main: ['lats', 'rdelts'], sec: ['biceps', 'traps'], tags: 'Dos, arrière d\'épaules',
    steps: ['Allonge-toi sur le ventre sur le banc incliné, poitrine appuyée, haltères bras tendus.', 'Tire les haltères vers les hanches en menant avec les coudes.', 'Serre les omoplates une seconde en haut du mouvement.', 'Redescends en 2 à 3 secondes, bras presque tendus.'],
    erreurs: ['Décoller la poitrine du banc.', 'Hausser les épaules pour compenser.'], astuce: 'Le banc t\'empêche de tricher : concentre-toi sur la contraction entre les omoplates.',
  },
  'Curl biceps haltère': {
    floor: 152, stat: '', A: { ...STAND, u: 92, f: 92 }, B: { ...STAND, u: 84, f: -75 }, hold: 'db', glow: ['S', 'E', .55],
    main: ['biceps'], sec: [], tags: 'Biceps',
    steps: ['Debout, haltères le long du corps, paumes vers l\'avant, coudes collés.', 'Plie les coudes pour amener les haltères vers les épaules.', 'Contracte une seconde en haut sans lever les coudes.', 'Redescends lentement, jusqu\'à l\'extension quasi complète.'],
    erreurs: ['Balancer le dos pour lancer la charge.', 'Laisser les coudes partir vers l\'avant.'], astuce: 'Descente lente, 3 secondes : c\'est là que le biceps travaille le plus.',
  },
  'Curl poulie barre Z': {
    floor: 152, stat: `<circle class="eqs" fill="none" cx="158" cy="146" r="5"/>`, A: { ...STAND, u: 92, f: 80 }, B: { ...STAND, u: 84, f: -75 }, hold: 'bar', cable: [158, 146], glow: ['S', 'E', .55],
    main: ['biceps'], sec: [], tags: 'Biceps',
    steps: ['Debout face à la poulie basse, barre Z en supination, coudes collés au corps.', 'Plie les coudes pour monter la barre vers le haut de la poitrine.', 'Serre le biceps en haut, sans cambrer.', 'Redescends lentement : la poulie garde une tension constante.'],
    erreurs: ['Reculer le buste pour finir la répétition.', 'Lâcher la charge en bas.'], astuce: 'La tension reste continue avec la poulie : évite de poser le poids entre deux répétitions.',
  },
  'Leg extension': {
    floor: 138, stat: `${seat(78, 106, 140)}${padLine([103, 104], [98, 42], 8)}`, A: { P: [100, 100], t: -95, th: 0, sh: 90, u: 70, f: 10 }, B: { P: [100, 100], t: -95, th: 0, sh: -8, u: 70, f: 10 }, hold: 'pad', hA: 'A', glow: ['P', 'K', .5],
    main: ['quads'], sec: [], tags: 'Quadriceps',
    steps: ['Règle le dossier pour que les genoux soient alignés avec l\'axe de la machine.', 'Place le coussin sur le bas des tibias, juste au-dessus des chevilles.', 'Tends les jambes en soufflant, sans verrouiller brutalement les genoux.', 'Redescends lentement sans reposer les plaques.'],
    erreurs: ['Décoller les fesses du siège pour monter la charge.', 'Balancer la jambe avec élan.'], astuce: 'Marque une pause d\'une seconde en haut pour sentir la contraction du quadriceps.',
  },
  'Leg press': {
    floor: 128, stat: `${padLine([92, 122], [44, 72], 10)}<line class="eqs" x1="112" y1="108" x2="172" y2="34"/>`, A: { P: [80, 110], t: -135, th: -70, sh: 15, u: 60, f: 20 }, B: { P: [80, 110], t: -135, th: -38, sh: -32, u: 60, f: 20 }, hold: 'pad', hA: 'A', glow: ['P', 'K', .5],
    main: ['quads', 'glutes'], sec: ['hams', 'calves'], tags: 'Quadriceps, fessiers',
    steps: ['Dos et bassin bien plaqués sur l\'assise, pieds à largeur d\'épaules sur la plateforme.', 'Déverrouille la machine et descends jusqu\'à environ 90° aux genoux.', 'Pousse avec tout le pied, talons bien appuyés.', 'Ne verrouille pas les genoux en haut du mouvement.'],
    erreurs: ['Laisser le bas du dos décoller en bas du mouvement.', 'Rentrer les genoux vers l\'intérieur en poussant.'], astuce: 'Garde les genoux dans l\'axe des pieds du début à la fin.',
  },
  'Leg curl allongé': {
    floor: 138, stat: bench(60, 107, 155), A: { P: [130, 100], t: 180, th: 0, sh: 0, u: 170, f: 170 }, B: { P: [130, 100], t: 180, th: 0, sh: -110, u: 170, f: 170 }, hold: 'pad', hA: 'A', glow: ['P', 'K', .5],
    main: ['hams'], sec: ['calves'], tags: 'Ischio-jambiers',
    steps: ['Allonge-toi sur le ventre, coussin au-dessus des talons, hanches plaquées.', 'Plie les genoux pour amener les talons vers les fessiers.', 'Contracte en haut sans décoller les hanches.', 'Redescends en 3 secondes sans perdre la tension.'],
    erreurs: ['Cambrer le bas du dos pour aider.', 'Descendre d\'un coup et rebondir en bas.'], astuce: 'Serre un peu les fessiers pour garder le bassin collé au banc.',
  },
  'RDL haltère': {
    floor: 152, stat: '', A: { P: [110, 80], t: -90, th: 90, sh: 90, u: 90, f: 90 }, B: { P: [90, 80], t: -20, th: 65, sh: 75, u: 90, f: 90 }, hold: 'db', glow: ['P', 'K', .55],
    main: ['hams', 'glutes'], sec: ['lowback', 'traps'], tags: 'Ischio-jambiers, fessiers, bas du dos',
    steps: ['Debout, haltères devant les cuisses, genoux à peine fléchis, dos neutre.', 'Recule les hanches comme pour fermer une porte avec les fesses.', 'Fais glisser les haltères le long des jambes jusqu\'à l\'étirement des ischios.', 'Remonte en poussant les hanches vers l\'avant, fessiers contractés.'],
    erreurs: ['Arrondir le dos : c\'est la seule règle à ne jamais enfreindre.', 'Plier les genoux comme pour un squat.'], astuce: 'Regarde un point au sol à 2 mètres devant toi pour garder la nuque alignée.',
  },
  'Extension mollet Smith': {
    floor: 152, stat: '<line class="eqs" x1="70" y1="-20" x2="70" y2="152"/>', A: { P: [110, 80], th: 90, sh: 90, ft: 0, u: -50, f: 110 }, B: { P: [110, 71], th: 90, sh: 90, ft: 55, u: -50, f: 110 }, hold: 'yoke', glow: ['K', 'A', .45],
    main: ['calves'], sec: [], tags: 'Mollets',
    steps: ['Place la barre sur les trapèzes, pointes des pieds sur le sol ou une cale.', 'Descends les talons pour étirer complètement les mollets.', 'Monte sur la pointe des pieds le plus haut possible.', 'Marque une pause d\'une seconde en haut, puis redescends lentement.'],
    erreurs: ['Faire de petites répétitions sans amplitude.', 'Plier les genoux pour aider.'], astuce: 'L\'amplitude complète compte plus que la charge : étirement bas, contraction haute.',
  },
  'Adducteurs': {
    front: true, floor: 152, stat: `<rect class="eq" x="92" y="106" width="56" height="8" rx="4"/><path class="eqs" d="M120 114V152"/>`, A: { P: [120, 100], th: 22, sh: 92, u: 80, f: 95 }, B: { P: [120, 100], th: 75, tl: .45, sh: 92, u: 80, f: 95 }, hold: 'kneepads', glow: ['Pr', 'Kr', .5],
    main: ['adduct'], sec: [], tags: 'Adducteurs (intérieur des cuisses)',
    steps: ['Assieds-toi dos bien appuyé, jambes écartées sur les coussins intérieurs.', 'Règle l\'amplitude pour partir d\'un écart confortable.', 'Rapproche les jambes en contractant l\'intérieur des cuisses.', 'Reviens lentement sans laisser les plaques se toucher.'],
    erreurs: ['Utiliser l\'élan pour fermer les jambes.', 'Régler un écart trop grand qui tire sur les hanches.'], astuce: 'Une seconde de contraction au centre, puis retour en 3 secondes.',
  },
  'Abducteurs': {
    front: true, floor: 152, stat: `<rect class="eq" x="92" y="106" width="56" height="8" rx="4"/><path class="eqs" d="M120 114V152"/>`, A: { P: [120, 100], th: 75, tl: .45, sh: 92, u: 80, f: 95 }, B: { P: [120, 100], th: 22, sh: 92, u: 80, f: 95 }, hold: 'kneepads', glow: ['Pr', 'Kr', .5],
    main: ['abduct'], sec: ['glutes'], tags: 'Abducteurs, moyen fessier',
    steps: ['Assieds-toi, dos appuyé, coussins à l\'extérieur des genoux.', 'Pars jambes serrées, bassin stable.', 'Écarte les jambes sans décoller les fessiers du siège.', 'Reviens lentement jusqu\'à la position de départ.'],
    erreurs: ['Pencher le buste pour aider l\'ouverture.', 'Faire de trop courtes amplitudes.'], astuce: 'Pousse les genoux vers l\'extérieur plutôt que les pieds.',
  },
  'Développé incliné à la Smith machine': {
    floor: 146, stat: `${padLine([122, 120], [70, 66], 10)}<line class="eqs" x1="82" y1="-20" x2="82" y2="146"/>`, A: { P: [110, 110], t: -135, th: -5, sh: 90, u: -90, f: -90 }, B: { P: [110, 110], t: -135, th: -5, sh: 90, u: 70, f: -90 }, hold: 'bar', glow: ['N', 'P', .3],
    main: ['pecs', 'delts'], sec: ['triceps'], tags: 'Haut des pectoraux, épaules',
    steps: ['Règle le banc à 30 ou 45°, barre au-dessus du haut de la poitrine.', 'Décroche la barre, coudes à environ 45° du buste.', 'Descends en contrôle vers le haut des pecs.', 'Pousse en soufflant jusqu\'à presque tendre les bras.'],
    erreurs: ['Descendre trop haut, vers le cou.', 'Rebondir sur la poitrine.'], astuce: 'Épaule droite fragile : arrête la descente dès que tu sens de l\'instabilité.',
  },
  'Butterfly': {
    front: true, floor: 152, stat: '<rect class="eqp" x="104" y="40" width="32" height="64" rx="8" stroke="none"/><rect class="eq" x="92" y="106" width="56" height="8" rx="4"/>', A: { P: [120, 104], t: -90, th: 10, tl: .9, sh: 92, u: 10, f: -80 }, B: { P: [120, 104], t: -90, th: 10, tl: .9, sh: 92, u: 125, f: -90 }, hold: 'pad', hA: 'W', glow: ['N', 'P', .25],
    main: ['pecs'], sec: ['delts'], tags: 'Pectoraux',
    steps: ['Règle le siège pour que les poignées soient à hauteur de poitrine.', 'Dos collé, avant-bras sur les coussins, coudes à hauteur d\'épaules.', 'Rapproche les bras devant toi en serrant les pectoraux.', 'Ouvre lentement jusqu\'à l\'étirement, sans aller trop loin derrière le plan du dos.'],
    erreurs: ['Descendre trop loin en arrière : l\'épaule est fragile.', 'Utiliser l\'élan avec le buste.'], astuce: 'Imagine que tu fais un câlin à un gros arbre.',
  },
  'Tirage unilatéral à la poulie': {
    floor: 136, stat: `${seat(100, 106, 142, 136)}${pulley(131, -2)}`, A: { P: [120, 100], t: -100, th: -5, sh: 90, u: -75, f: -75 }, B: { P: [120, 100], t: -100, th: -5, sh: 90, u: 125, f: -40 }, hold: 'grip', cable: [131, -7], glow: ['N', 'P', .35],
    main: ['lats'], sec: ['biceps'], tags: 'Grand dorsal, biceps',
    steps: ['Poulie en position haute, saisis la poignée d\'une main, buste légèrement incliné.', 'Pars bras tendu, épaule relâchée vers le haut.', 'Tire le coude vers la hanche en serrant le dorsal.', 'Remonte lentement. Change de bras après les séries.'],
    erreurs: ['Tourner le buste pour tirer.', 'Remonter l\'épaule vers l\'oreille.'], astuce: 'Pense à « coude dans la poche » : la main n\'est qu\'un crochet.',
  },
  'Élévation unilatérale à la poulie': {
    front: true, single: true, floor: 152, stat: '<circle class="eqs" fill="none" cx="52" cy="146" r="5"/>', A: { P: [120, 80], th: 84, sh: 90, u: 95, f: 92 }, B: { P: [120, 80], th: 84, sh: 90, u: -3, f: -3 }, hold: 'grip', cable: [52, 146], glow: ['S', 'E', .2],
    main: ['delts'], sec: ['traps'], tags: 'Épaules (deltoïde moyen)',
    steps: ['Poulie basse à l\'opposé du bras travaillé, cuff autour du poignet.', 'Bras le long du corps, coude légèrement fléchi.', 'Lève le bras sur le côté jusqu\'à l\'horizontale.', 'Redescends lentement, sans te laisser tirer par la poulie.'],
    erreurs: ['Monter au-dessus de l\'horizontale en haussant l\'épaule.', 'Balancer le buste pour lancer.'], astuce: 'Mène avec le coude, comme si tu versais une cruche d\'eau.',
  },
  'Curl haltère unilatéral sur banc incliné': {
    floor: 146, stat: padLine([128, 120], [84, 62], 10), A: { P: [120, 110], t: -125, th: -10, sh: 90, u: 95, f: 90 }, B: { P: [120, 110], t: -125, th: -10, sh: 90, u: 95, f: -60 }, hold: 'db', glow: ['S', 'E', .5],
    main: ['biceps'], sec: [], tags: 'Biceps (long chef)',
    steps: ['Assieds-toi sur le banc incliné, dos appuyé, bras pendant derrière l\'axe du corps.', 'Paume vers l\'avant, épaule immobile.', 'Plie le coude pour monter l\'haltère vers l\'épaule.', 'Descends lentement jusqu\'à l\'étirement complet.'],
    erreurs: ['Avancer l\'épaule pour aider.', 'Raccourcir la descente.'], astuce: 'La position penchée étire le biceps : profite de cet étirement en bas.',
  },
  'Extension poulie unilatérale derrière la tête': {
    floor: 152, stat: '<circle class="eqs" fill="none" cx="42" cy="146" r="5"/>', A: { P: [105, 80], t: -90, u: -80, f: 150 }, B: { P: [105, 80], t: -90, u: -80, f: -80 }, hold: 'grip', cable: [42, 146], glow: ['S', 'E', .5],
    main: ['triceps'], sec: [], tags: 'Triceps (long chef)',
    steps: ['Dos à la poulie basse, poignée dans la main, bras levé à la verticale.', 'Coude près de la tête, pointé vers le plafond.', 'Tends le bras vers le haut en ne bougeant que l\'avant-bras.', 'Reviens lentement derrière la tête.'],
    erreurs: ['Laisser le coude s\'ouvrir sur le côté.', 'Cambrer le dos pour compenser.'], astuce: 'Garde les abdos serrés pour que le bas du dos ne se creuse pas.',
  },
};

export const hasGuide = (n) => !!EX[n];

// ---------------------------------------------------------------- dessin de la figure
export function figure(name, { big = false, id = '' } = {}) {
  const d = EX[name]; if (!d) return '';
  const front = !!d.front, JA = joints(d.A, front), JB = joints(d.B, front);
  const floor = d.floor ?? 150;
  const out = [];
  out.push(`<line class="fl" x1="10" y1="${floor + 2}" x2="230" y2="${floor + 2}"/>`);
  out.push(d.stat || '');
  const wpt = front ? 'W' : 'W';
  if (d.cable) out.push(`<line class="cb" x1="${d.cable[0]}" y1="${d.cable[1]}" x2="${f1(JA[wpt][0])}" y2="${f1(JA[wpt][1])}">${an('x2', JA[wpt][0], JB[wpt][0])}${an('y2', JA[wpt][1], JB[wpt][1])}</line>`);
  if (!front) {
    out.push(line(JA, JB, 'P', 'K', 8, 'lb')); out.push(line(JA, JB, 'K', 'A', 7, 'lb')); out.push(line(JA, JB, 'A', 'F', 6, 'lb'));
    out.push(line(JA, JB, 'P', 'N', 12, 'lt'));
    if (d.glow) { const g = d.glow, cA = mid(JA, g[0], g[1], g[2]), cB = mid(JB, g[0], g[1], g[2]); out.push(`<circle class="gl" r="13" cx="${f1(cA[0])}" cy="${f1(cA[1])}">${an('cx', cA[0], cB[0])}${an('cy', cA[1], cB[1])}</circle>`); }
    if (!d.noarm) { out.push(line(JA, JB, 'S', 'E', 7, 'la')); out.push(line(JA, JB, 'E', 'W', 6, 'la')); }
    out.push(dot(JA, JB, 'Hd', 9, 'hd'));
  } else {
    const mir = (k) => k;
    out.push(line(JA, JB, 'Pr', 'Kr', 8, 'lb')); out.push(line(JA, JB, 'Kr', 'Ar', 7, 'lb')); out.push(line(JA, JB, 'Pl', 'Kl', 8, 'lb')); out.push(line(JA, JB, 'Kl', 'Al', 7, 'lb'));
    out.push(line(JA, JB, 'P', 'N', 16, 'lt'));
    if (d.glow) { const g = d.glow, cA = mid(JA, g[0], g[1], g[2]), cB = mid(JB, g[0], g[1], g[2]); out.push(`<circle class="gl" r="13" cx="${f1(cA[0])}" cy="${f1(cA[1])}">${an('cx', cA[0], cB[0])}${an('cy', cA[1], cB[1])}</circle>`); }
    out.push(line(JA, JB, 'Sr', 'Er', 7, 'la')); out.push(line(JA, JB, 'Er', 'Wr', 6, 'la'));
    if (!d.single) { out.push(line(JA, JB, 'Sl', 'El', 7, 'la')); out.push(line(JA, JB, 'El', 'Wl', 6, 'la')); }
    out.push(dot(JA, JB, 'Hd', 9, 'hd'));
    void mir;
  }
  // charges
  const keyW = front ? 'Wr' : 'W';
  if (d.hold === 'db') out.push(dot(JA, JB, keyW, 6.5, 'wt'));
  else if (d.hold === 'grip') out.push(dot(JA, JB, keyW, 4.5, 'wt'));
  else if (d.hold === 'bar') { out.push(dot(JA, JB, keyW, 5.5, 'wt')); if (front) out.push(dot(JA, JB, 'Wl', 5.5, 'wt')); }
  else if (d.hold === 'yoke') out.push(dot(JA, JB, 'N', 7, 'wt', [-3, -4]));
  else if (d.hold === 'pad') out.push(dot(JA, JB, d.hA === 'W' ? keyW : 'A', 6, 'wt')), d.hA === 'W' && front && out.push(dot(JA, JB, 'Wl', 6, 'wt'));
  else if (d.hold === 'kneepads') { out.push(dot(JA, JB, 'Kr', 7, 'wt')); out.push(dot(JA, JB, 'Kl', 7, 'wt')); }
  // cadrage automatique sur l'amplitude réelle du mouvement
  const xs = [], ys = [];
  for (const J of [JA, JB]) for (const k of Object.keys(J)) { if (['Hd', 'N', 'P', 'K', 'A', 'F', 'S', 'E', 'W', 'Pr', 'Pl', 'Kr', 'Kl', 'Ar', 'Al', 'Er', 'El', 'Wr', 'Wl', 'Sr', 'Sl'].includes(k)) { xs.push(J[k][0]); ys.push(J[k][1]); } }
  if (d.cable) { xs.push(d.cable[0]); ys.push(d.cable[1]); }
  ys.push(floor + 2);
  let x0 = Math.min(...xs) - 26, x1 = Math.max(...xs) + 26, y0 = Math.min(...ys) - 22, y1 = Math.max(...ys) + 8;
  let w = x1 - x0, h = y1 - y0; const R = 1.6;
  if (w / h < R) { const nw = h * R; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / R; y0 -= (nh - h) / 2; h = nh; }
  const vb = `${f1(x0)} ${f1(y0)} ${f1(w)} ${f1(h)}`;
  return `<svg class="fig" id="${id}" viewBox="${vb}" role="img" aria-label="Animation de l'exercice ${esc(name)}">${out.join('')}</svg>`;
}

// ---------------------------------------------------------------- carte des muscles
const SIL = {
  head: '<circle cx="C" cy="12" r="8"/>',
  torso: '<path d="MX30 28 Q C 22 X70 28 L X66 52 L X62 76 L X64 90 L X36 90 L X38 76 L X34 52 Z"/>',
};
function silhouette(cx) {
  const X = (v) => cx - 50 + v;
  return `<g class="sil"><circle cx="${cx}" cy="12" r="8"/><path d="M${X(30)} 28 Q${cx} 22 ${X(70)} 28 L${X(66)} 52 L${X(62)} 76 L${X(64)} 90 L${X(36)} 90 L${X(38)} 76 L${X(34)} 52 Z"/>
    <path d="M${X(28)} 28 L${X(20)} 31 L${X(12)} 62 L${X(14)} 82 L${X(21)} 82 L${X(26)} 62 L${X(32)} 36 Z"/><path d="M${X(72)} 28 L${X(80)} 31 L${X(88)} 62 L${X(86)} 82 L${X(79)} 82 L${X(74)} 62 L${X(68)} 36 Z"/>
    <path d="M${X(36)} 90 L${X(49)} 90 L${X(47)} 128 L${X(39)} 128 L${X(35)} 106 Z"/><path d="M${X(64)} 90 L${X(51)} 90 L${X(53)} 128 L${X(61)} 128 L${X(65)} 106 Z"/></g>`;
}
const e = (cx, cy, rx, ry, rot = 0) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`;
function zonesFront(cx) {
  const X = (v) => cx - 50 + v;
  return {
    pecs: e(X(42), 39, 9, 6) + e(X(58), 39, 9, 6), delts: e(X(29), 31, 6, 6.5) + e(X(71), 31, 6.5, 6.5), biceps: e(X(21), 48, 4, 9, 8) + e(X(79), 48, 4, 9, -8),
    abs: `<rect x="${X(44)}" y="52" width="12" height="24" rx="5"/>`, quads: e(X(42), 106, 6.5, 15, 3) + e(X(58), 106, 6.5, 15, -3), adduct: e(X(47.5), 104, 2.6, 11) + e(X(52.5), 104, 2.6, 11),
  };
}
function zonesBack(cx) {
  const X = (v) => cx - 50 + v;
  return {
    traps: `<path d="M${X(50)} 24 L${X(38)} 30 L${X(42)} 44 L${X(50)} 52 L${X(58)} 44 L${X(62)} 30 Z"/>`, rdelts: e(X(29), 31, 6, 6.5) + e(X(71), 31, 6.5, 6.5),
    lats: e(X(41), 54, 7, 13, -14) + e(X(59), 54, 7, 13, 14), triceps: e(X(21), 48, 4, 9, 8) + e(X(79), 48, 4, 9, -8), lowback: e(X(50), 70, 9, 6),
    glutes: e(X(43), 88, 8, 7) + e(X(57), 88, 8, 7), abduct: e(X(34), 86, 3.4, 5) + e(X(66), 86, 3.4, 5), hams: e(X(42), 108, 6.5, 13, 3) + e(X(58), 108, 6.5, 13, -3), calves: e(X(42), 121, 4, 6) + e(X(58), 121, 4, 6),
  };
}
export function bodyMap(main = [], sec = [], { small = false } = {}) {
  const F = zonesFront(50), B = zonesBack(150), all = { ...F, ...B };
  const cls = (k) => (main.includes(k) ? 'zm' : sec.includes(k) ? 'zs' : 'z0');
  const parts = (side) => Object.entries(side).map(([k, v]) => `<g class="${cls(k)}">${v}</g>`).join('');
  return `<svg class="bmap${small ? ' sm' : ''}" viewBox="0 0 200 132" role="img" aria-label="Carte des muscles : face et dos">${silhouette(50)}${silhouette(150)}${parts(F)}${parts(B)}</svg>`;
  void all;
}

// zones par séance, pour les cartes de l'écran Séance
export const SESSION_ZONES = {
  push: { main: ['pecs', 'delts', 'triceps'], sec: [] },
  pull: { main: ['lats', 'traps', 'rdelts', 'biceps'], sec: [] },
  legs: { main: ['quads', 'hams', 'glutes', 'calves', 'adduct', 'abduct'], sec: [] },
  half: { main: ['pecs', 'delts', 'lats', 'biceps', 'triceps'], sec: [] },
};
const ZONE_NAMES = { pecs: 'pectoraux', delts: 'épaules', rdelts: 'arrière d\'épaules', biceps: 'biceps', triceps: 'triceps', abs: 'abdos', quads: 'quadriceps', adduct: 'adducteurs', abduct: 'abducteurs', traps: 'trapèzes', lats: 'dorsaux', lowback: 'bas du dos', glutes: 'fessiers', hams: 'ischio-jambiers', calves: 'mollets' };
export const zoneName = (z) => ZONE_NAMES[z] || z;

// ---------------------------------------------------------------- fiche complète
export function guideHtml(name, rec) {
  const d = EX[name]; if (!d) return `<h3>${esc(name)}</h3><p class="muted small" style="margin-top:8px">Pas de fiche pour cet exercice.</p>`;
  return `<div class="gd"><div class="gd-fig">${figure(name, { big: true, id: 'gfig' })}<button class="gd-pause" data-act="figpause" aria-label="Pause ou lecture de l'animation"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg></button></div>
    <h3 class="gd-t">${esc(name)}</h3>
    <div class="chips">${d.main.map((z) => `<span class="chip on">${zoneName(z)}</span>`).join('')}${d.sec.map((z) => `<span class="chip">${zoneName(z)}</span>`).join('')}</div>
    <div class="gd-map">${bodyMap(d.main, d.sec)}</div>
    <h4 class="gd-h">Comment faire</h4><ol class="gd-steps">${d.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>
    <h4 class="gd-h">Erreurs à éviter</h4><ul class="gd-err">${d.erreurs.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>
    <div class="gd-tip"><b>Conseil.</b> ${esc(d.astuce)}</div>
    ${rec ? `<div class="gd-rec">Ton record estimé : <b>${rec}</b></div>` : ''}
    <button class="btn primary block" style="margin-top:16px" data-act="closeSheet">Fermer</button></div>`;
}
