// Decision tree from Socialstyrelsen 2025-12-9944. No survival prediction.
export const QUESTIONS = [
  { id: 'breathing', title: 'Andas personen?', help: 'Bedöm efter de inledande livräddande åtgärderna.', detail: 'Bedöm egen andning efter att luftvägen öppnats. För barn som inte andas: överväg fem inblåsningar enligt din utbildning.' },
  { id: 'normal', title: 'Normal andning?', help: 'Se och lyssna efter tecken på allvarliga andningssvårigheter.', detail: 'Regelbunden andning utan allvarliga andningssvårigheter. Exempel på varningstecken är blåaktig hud, pipande eller väsande andning och att personen måste ta hjälp av extra andningsmuskler. Att kunna tala eller gråta normalt är vägledande. Enbart snabb andning avgör inte svaret.' },
  { id: 'bleeding', title: 'Livshotande blödning under kontroll?', help: 'Bedöm även tecken på inre blödning.', detail: 'Stora yttre blödningar ska vara stoppade. Kontrollera också tecken på livshotande inre blödning och uppenbart penetrerande våld mot bröstkorg, buk eller rygg. Ingen livshotande blödning motsvarar Ja.' },
  { id: 'movement', title: 'Medveten rörelse?', help: 'En avsiktlig rörelse som svar på uppmaning eller stimulans.', detail: 'Rörelsen ska vara viljestyrd och samordnad. Enbart reflexrörelser motsvarar inte en medveten rörelse.' },
  { id: 'minor', title: 'Bara mindre skador?', help: 'Är personen oskadd eller har endast lindriga skador?', detail: 'Svara Nej om skadorna är mer än lindriga. Gul kategori kan omfatta svårt skadade personer, även när de tre föregående svaren är Ja.' }
];

export function evaluate(answers) {
  for (const q of QUESTIONS) {
    if (typeof answers[q.id] !== 'boolean') return { type: 'question', id: q.id };
    if (q.id === 'breathing' && !answers.breathing) return { type: 'result', category: 'black', reason: q.id };
    if (['normal', 'bleeding', 'movement'].includes(q.id) && !answers[q.id]) return { type: 'result', category: 'red', reason: q.id };
    if (q.id === 'minor') return { type: 'result', category: answers.minor ? 'green' : 'yellow', reason: q.id };
  }
}

export function answerAt(answers, id, value) {
  const index = QUESTIONS.findIndex(q => q.id === id);
  if (index < 0 || typeof value !== 'boolean') throw new Error('Invalid answer');
  // Editing an earlier answer invalidates all later observations.
  return Object.fromEntries([...QUESTIONS.slice(0, index).filter(q => typeof answers[q.id] === 'boolean').map(q => [q.id, answers[q.id]]), [id, value]]);
}

export function newPerson(number = 1) {
  return { number, phase: 'actions', actions: { bleeding: false, airway: false }, answers: {}, viewing: null, blueConfirmed: false, blue: false };
}
