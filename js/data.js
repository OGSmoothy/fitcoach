// Données du programme, reprises du tableur de coaching (onglet Training Plan et compléments du Nutrition Plan).

// ---- Séances (jours : lundi Push, mardi Pull, jeudi Legs, vendredi Half haut)
// Reps par série ('10-12') et RIR visé par série ('3/2/2').
const ex = (n, reps, rir, extra = {}) => ({ n, reps: Array.isArray(reps) ? reps : [reps, reps, reps], rir: rir.split('/').map(Number), ...extra });
export const SESSIONS = {
  push: { nom: 'Push', cible: 'Pectoraux, épaules, triceps', jourIdx: 0, ex: [
    ex('Développé couché haltère', '10-12', '3/2/2', { epaule: true }),
    ex('Développé machine', '10-12', '3/2/2', { epaule: true }),
    ex('Élévation Y avec haltère', '10-12', '3/2/2', { epaule: true }),
    ex('Extension poulie barre Z', '10-12', '3/2/2'),
    ex('Skull-crusher avec haltère', '10-12', '3/2/2'),
  ] },
  pull: { nom: 'Pull', cible: 'Dos, biceps', jourIdx: 1, ex: [
    ex('Tirage vertical prise pronation', '10-12', '2/1/0'),
    ex('Tirage horizontal prise serrée', '10-12', '2/2/1'),
    ex('Rowing haltère sur banc incliné', '10-12', '3/2/2'),
    ex('Curl biceps haltère', '10-12', '2/1/0'),
    ex('Curl poulie barre Z', '10-12', '2/2/1'),
  ] },
  legs: { nom: 'Legs', cible: 'Quadriceps, ischios, mollets, adducteurs', jourIdx: 3, ex: [
    ex('Leg extension', '12-15', '3/2/2'),
    ex('Leg press', '10-12', '3/2/2'),
    ex('Leg curl allongé', ['10-12', '10-12', '12-15'], '3/2/2'),
    ex('RDL haltère', '6-9', '3/2/2'),
    ex('Extension mollet Smith', '12-15', '3/2/2'),
    ex('Adducteurs', '12-15', '3/2/2'),
    ex('Abducteurs', '12-15', '3/2/2'),
  ] },
  half: { nom: 'Half haut', cible: 'Haut du corps, demi-séance', jourIdx: 4, ex: [
    ex('Développé incliné à la Smith machine', '10-12', '3/2/2', { epaule: true }),
    ex('Butterfly', ['10-12', '10-12', '12-15'], '3/2/2', { epaule: true }),
    ex('Tirage unilatéral à la poulie', ['10-12', '10-12', '12-15'], '3/2/2', { note: 'Poulie en position haute' }),
    ex('Élévation unilatérale à la poulie', '12-15', '3/2/2', { epaule: true, note: 'Avec cuff' }),
    ex('Curl haltère unilatéral sur banc incliné', '10-12', '3/2/2'),
    ex('Extension poulie unilatérale derrière la tête', '12-15', '3/2/2'),
  ] },
};
export const LIFT_DAYS = { 0: 'push', 1: 'pull', 3: 'legs', 4: 'half' }; // 0 = lundi
export const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
export const CARDIO_TYPES = ['Vélo', 'Marche inclinée', 'Elliptique', 'Rameur', 'Natation', 'Autre'];

// ---- Compléments (onglet Nutrition Plan)
export const SUPPS = [
  { id: 'carnitine', nom: 'Carnitine', marque: 'Nutrend', dose: '30 ml', quand: 'À jeun le matin, 30 min avant l\'entraînement les jours de séance' },
  { id: 'vitc', nom: 'Vitamine C', marque: 'Swanson', dose: '1 g (1 gélule)', quand: 'Le matin, ou après la séance si tu t\'entraînes le matin' },
  { id: 'b12', nom: 'B12 bio', marque: 'Natésis', dose: '1 gélule', quand: 'Dans la journée' },
  { id: 'omega', nom: 'Oméga 3', marque: 'Now Foods', dose: '2 gélules', quand: '1 le matin, 1 le soir' },
  { id: 'creatine', nom: 'Créatine', marque: 'LABZ Nutrition', dose: '5 g', quand: '1 le matin, 3 après la séance, 1 le soir (selon le tableur)' },
  { id: 'magnesium', nom: 'Magnésium', marque: 'LABZ Nutrition', dose: '2 gélules par jour', quand: '1 le matin, 1 le soir' },
  { id: 'glycine', nom: 'Glycine', marque: 'Swanson', dose: '6 g', quand: 'Le soir' },
  { id: 'collagene', nom: 'Collagène PRO', marque: 'Peak', dose: '27 g (2 scoops)', quand: 'Avant le coucher' },
  { id: 'dream', nom: 'Dream Sleep', marque: 'Trained by JP', dose: '4 gélules', quand: 'Avant le coucher' },
];
