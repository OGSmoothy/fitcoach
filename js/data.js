// Données du programme, reprises du tableur de coaching (onglets Training Plan, Meal Planner, Food Database, Nutrition Plan, Check In).

// ---- Base d'aliments : type | nom | unité (g = pour 100 g, u = par pièce) | kcal | protéines | glucides | lipides
// Types : P protéines, G féculents et sucrés, F fruits et légumes, L lipides et laitages
const FOOD_CSV = `
P|Heck Simply Saucisses De Poulet (1 = 30g)|g|130|21.6|1.6|3.6
P|Filet de poulet|g|124|26|0|1.4
P|Cuisse de poulet (avec peau)|g|229|22.7|0|15.3
P|Cuisse de poulet (sans la peau)|g|182|26.5|0|8.4
P|Foie de volaille|g|162|25.8|0.5|6.3
P|Steak de poitrine de dinde|g|166|34|0|1.8
P|Poitrine de dinde hachée (2 %)|g|142|32|0|1.5
P|Haché de cuisse de dinde|g|189|31|0|7
P|Boeuf 5%|g|125|20|0|5
P|Boeuf 10%|g|170|20|0|10
P|Faux-Filet de Boeuf|g|272|16.6|0|22.8
P|Longe de porc|g|225|20|0|16
P|Steak de gigot d'agneau|g|187|19|0|12.3
P|Agneau haché|g|246|16.8|0|20
P|Foie d'agneau|g|157|26|0|5.9
P|Thon boîte (dans eau de source)|g|113|27|0|0
P|Steak de Thon - Aldi Congelé|g|100|25|0|0
P|Cabillaud|g|90|22|1|0
P|Églefin|g|107|25|1|0
P|Loup de Mer|g|178|21.5|0|10
P|Gambas|g|101|20.5|0|2
P|Maquereau Fumé|g|313|21|1|25
P|Saumon d'Alaska|g|152|24.7|0|5.7
P|Saumon surgelé Aldi|g|152|24.7|0|5.7
P|Oeuf - Large|u|80|8|0|5.5
P|Blanc d'oeuf liquide|g|43|11|0|0
P|Médaillon de bacon|g|128|21.8|0|4.4
P|Tranche de Bacon|g|227|19.5|0|16.5
P|Whey Végétales|g|355.5|82.04|6.5|2.87
P|Tranche de bacon de dinde fumée|g|99|22|0|1.2
P|Tofu|g|118|13|1|7
P|Pois chiches|g|122|7.7|16.5|1.5
P|Lentilles rouges|g|102|9|7.5|1
P|Lentilles vertes cuisinées|g|75|5|13|0.3
P|Lentilles égouttées|g|109|6|11|0.5
P|Seitan|g|130|25|5|0.5
P|Tempeh|g|208|21.5|2|11
P|Sardine à l'huile d'olive|g|204|24|0|12
P|Graines de chia|g|464|20.5|1|34.5
P|Bulk Powder ISO Whey|g|353|81|5|1
P|Per4m Nutrition Whey|g|340|70|9.9|2.4
P|The Protein Works Pea protein|g|428|80|5|5.4
P|Yaourt 0%|g|54|10.3|3|0
P|Carré frais|g|78|17.5|1.5|0.2
P|Skyr|g|57|10|3.9|0.2
P|Dinde|g|106|23.8|0|1.12
P|Oeuf entier BIO 1|g|155|12.6|1.1|10.6
P|Whey Isolate LABZ Nutrition|g|368.4|81.9|5.5|1.9
G|Patate douce|g|86|0|20|0
G|Pomme de terre|g|73|0|20|0
G|Farine de patate douce YAM Nutrition|g|363|6.4|84|0.5
G|Panais|g|75|0|18|0
G|Courge butternut|g|45|0|12|0
G|Riz Thaï|g|357|7.5|78|0.6
G|Riz Basmati|g|351|7.8|77.7|0.8
G|Uncle Bens Riz basmati micro onde|g|141|3|28|1.6
G|Pâtes|g|373|11.7|74.9|2
G|Pâtes sans gluten|g|344|5.6|77|1
G|Avoine sans gluten|g|374|11|60|8
G|Flocons de riz|g|368|7.4|78.8|1.2
G|Crème de riz|g|340|6.7|76.9|0.6
G|Quinoa|g|376|11.5|60.5|7.5
G|Bagel Fin - Warburtons|u|130|5|25|0.7
G|Bagel - Warbutons|u|207|8.5|39.2|1.4
G|Pain Blanc (tranche)|u|98|3.7|18.7|0.8
G|Genius Bread Sans Gluten (tranche)|u|91|0.6|18|1.9
G|Galette Epinards - Pignon 90gr|g|234|6.7|29|8.9
G|Galette Quinoa - Potimarron|g|215|5|33|6.3
G|Flocon d'Epeautre|g|364|16|66|2
G|Gnocchi Garofalo|g|152|4.2|32|0.5
G|Wrap Tortilla Medium|u|182|4.6|31|4
G|Wraps riches en protéines SG|u|126|7|15.1|3.3
G|Pain Pita|u|155|5.1|29.8|1.4
G|Lait d'avoine|g|45|0.7|7|1.4
G|Confiture|g|241|0|59|0
G|Confiture sucre reduit|g|176|0|42|0
G|Miel|g|329|0|81.5|0
G|Coco Pops|g|382|6.3|84|1.9
G|Cruncy Nut Granola - Red Berries|g|474|7.4|59|22
G|Weetabix|g|362|12|69|2
G|Special K - Red Berries|g|376|8.9|79|1.5
G|Snack a jack Galette de riz|u|62|0.9|12.2|1.1
G|Kallo Galette de riz|u|27|0.6|5.6|0.2
G|Squares Bar - Marshmellow|u|119|0.8|21|3.4
G|Jus d'orange|g|40|0.8|9.3|0
G|Pain de seigle|g|259|8.5|43.8|3.3
G|Avoine|g|389|16.89|66.27|6.9
G|Compote de pomme SSA|g|60|0|14|0
G|Purée de pommes / châtaignes|g|98|0.5|23|0.5
G|Miel d'acacia|g|302|0.4|75|0
G|Squares Bar - Caramel & chocolate|u|153|1.6|27|4.3
G|Dextrine Cyclique|g|400|0|100|0
F|Banane|g|89|0|22.8|0
F|Pomme|g|52|0|13.8|0
F|Ananas|g|50|0|13|0
F|Orange|g|47|0|11.7|0
F|Kiwi|g|51|0|10|0
F|Grenade|g|83|0|19|0
F|Raisin Rouge|g|68|0|17|0
F|Raisin Blanc|g|68|0|17|0
F|Cerises|g|63|0|16|0
F|Fraises|g|32|0|7.6|0
F|Myrtilles|g|57|0|14.5|0
F|Framboises|g|66|0|14|0
F|Mangue|g|60|0|15|0
F|Melon Miel|g|36|0|9|0
F|Pamplemousse|g|42|1.4|12.4|0.1
F|Pêche|g|39|0|14|0
F|Poire|g|57|0|15|0
F|Carotte|g|41|0|9.5|0
F|Betterave|g|41|0|8|0
F|Maïs doux|g|77|0|11.8|0
L|Avocat|g|198|1.9|1.9|19.5
L|Huile d'avocat|g|900|0|0|100
L|Huile d'olive extra vierge|g|900|0|0|100
L|Huile de coco|g|900|0|0|100
L|Noix du Brésil|g|692|14.3|3.1|68.2
L|Noix|g|696|14.7|3.3|68.5
L|Amandes|g|629|21.1|6.9|55.8
L|Noix de cajou|g|583|17.7|18.1|48.2
L|Noisettes|g|656|15|7|61
L|Beurre d'amande - Pip'n'Nut|g|577|20.9|5.9|52.3
L|Beurre de cacahuète - Pip'n'Nut|g|605|26.4|11.9|48.2
L|Chocolat Noir 70%|g|566|9.5|34|41
L|Chocolat Noir 85%|g|584|12.5|22|46
L|Chocolat noir 90%|g|656|8.1|19|58
L|Parmesan AOP|g|402|32|0|30
L|Comté AOP|g|410|26|0.5|34
L|Emmental|g|373|27|1|29
L|Mozzarella|g|321|22|2|25
L|Jaune d'oeuf 1 (20gr)|g|345|16|0.5|31
L|5% Fat Yogurt|g|93|9|3|5
L|ALPRO Yaourt Coco|g|55|3.9|2.3|3
L|Mayonnaise light|g|264|0|6|26
L|Mayonnaise|g|721|1.1|1.4|79
L|Lurpak Lighter|g|554|0.3|0.4|57
L|Semi-Skimmed|g|49|3.6|4.8|1.7
L|Lait Entier|g|65|3.4|4.7|3.6
L|Good Hemp Milk|g|26|0.1|2.7|0.9
L|Oatly demi-écrémé|g|46|1|6.6|1.5
`;

export const FOODS = FOOD_CSV.trim().split('\n').map((l) => {
  const [t, name, unit, k, p, c, f] = l.split('|');
  return { t, name, unit, k: +k, p: +p, c: +c, l: +f };
});
export const FOOD_BY_NAME = Object.fromEntries(FOODS.map((f) => [f.name, f]));
export const FOOD_TYPES = { P: 'Protéines', G: 'Féculents et sucrés', F: 'Fruits et légumes', L: 'Lipides et laitages' };

// ---- Plan repas : quantités en portions (1 portion = 100 g, ou 1 pièce pour les aliments comptés à la pièce)
// Chaque ingrédient : [aliment, portions, option]. « libre » = légume non compté dans les macros.
const OEUF = 'Oeuf - Large', BLANC = "Blanc d'oeuf liquide", YAM = 'Farine de patate douce YAM Nutrition';
const HUILE = "Huile d'olive extra vierge", WHEY = 'Whey Isolate LABZ Nutrition', CREME = 'Crème de riz';
export const MEALS = [
  { id: 'r1', nom: 'Petit déjeuner', heure: 'Matin',
    train: [[OEUF, 2], [BLANC, 1.4], [YAM, 0.5], ['Framboises', 0.5], ["Miel d'acacia", 0.1], ['Chocolat Noir 85%', 0.15]],
    rest: [[OEUF, 2], [BLANC, 1.4], [YAM, 0.4], ['Framboises', 0.5], ["Miel d'acacia", 0.1], ['Chocolat Noir 85%', 0.15]] },
  { id: 'r2', nom: 'Déjeuner', heure: 'Midi',
    train: [['Dinde', 1.6], ['Pomme de terre', 2.5], ['Pamplemousse', 1], [HUILE, 0.15], ['Légumes vapeur au choix', 0, 'libre']],
    rest: [['Dinde', 1.6], ['Pomme de terre', 2], ['Pamplemousse', 1], [HUILE, 0.15], ['Légumes vapeur au choix', 0, 'libre']] },
  { id: 'r3', nom: 'Collation', heure: 'Après-midi',
    train: [[WHEY, 0.4], [CREME, 0.5], ['Fraises', 0.5], ['Noix du Brésil', 0.05], ['Beurre de cacahuète - Pip\'n\'Nut', 0.2]],
    rest: [[WHEY, 0.4], [CREME, 0.35], ['Fraises', 0.5], ['Noix du Brésil', 0.05], ['Beurre de cacahuète - Pip\'n\'Nut', 0.2]] },
  { id: 'r4', nom: 'Dîner', heure: 'Soir',
    train: [['Cabillaud', 1.5], ['Patate douce', 2.5], [HUILE, 0.15], ['Parmesan AOP', 0.15], ['Carotte', 0.4, 'libre']],
    rest: [['Cabillaud', 1.5], ['Patate douce', 2], [HUILE, 0.15], ['Parmesan AOP', 0.15], ['Carotte', 0.4, 'libre']] },
  { id: 'r5', nom: 'Collation du soir', heure: 'Avant de dormir',
    train: [[WHEY, 0.4], [CREME, 0.3], ['Pomme', 1]],
    rest: [[WHEY, 0.4], [CREME, 0.2], ['Framboises', 0.5]] },
];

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

// ---- Mensurations hebdomadaires (onglet Progress Tracker)
export const MESURES = [
  ['epaules', 'Épaules'], ['pecs', 'Pectoraux'], ['taille', 'Taille'], ['hanches', 'Hanches'],
  ['cuisses', 'Cuisses'], ['mollets', 'Mollets'], ['mg', '% masse grasse'],
];

// ---- Questions du check-in du dimanche (onglet Check In)
export const CHECKIN_Q = [
  ['victoires', 'Tes 3 plus grosses victoires', 'Qu\'est-ce qui a bien marché cette semaine, et pourquoi ?'],
  ['perf', 'Performance', 'Énergie à l\'entraînement, records, plateaux sur certains exercices.'],
  ['bienetre', 'Bien-être', 'Un événement qui peut jouer sur ton suivi : sommeil, stress, douleur, voyage.'],
  ['ameliorer', 'À améliorer', 'Ce que tu peux ajuster dès la semaine prochaine.'],
  ['entourage', 'Entourage', 'Les gens autour de toi t\'aident-ils à tenir le plan ?'],
  ['resume', 'Résumé et questions', 'Ta conclusion de la semaine.'],
  ['semaine', 'Semaine prochaine', 'Ce qui peut peser sur ton programme : déplacement, repas, agenda.'],
];
