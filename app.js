import { QUESTIONS, evaluate, answerAt, newPerson } from './model.js';

let state = newPerson();
const screen = document.querySelector('#screen');
const resetDialog = document.querySelector('#reset-dialog');
let pendingReset = null;
const categories = {
  red: { color: 'RÖD', title: 'Omedelbar', body: 'Minst ett av de tre kontrollvillkoren är inte uppfyllt.' },
  yellow: { color: 'GUL', title: 'Brådskande', body: 'Andning, blödningskontroll och medveten rörelse har fått Ja. Skadorna är mer än lindriga.' },
  green: { color: 'GRÖN', title: 'Icke brådskande', body: 'Alla kontrollvillkor har fått Ja och personen bedöms vara oskadd eller ha enbart mindre skador.' },
  black: { color: 'SVART · MODELLENS KATEGORI', title: 'Livlös', body: 'Du har angett att personen saknar egen andning efter de inledande åtgärderna.' },
  blue: { color: 'BLÅVIT · ENLIGT MEDICINSKT BESLUT', title: 'Avvakta', body: 'Du har bekräftat att medicinskt ansvarigs beslut finns för att tillämpa Avvakta på den här personen.' }
};

function setProgress(index) {
  const progress = document.querySelector('#progress');
  progress.innerHTML = Array.from({ length: 6 }, (_, i) => `<span class="${i < index ? 'done' : i === index ? 'active' : ''}"></span>`).join('');
  progress.setAttribute('aria-valuenow', index);
  progress.setAttribute('aria-valuetext', index === 6 ? 'Bedömning genomförd' : `Steg ${index + 1} av högst 6`);
}
function render(focus = true) {
  document.querySelector('#person').textContent = `Person ${state.number}`;
  document.querySelector('#next-early').hidden = false;
  if (state.phase === 'actions') renderActions();
  else {
    const route = evaluate(state.answers);
    if (state.viewing) renderQuestion(state.viewing);
    else if (route.type === 'question') renderQuestion(route.id);
    else renderResult(route);
  }
  if (focus) {
    screen.querySelector('h2')?.focus({ preventScroll: true });
    document.querySelector('#assessment').scrollIntoView({ block: 'start', behavior: 'instant' });
  }
}
function renderActions() {
  setProgress(0);
  screen.innerHTML = `<p class="step-label">1 · Livräddande åtgärder</p>
    <h2 tabindex="-1">Blödning och luftväg först.</h2>
    <p class="intro">Bedöm och utför åtgärder vid behov, inom din kompetens. Bekräfta sedan båda punkterna.</p>
    <label class="action-check"><input id="action-bleeding" type="checkbox" ${state.actions.bleeding ? 'checked' : ''}><span><strong>Stoppa livshotande yttre blödning</strong><small>Bedömt och åtgärdat vid behov</small></span></label>
    <label class="action-check"><input id="action-airway" type="checkbox" ${state.actions.airway ? 'checked' : ''}><span><strong>Öppna luftväg</strong><small>Bedömt och åtgärdat vid behov</small></span></label>
    <p class="child-note"><strong>Barn som inte andas:</strong> överväg 5 inblåsningar.</p>
    <button class="primary full" id="continue" ${state.actions.bleeding && state.actions.airway ? '' : 'disabled'}>Gå till bedömningen →</button>`;
  for (const key of ['bleeding', 'airway']) {
    document.querySelector(`#action-${key}`).addEventListener('change', e => {
      state.actions[key] = e.target.checked;
      document.querySelector('#continue').disabled = !(state.actions.bleeding && state.actions.airway);
    });
  }
  document.querySelector('#continue').addEventListener('click', () => { state.phase = 'questions'; render(); });
}
function renderQuestion(id) {
  const index = QUESTIONS.findIndex(q => q.id === id);
  const q = QUESTIONS[index];
  setProgress(index + 1);
  screen.innerHTML = `<p class="step-label">${index + 2} · Bedömning</p><h2 tabindex="-1">${q.title}</h2>
    <p class="question-help">${q.help}</p>
    <div class="answers"><button class="answer" data-answer="yes">Ja</button><button class="answer" data-answer="no">Nej</button></div>
    <details class="help"><summary>Stöd för bedömningen</summary><p>${q.detail}</p></details>
    <button class="text-button back" id="back">← Föregående steg</button>`;
  screen.querySelectorAll('[data-answer]').forEach(button => button.addEventListener('click', () => {
    state.answers = answerAt(state.answers, id, button.dataset.answer === 'yes');
    state.viewing = null;
    state.blue = false;
    state.blueConfirmed = false;
    render();
  }));
  document.querySelector('#back').addEventListener('click', () => {
    if (index === 0) state.phase = 'actions';
    else state.viewing = QUESTIONS[index - 1].id;
    render();
  });
}
function renderResult(route) {
  setProgress(6);
  const category = state.blue && route.category === 'red' ? 'blue' : route.category;
  const item = categories[category];
  const reason = route.category === 'red' ? `<p class="result-reason"><strong>Utlösande svar:</strong> ${QUESTIONS.find(q => q.id === route.reason).title} <strong>Nej.</strong></p>` : '';
  const blackNote = `<div class="notice"><strong>Medicinskt ansvarigs beslut krävs för användningen av kategorin Livlös.</strong><p>Livlös betyder inte att dödsfall är fastställt. Appen ger inget beslut om att avstå från HLR.</p><p>Enligt utbildningsmaterialet kan HLR vara aktuell när resurser finns och skadorna är förenliga med liv. Följ medicinsk ledning och din utbildning.</p></div>`;
  screen.innerHTML = `<p class="step-label">${category === 'black' ? 'Ingen egen andning' : 'Utifrån dina svar'}</p>
    <div class="result-color ${category}"><span class="color-name">${item.color}</span><h2 tabindex="-1">${item.title}</h2></div>
    <p class="result-reason">${item.body}</p>${reason}${category === 'black' ? blackNote : ''}
    ${category === 'blue' ? '<div class="notice">Ompröva när tillstånd eller resurser förändras. Avvakta kan ändras till Omedelbar efter medicinsk ombedömning.</div>' : ''}
    <p class="result-follow">Förmedla bedömningen enligt lokal rutin. Gör en ny bedömning vid förändrat tillstånd. Appen ersätter inte märkning, dokumentation eller överlämning.</p>
    <button id="next" class="primary full">Nästa person · ${state.number + 1} →</button>
    <button id="reassess" class="secondary full">Bedöm person ${state.number} på nytt</button>
    <details class="help"><summary>Visa svar / ändra bedömningen</summary><ul class="review">${QUESTIONS.filter(q => typeof state.answers[q.id] === 'boolean').map(q => `<li><button class="text-button" data-edit="${q.id}">${q.title}</button><strong>${state.answers[q.id] ? 'Ja' : 'Nej'}</strong></li>`).join('')}</ul><p>Om ett svar ändras behöver efterföljande frågor bedömas på nytt.</p></details>
    ${route.category === 'red' ? `<details class="help" id="medical"><summary>Medicinsk ombedömning · Avvakta</summary><p>Blåvit kategori avser mycket allvarliga skador där överlevnad inte bedöms möjlig med tillgängliga resurser. Detta kräver medicinsk bedömning och beslut av medicinskt ansvarig. Appen bedömer inte överlevnad.</p><div class="blue-controls">${category === 'blue' ? '<button class="secondary full" id="return-red">Återgå till Omedelbar · röd</button>' : '<label class="blue-check"><input type="checkbox" id="ma-confirm">Medicinskt ansvarigs beslut finns för Avvakta för den här personen.</label><button class="secondary full" id="set-blue" disabled>Visa Avvakta enligt beslutet</button>'}</div></details>` : ''}`;
  document.querySelector('#next-early').hidden = true;
  document.querySelector('#next').addEventListener('click', () => { state = newPerson(state.number + 1); render(); });
  document.querySelector('#reassess').addEventListener('click', () => { state = newPerson(state.number); render(); });
  screen.querySelectorAll('[data-edit]').forEach(button => button.addEventListener('click', () => { state.viewing = button.dataset.edit; state.blue = false; state.blueConfirmed = false; render(); }));
  document.querySelector('#ma-confirm')?.addEventListener('change', e => { state.blueConfirmed = e.target.checked; document.querySelector('#set-blue').disabled = !state.blueConfirmed; });
  document.querySelector('#set-blue')?.addEventListener('click', () => { if (state.blueConfirmed) { state.blue = true; render(); } });
  document.querySelector('#return-red')?.addEventListener('click', () => { state.blue = false; state.blueConfirmed = false; render(); });
}
function requestReset(next) {
  if (!Object.keys(state.answers).length && !Object.values(state.actions).some(Boolean)) {
    state = newPerson(state.number + (next ? 1 : 0)); render(); return;
  }
  pendingReset = next;
  resetDialog.returnValue = '';
  document.querySelector('#reset-copy').textContent = next ? `Svaren för person ${state.number} raderas. En tom bedömning öppnas för person ${state.number + 1}.` : `Svaren för person ${state.number} raderas så att du kan börja om.`;
  resetDialog.showModal();
}
document.querySelector('#reset-person').addEventListener('click', () => requestReset(false));
document.querySelector('#next-early').addEventListener('click', () => requestReset(true));
resetDialog.addEventListener('close', () => { if (resetDialog.returnValue === 'confirm' && pendingReset !== null) { state = newPerson(state.number + (pendingReset ? 1 : 0)); render(); } pendingReset = null; });
render(false);

const offline = document.querySelector('#offline-status');
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').then(reg => {
    if (reg.waiting) offline.textContent = 'Ny version klar · stäng och öppna appen';
    else if (reg.active) offline.textContent = 'Redo för offline';
    const watch = worker => worker?.addEventListener('statechange', () => {
      if (worker.state === 'installed') offline.textContent = navigator.serviceWorker.controller ? 'Ny version klar · stäng och öppna appen' : 'Redo för offline';
      if (worker.state === 'redundant' && !reg.active) offline.textContent = 'Offline ej klart · försök med internet igen';
    });
    watch(reg.installing);
    reg.addEventListener('updatefound', () => watch(reg.installing));
    navigator.serviceWorker.ready.then(() => { if (!reg.waiting) offline.textContent = 'Redo för offline'; });
  }).catch(() => { offline.textContent = 'Offline kunde inte aktiveras'; });
} else offline.textContent = 'Den här webbläsaren saknar offlinestöd';
