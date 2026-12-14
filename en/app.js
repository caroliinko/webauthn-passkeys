'use strict';

const main = document.querySelector('main');
const notice = document.querySelector('#notice');
const glossary = document.querySelector('#glossary-dialog');
const glossaryQuery = document.querySelector('#glossary-query');
const glossaryContent = document.querySelector('#glossary-content');
const glossaryScroll = document.querySelector('#glossary-scroll');
let glossaryOpener;
const resetDialog = document.querySelector('#reset-dialog');
const storageKey = 'passkey-seminar-v1';
const modes = ['Not started', 'Tried live', 'Worked with sample data'];
const outcomes = ['Successful', 'Failed', 'Not attempted'];
const notes = ['My prediction', 'What happens behind the scenes?', 'Why does it work this way?'];
const icons = {
  key: '<circle cx="8" cy="8" r="4"/><path d="m11 11 9 9m-3-3 3-3m-6 0 3-3"/>',
  shield: '<path d="M12 22c5-3 8-7 8-12V5l-8-3-8 3v5c0 5 3 9 8 12Z"/><path d="m8 12 3 3 5-6"/>',
  browser: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M3 8h18M8 21h8m-4-4v4"/>',
  laptop: '<rect x="5" y="4" width="14" height="12" rx="1"/><path d="M5 16l-3 4h20l-3-4M9 10l2 2 4-4"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h2m-2 9h2"/>',
  person: '<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
};
const icon = name => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>';
const fresh = () => ({ exercises: [{}, {}, {}, {}], reflection: '', questions: '' });
let state = fresh();
let storageAvailable = true;
try {
  const saved = localStorage.getItem(storageKey);
  if (saved) state = JSON.parse(saved);
} catch {
  storageAvailable = false;
}

function announce(message) {
  notice.textContent = message;
  clearTimeout(announce.timeout);
  announce.timeout = setTimeout(() => { notice.textContent = ''; }, 4500);
}

function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    storageAvailable = false;
    announce('Your browser blocks local storage. Export your answers before closing.');
  }
}

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const termText = text => escape(text).replace(/\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/g, (_, key, label) =>
  '<button class="term" data-term="' + key + '">' + (label || key) + '</button>');
const external = ([url, label], button = false) => '<a class="' + (button ? 'button' : 'external') + '" href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + ' <span aria-hidden="true">↗</span><span class="sr-only"> (new tab)</span></a>';
const details = (title, body) => '<details><summary>' + title + '</summary><div class="detail-body">' + body + '</div></details>';
const hasExerciseEntries = index => resultEntries(index).length > 0;
const currentCount = () => lessons.filter((_, index) => hasExerciseEntries(index)).length;
const exerciseStatus = index => hasExerciseEntries(index) ? 'Has entries' : 'Not started';

function progress() {
  const count = currentCount();
  return `<div class="progress"><div><strong>Your progress</strong><span>${count} of 4 exercises have entries</span></div><progress value="${count}" max="4" aria-label="Exercises with entries"></progress></div>`;
}

function cards() {
  return `<div class="cards">${lessons.map((lesson, i) => `
    <a class="lesson-card" href="#uebung-${i + 1}">
      <span class="card-number">0${i + 1}</span>
      <h3>${lesson.title}</h3><p>${lesson.teaser}</p>
      <div class="card-bottom"><span>${exerciseStatus(i)}</span><span aria-hidden="true">↗</span></div>
    </a>`).join('')}</div>`;
}

function keyDiagram() {
  return `<aside class="key-diagram" aria-labelledby="key-pair-title">
      <h2 class="diagram-label" id="key-pair-title">Two keys, two roles</h2>
      <div class="key-block private"><span class="key-icon">${icon('key')}</span><div>
        <strong>Private key</strong>
        <span>Creates a signature during sign-in. The authenticator or passkey system uses it securely. The private key is never sent to the service.</span>
      </div></div>
      <div class="key-block public"><span class="key-icon">${icon('shield')}</span><div>
        <strong>Public key</strong>
        <span>The service verifies the signature with this key and associates it and the credential ID with the account during registration. The public key alone cannot produce a valid sign-in proof.</span>
      </div></div>
      <p>One mathematically linked key pair per credential.</p>
      <div class="key-diagram-note">A PIN or biometrics authorize use of the passkey locally.</div>
    </aside>`;
}

function home() {
  return `<section class="hero">
    <div class="hero-copy"><p class="eyebrow"><span></span> Technologies of Digital Ecosystems</p>
      <h1>WebAuthn <br>&amp; <span class="swash">Passkeys</span></h1>
      <p class="subtitle">Passwordless authentication<br class="desktop-break"> in digital ecosystems</p>
      <p class="intro">Try passkeys, explore how sign-in works and design ways to regain access in digital ecosystems.</p>
      <div class="hero-meta">4 exercises</div>
      <div class="actions"><a class="button primary" href="#uebung-1">Start the exercises <span aria-hidden="true">→</span></a><a class="button" href="#wissen">Quick refresher</a></div>
    </div>
    <img class="hero-poster" src="../media/poster-passkeys-clear.webp" width="749" height="690" alt="Smartphone with a biometrics symbol and USB security key">
  </section>
  <section class="overview"><div class="overview-head"><div><h2>Your four exercises</h2></div>${progress()}</div>${cards()}</section>`;
}

function heading(label, title, lead = '') {
  return `<header class="page-heading"><p class="eyebrow"><span></span> ${label}</p><h1>${title}</h1>${lead ? '<p class="page-lead">' + lead + '</p>' : ''}</header>`;
}

function glossaryList() {
  return Object.entries(terms).map(([term, definition]) =>
    `<div class="glossary-entry" tabindex="-1"><dt>${escape(term)}</dt><dd>${escape(definition)}</dd></div>`).join('');
}

function webAuthnRoles() {
  return `<section class="knowledge-section" aria-labelledby="webauthn-roles-title">
      <h2 id="webauthn-roles-title">Who takes part in WebAuthn</h2>
      <figure class="role-diagram" aria-labelledby="webauthn-roles-title">
        <div class="role-diagram-grid">
          <div class="role-card role-authenticator">
            <span class="role-icon">${icon('key')}</span>
            <h3>Authenticator</h3>
            <p>Holds the private key.</p>
          </div>
          <div class="role-connection role-connection-auth"><span aria-hidden="true">↔</span><small>Request and response</small></div>
          <div class="role-card role-browser">
            <span class="role-icon">${icon('browser')}</span>
            <h3>Browser</h3>
            <p>Connects the website and the authenticator.</p>
          </div>
          <div class="role-connection role-connection-service"><span aria-hidden="true">↔</span><small>Challenge and response</small></div>
          <div class="role-card role-service">
            <span class="role-icon">${icon('server')}</span>
            <h3>Service</h3>
            <p>The service, also called the relying party, associates the credential with an account.</p>
          </div>
          <div class="role-connection role-connection-person"><span aria-hidden="true">↕</span><small>Operates the browser</small></div>
          <div class="role-connection role-connection-local"><span aria-hidden="true">↔</span><small>Local approval on the authenticator</small></div>
          <div class="role-card role-person">
            <span class="role-icon">${icon('person')}</span>
            <h3>You</h3>
            <p>You decide when to set up or use a passkey.</p>
          </div>
        </div>
        <section class="authenticator-comparison" aria-labelledby="authenticator-comparison-title">
          <h3 id="authenticator-comparison-title">Built-in or external authenticator?</h3>
          <div class="authenticator-comparison-grid">
            <div class="authenticator-example">
              <div class="authenticator-example-icons">${icon('laptop')}</div>
              <h4>Built-in · same device</h4>
              <p>You sign in on your laptop and approve the request using its PIN or fingerprint reader.</p>
            </div>
            <div class="authenticator-example">
              <div class="authenticator-example-icons">${icon('browser')}<span aria-hidden="true">↔</span>${icon('key')}${icon('phone')}</div>
              <h4>External · separate device</h4>
              <p>You sign in on your laptop with a USB security key or approve sign-in on a separate smartphone.</p>
            </div>
          </div>
        </section>
        <p class="role-standards">WebAuthn is part of FIDO2. CTAP complements WebAuthn by defining communication with an external authenticator, such as a USB security key.</p>
        <figcaption>Adapted from ${external(logtoSource)}.</figcaption>
      </figure>
    </section>`;
}

function knowledge() {
  return `<div class="knowledge-page">
    <section class="knowledge-hero">
      <header class="knowledge-intro">
        <p class="eyebrow"><span></span> Quick refresher · 60–90 seconds</p>
        <h1>How <span class="swash">passkeys</span><br> work</h1>
        <p>A passkey is a digital credential for signing in without a password.</p>
        <p>WebAuthn is the standardized browser interface that lets websites set up passkeys and use them for sign-in.</p>
      </header>
      ${keyDiagram()}
    </section>

    ${webAuthnRoles()}

    <section class="knowledge-section" aria-labelledby="webauthn-flow-title">
      <h2 id="webauthn-flow-title">From setup to sign-in</h2>
      <h3 class="knowledge-phase-title">1. Set up a passkey</h3>
      <figure class="knowledge-figma-diagram">
        <a href="../diagrams/registration-en.svg" target="_blank" rel="noopener" aria-label="Enlarge diagram: 1. Set up a passkey">
          <img src="../diagrams/registration-en.svg" width="1712" height="630" alt="Registration sequence diagram showing the authenticator, browser, and service" loading="lazy">
        </a>
        <figcaption>From the seminar slides. Diagram adapted from ${external(logtoSource)} and ${external(sources[0])}.</figcaption>
      </figure>
      <details class="knowledge-flow-description"><summary>Read the steps as text</summary>
      <ol class="knowledge-flow">
        <li><span class="knowledge-node-label">Website / service</span>
          <h4>Start registration</h4><p>The service sends a random challenge and the account details.</p><span class="knowledge-flow-arrow" aria-hidden="true"></span></li>
        <li><span class="knowledge-node-label">Browser · WebAuthn</span>
          <h4>Request a passkey</h4><p>The website starts setup through WebAuthn.</p><span class="knowledge-flow-arrow" aria-hidden="true"></span></li>
        <li><span class="knowledge-node-label">Device / authenticator</span>
          <h4>Create a key pair</h4><p>After your approval, the authenticator creates the private and public keys.</p></li>
      </ol>
      <p class="knowledge-return"><span aria-hidden="true">↩</span> <strong>Back to the service</strong> The browser returns the registration response. The service checks it and stores the public key alongside the credential ID.</p>
      </details>

      <h3 class="knowledge-phase-title">2. Sign in with the passkey</h3>
      <figure class="knowledge-figma-diagram">
        <a href="../diagrams/authentication-en.svg" target="_blank" rel="noopener" aria-label="Enlarge diagram: 2. Sign in with the passkey">
          <img src="../diagrams/authentication-en.svg" width="1712" height="630" alt="Sign-in sequence diagram showing the challenge, signature, and confirmation" loading="lazy">
        </a>
        <figcaption>From the seminar slides. Diagram adapted from ${external(logtoSource)} and ${external(sources[0])}.</figcaption>
      </figure>
      <details class="knowledge-flow-description"><summary>Read the steps as text</summary>
      <ol class="knowledge-flow">
        <li><span class="knowledge-node-label">Website / service</span>
          <h4>Send a new challenge</h4><p>The service supplies a fresh random value for this sign-in attempt.</p><span class="knowledge-flow-arrow" aria-hidden="true"></span></li>
        <li><span class="knowledge-node-label">Browser · WebAuthn</span>
          <h4>Request sign-in</h4><p>You approve sign-in on your device, for example with a PIN or fingerprint.</p><span class="knowledge-flow-arrow" aria-hidden="true"></span></li>
        <li><span class="knowledge-node-label">Device / authenticator</span>
          <h4>Sign the proof</h4><p>The authenticator uses the private key to sign a proof tied to the challenge.</p></li>
      </ol>
      <p class="knowledge-return"><span aria-hidden="true">↩</span> <strong>Back to the service</strong> The browser returns the signed response. The service checks the challenge and uses the stored public key to verify the signature, among other checks.</p>
      </details>
    </section>

    <section class="knowledge-section knowledge-binding">
      <div>
        <h2>A passkey is bound to a service</h2>
        <p>The RP ID determines the domain scope of a credential. The browser checks that the calling site may use that RP ID.</p>
        </div>
      <figure class="knowledge-domain">
        <figcaption>Example of domain binding</figcaption>
        <div class="knowledge-origin"><span>Calling website</span><code>https://www.webauthn.me</code></div>
        <span class="knowledge-domain-arrow" aria-hidden="true">↓</span>
        <ul class="knowledge-domain-options">
          <li><code>webauthn.me</code><span>✓ Allowed</span></li>
          <li><code>example.org</code><span>✕ Rejected</span></li>
        </ul>
        <p class="knowledge-domain-note">This example assumes no special authorization between the domains.</p>
      </figure>
    </section>

    <section class="knowledge-section" aria-labelledby="knowledge-recovery-title">
      <h2 id="knowledge-recovery-title">What happens if you lose a device?</h2>
      <dl class="knowledge-recovery">
        <div><dt>Synced passkey</dt><dd>If the passkey is available on another authorized device, you can use it to sign in and approve the request on that device.</dd></div>
        <div><dt>Device-bound passkey</dt><dd>The passkey stays tied to its authenticator. If that authenticator is lost, you need another registered passkey, a backup sign-in method you set up earlier, or account recovery from the service.</dd></div>
      </dl>
      <p class="knowledge-recovery-note">Your options depend on the service, your passkey provider, and the devices you can access.</p>
    </section>

    <section class="knowledge-section knowledge-sources">
      <h2>Technical references</h2>
      <ul class="source-list">${sources.map(link => '<li>' + external(link) + '</li>').join('')}</ul>
      <div class="actions"><a class="button primary" href="#uebung-1">Go to the first exercise →</a></div>
    </section>
  </div>`;
}

function overview() {
  return heading('Practice', 'Four exercises', 'You can reopen any exercise to add to your answers.') +
    '<div class="overview-head">' + progress() + '</div>' + cards();
}

function field(label, key, value, help = '') {
  return `<label class="field"><span>${label}</span>${help ? '<small>' + help + '</small>' : ''}
    <textarea rows="3" data-field="${key}">${escape(value)}</textarea></label>`;
}
function options(labels, value) {
  return '<option value="">Select an option</option>' + labels.map((label, index) =>
    `<option value="${index}"${String(index) === String(value) ? ' selected' : ''}>${label}</option>`).join('');
}
function select(label, key, labels, value) {
  return `<label class="field"><span>${label}</span><select data-field="${key}">${options(labels, value)}</select></label>`;
}
function special(i, record) {
  if (i === 0) return `
    <section class="panel"><h2>Your attempt</h2><p>Record what you saw in the demo. These are your own observations.</p>
    <div class="columns">${select('Registration', 'registration', outcomes, record.registration)}
    ${select('Sign-in', 'authentication', outcomes, record.authentication)}</div>
    ${details('Show sample log', '<p><strong>Synthetic example · no live attempt</strong></p><p>Register: The device requested its PIN and registered the credential. Authenticate: After you approved the request again, the demo reported a successful sign-in.</p>')}</section>`;
  if (i === 1) return `
    <section class="panel"><h2>Find the fields</h2><ul class="source-list"><li>REGISTRATION OPTIONS · <code>challenge</code> and <code>rp.id</code></li><li>AUTHENTICATION OPTIONS · <code>challenge</code> and <code>rpId</code></li><li>AUTHENTICATION RESPONSE · <code>response.signature</code></li></ul>
    ${details('Show sample output', `<p><strong>Synthetic sample data · no live attempt</strong></p><p>The values are shortened for illustration.</p><pre>REGISTRATION OPTIONS
  challenge: "r1…"
  rp.id:     "webauthn.io"

AUTHENTICATION OPTIONS · 1
  challenge: "k7…"
  rpId:      "webauthn.io"
AUTHENTICATION RESPONSE · 1
  response.signature: "s4…"

AUTHENTICATION OPTIONS · 2
  challenge: "m2…"
  rpId:      "webauthn.io"
AUTHENTICATION RESPONSE · 2
  response.signature: "s9…"</pre>`)}
    <div class="columns">${['Challenge · sign-in 1', 'Challenge · sign-in 2', 'RP ID', 'Where is the signature?'].map((label, index) => `<label class="field"><span>${label}</span><input data-field="log${index}" value="${escape(record['log' + index])}" placeholder="${index < 2 ? 'A short excerpt is enough' : ''}"></label>`).join('')}</div></section>`;
  if (i === 2) return `
    <section class="panel"><h2>Compare the attempts</h2><p>Record what you observed in the live demo.</p>
    <div class="columns">${select('Control attempt · own RP ID', 'control', outcomes, record.control)}
    ${select('Second attempt · example.org', 'foreign', [...outcomes, 'Timeout'], record.foreign)}</div><p id="comparison-feedback" aria-live="polite">${comparisonFeedback(record)}</p>
    ${details('Show the domain example', '<p><strong>Learning example · no browser security test performed</strong></p><p><code>https://www.webauthn.me</code> → <code>webauthn.me</code>: allowed for this origin because the RP ID is a matching parent domain.</p><p><code>https://www.webauthn.me</code> → <code>example.org</code>: not allowed in this comparison.</p><p>Synthetic example: The control attempt succeeds. In the second attempt, the browser reports that this RP ID is not allowed for the origin.</p>')}</section>`;
  return `<section class="panel"><h2>Choose your case</h2>
    <fieldset class="case-grid"><legend class="sr-only">Select a case</legend>
      ${Object.entries(cases).map(([id, item]) => `<label class="case"><input type="radio" name="case" data-field="case" value="${id}"${record.case === id ? ' checked' : ''}><span><strong>${id} · ${item.label}</strong><small>${item.description}</small></span></label>`).join('')}
    </fieldset>
    <fieldset class="actors"><legend>Who is involved?</legend>${actors.map((actor, index) => `<label><input type="checkbox" data-field="actor${index}"${record['actor' + index] ? ' checked' : ''}> ${actor}</label>`).join('')}</fieldset>
    <h3>Recovery flow editor</h3><p>Add the steps in the order you want. You can move or remove them.</p>
    <div class="flow-add"><label class="field"><span>Select a step</span><select id="flow-select">${options(flowOptions)}</select></label><button class="button" data-action="add-flow">Add step</button></div>
    <div id="flow-list">${flowList(record)}</div>${field('Notes on the flow', 'flowText', record.flowText, 'What needs to be in place, and what does access depend on?')}</section>`;
}

function comparisonFeedback(record) {
  if (record.control === undefined || record.control === '') return '';
  if (record.control !== '0') return 'Without a successful control attempt, you cannot confidently attribute the difference to the RP ID.';
  if (record.foreign === '3') return 'A timeout alone does not demonstrate RP binding. Compare the exact error with the domain example.';
  if (record.foreign === '0') return 'Check whether the demo applied the changed RP ID and whether the rest of the settings stayed the same.';
  if (record.foreign === '1') return 'Check the error message. A rejection caused by the RP ID supports this explanation. Other errors may have other causes.';
  return '';
}

function flowList(record) {
  const flow = record.flow || [];
  if (!flow.length) return '<p class="muted">You have not added any steps yet.</p>';
  return '<ol class="flow-list">' + flow.map((value, i) => `<li><span>${flowOptions[value]}</span><div class="flow-actions">
    <button class="button" data-action="flow-up" data-index="${i}" aria-label="Move step ${i + 1} up"${i === 0 ? ' disabled' : ''}>↑</button>
    <button class="button" data-action="flow-down" data-index="${i}" aria-label="Move step ${i + 1} down"${i === flow.length - 1 ? ' disabled' : ''}>↓</button>
    <button class="button" data-action="flow-remove" data-index="${i}" aria-label="Remove step ${i + 1}">✕</button></div></li>`).join('') + '</ol>';
}

function exercise(i) {
  const lesson = lessons[i];
  const record = state.exercises[i];
  return `
    <div class="exercise-top"><a href="#uebungen">← All exercises</a></div>
    ${heading('Exercise 0' + (i + 1), lesson.title, lesson.goal)}
    <div class="exercise-demo-layout">
      <div>
        <div class="callout"><h2>Key idea</h2><p>${termText(lesson.impulse)}</p></div>
        <section class="panel"><h2>What to do</h2><ol class="steps">${lesson.steps.map((step, index) => '<li>' + termText(step) +
          (i === 2 && index === 1 ? ' <button class="term" data-action="predict">Write it now</button>' : '') + '</li>').join('')}</ol>
        ${details('Show a hint', '<p>' + lesson.hint + '</p>')}</section>
      </div>
      ${i < 3 ? demoPanel(i) : special(i, record)}
    </div>
    <div class="exercise-layout">
      <article>
        ${i < 3 ? special(i, record) : ''}
        <section class="panel"><h2>Your answers</h2>
        ${field(notes[0], 'note0', record.note0, lesson.prompts[0])}
        ${i === 0 ? '' : '<h3>Explain the process</h3><p>Explain in your own words what happens behind the visible result. Use your attempt or the sample data as a starting point.</p>'}
        ${notes.slice(1).map((label, i) => field(label, 'note' + (i + 1), record['note' + (i + 1)], lesson.prompts[i + 1])).join('')}
        ${exerciseCheck(i)}</section>
        <div class="actions between">${i ? '<a class="button" href="#uebung-' + i + '">← Previous exercise</a>' : '<a class="button" href="#uebungen">← Overview</a>'}
        <a class="button primary" href="${i === 3 ? '#feedback' : '#uebung-' + (i + 2)}">${i === 3 ? 'Go to feedback' : 'Next exercise'} →</a></div>
      </article>
      <aside class="exercise-sidebar">${progress()}<nav aria-label="Exercise navigation">${lessons.map((item, index) => `<a href="#uebung-${index + 1}"${i === index ? ' aria-current="page"' : ''}><span class="small-number">0${index + 1}</span><span><strong>${item.short}</strong><small data-exercise-status="${index}">${exerciseStatus(index)}</small></span></a>`).join('')}</nav>
      <p class="save-hint">${storageAvailable ? 'Your entries are saved locally in this browser.' : 'Local storage is blocked. Use the export.'}</p></aside>
    </div>`;
}

function resultEntries(i) {
  const record = state.exercises[i];
  const entries = notes.map((label, n) => [label, record['note' + n]]);
  if (Number(record.mode) > 0) entries.unshift(['Previously recorded activity type', modes[record.mode]]);
  if (i === 0) entries.push(['Registration · self-reported', outcomes[record.registration]], ['Sign-in · self-reported', outcomes[record.authentication]]);
  if (i === 1) ['Challenge · sign-in 1', 'Challenge · sign-in 2', 'RP ID', 'Signature field'].forEach((label, n) => entries.push([label, record['log' + n]]));
  if (i === 2) entries.push(['Control attempt · self-reported', outcomes[record.control]], ['Unrelated RP ID · self-reported', [...outcomes, 'Timeout'][record.foreign]]);
  if (i === 3) entries.push(['Case', cases[record.case]?.label], ['Participants', actors.filter((_, n) => record['actor' + n]).join(', ')],
    ['Recovery flow', (record.flow || []).map((value, n) => (n + 1) + '. ' + flowOptions[value]).join('\n')], ['Notes on the flow', record.flowText]);
  const match = lessons[i].match;
  if (match) match.rows.forEach((row, n) => entries.push([row, match.options[record['match' + n]]]));
  const attempt = assessmentState().exerciseAttempts?.[i];
  if (attempt) {
    exerciseKnowledge[i].flatMap(task => knowledgeTasks[task].items).forEach(item =>
      entries.push(['Knowledge check · ' + item.label, item.options[attempt.answers[item.id]]]));
    if (i === 3) transferCases.forEach(item => entries.push(['Knowledge check · ' + item.title, attempt.transfer[item.id]]));
  }
  return entries.filter(([, value]) => value?.trim());
}

const definitionList = entries => '<dl class="result-list">' + entries.map(([label, value]) => '<dt>' + escape(label) + '</dt><dd>' + escape(value) + '</dd>').join('') + '</dl>';

function results() {
  return heading('Progress', 'My results', 'Review your observations, add any unanswered questions and export your answers.') +
    `<div class="reading">${progress()}
    <div class="actions results-actions"><button class="button primary" data-action="export">Export results as ZIP ↓</button></div>
    <p class="export-hint">The ZIP contains two files with your exercise answers, knowledge checks and feedback. ${assessmentHandoff}</p>
    ${lessons.map((item, i) => `<section class="panel result"><div class="result-title"><h2>0${i + 1} · ${item.title}</h2><a href="#uebung-${i + 1}">Edit ↗</a></div>${definitionList(resultEntries(i))}</section>`).join('')}
    <section class="panel result"><div class="result-title"><h2>Knowledge check</h2><a href="#uebungen">Go to the exercises ↗</a></div>${definitionList(assessmentEntries())}</section>
    <section class="panel result"><div class="result-title"><h2>Course feedback</h2><a href="#feedback">Go to feedback ↗</a></div>
      ${assessmentState().feedback ? definitionList(surveyAnswerEntries(assessmentState().feedback).length ? surveyAnswerEntries(assessmentState().feedback) : [['Feedback', 'No responses']]) : '<p>No feedback completed yet.</p>'}
    </section>

    ${legacyQuizEntries().length ? '<section class="panel result"><h2>Earlier self-test</h2>' + definitionList(legacyQuizEntries()) + '</section>' : ''}
    <section class="panel result"><h2>Final reflection</h2>
      ${field('Unanswered questions', 'questions', state.questions, 'What do you still want to discuss in the seminar?')}
      ${field('My final reflection', 'reflection', state.reflection, 'What would you consider when designing passwordless access?')}
      <div id="print-reflection" class="print-only"></div></section>
      <div class="actions"><button class="button" data-action="reset">Reset progress</button></div></div>`;
}

let route;
let exerciseIndex;
function render(focus = true) {
  const previous = route;
  const hash = location.hash.slice(1);
  if (hash === 'main') return;
  cancelDemo();
  route = /^(start|wissen|uebungen|uebung-[1-4]|selbsttest|veranstaltungsfeedback|feedback|ergebnisse|lehrperson(?:-veranstaltung|-uebungen)?)$/.test(hash) ? hash : 'start';
  if (!route.startsWith('lehrperson')) closeTeacherSession();
  const page = { start: home, wissen: knowledge, uebungen: overview, selbsttest: feedbackPage, veranstaltungsfeedback: feedbackPage, feedback: feedbackPage, ergebnisse: results, lehrperson: teacherRoute, 'lehrperson-veranstaltung': () => teacherRoute('event'), 'lehrperson-uebungen': () => teacherRoute('exercises') };
  exerciseIndex = route.startsWith('uebung-') ? Number(route.slice(-1)) - 1 : undefined;
  main.innerHTML = exerciseIndex === undefined ? page[route]() : exercise(exerciseIndex);
  document.body.dataset.route = route;
  document.querySelectorAll('[data-nav]').forEach(link => {
    if (link.dataset.nav === (exerciseIndex !== undefined ? 'uebungen' : ['veranstaltungsfeedback', 'selbsttest'].includes(route) ? 'feedback' : route)) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  document.title = main.querySelector('h1').textContent.replace(/\s*&/g, ' &') + ' | Digital Design Master’s Seminar';
  if (focus && previous !== route) {
    main.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function handleInput(event) {
  const input = event.target;
  const key = input.dataset.field;
  if (!key) return;
  const record = exerciseIndex !== undefined ? state.exercises[exerciseIndex] : state;
  record[key] = input.type === 'checkbox' ? input.checked : input.value;
  save();
  if (exerciseIndex !== undefined) updateExerciseProgress();
  if (key === 'control' || key === 'foreign') document.querySelector('#comparison-feedback').textContent = comparisonFeedback(record);
}
main.addEventListener('input', handleInput);

function updateExerciseProgress() {
  main.querySelector('.progress').outerHTML = progress();
  main.querySelector('[data-exercise-status="' + exerciseIndex + '"]').textContent = exerciseStatus(exerciseIndex);
}

function exportAnswers() {
  const format = entries => entries.map(([label, value]) => label + '\n' + value).join('\n\n');
  const exerciseText = lessons.map((lesson, i) => 'Exercise ' + (i + 1) + ' · ' + lesson.title + '\n\n' + format(resultEntries(i)));
  const exercises = ['WebAuthn & Passkeys · Exercise answers', ...exerciseText,
    format([['Unanswered questions', state.questions || '—'], ['Final reflection', state.reflection || '—']])].join('\n\n────────────────────────\n\n');
  const data = assessmentState();
  ensureCourseId(data);
  save();
  const selfTest = JSON.stringify(courseFile(data), null, 2);
  const zip = createResultZip([['uebungsantworten.txt', exercises], ['selbsttest.json', selfTest]]);
  downloadFile('webauthn-passkeys-ergebnisse.zip', zip);
  announce('ZIP file created. ' + assessmentHandoff);
}

function downloadFile(filename, contents, type) {
  const blob = contents instanceof Blob ? contents : new Blob([contents], {type});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}

function changeFlow(action, button, record) {
  const selectElement = document.querySelector('#flow-select');
  const flow = record.flow ||= [];
  const i = Number(button.dataset.index);
  let focusIndex = i;
  if (action === 'add-flow') {
    if (selectElement.value === '') {
      announce('Select a step first.');
      selectElement.focus();
      return;
    }
    flow.push(Number(selectElement.value));
    selectElement.value = '';
  } else if (action === 'flow-remove') {
    flow.splice(i, 1);
    focusIndex = Math.min(i, flow.length - 1);
  } else {
    focusIndex = i + (action === 'flow-up' ? -1 : 1);
    [flow[i], flow[focusIndex]] = [flow[focusIndex], flow[i]];
  }
  save();
  const list = document.querySelector('#flow-list');
  list.innerHTML = flowList(record);
  updateExerciseProgress();
  const target = list.querySelector('[data-action="' + action + '"][data-index="' + focusIndex + '"]:not(:disabled)')
    || list.querySelector('[data-action="flow-remove"][data-index="' + focusIndex + '"]');
  (target || selectElement).focus();
  if (storageAvailable) announce('Recovery flow updated.');
}

function normalizeGlossaryText(text) {
  return text.toLocaleLowerCase('en').normalize('NFD').replace(/\p{Diacritic}/gu, '');
}

function searchGlossary() {
  const query = normalizeGlossaryText(glossaryQuery.value.trim());
  const words = query.split(/\s+/);
  let count = 0;
  for (const entry of glossaryContent.children) {
    const text = normalizeGlossaryText(entry.textContent);
    entry.hidden = !words.every(word => text.includes(word));
    if (!entry.hidden) count++;
  }
  document.querySelector('#glossary-status').textContent = query
    ? count === 0 ? 'No matching terms found.' : count === 1 ? '1 term found.' : count + ' terms found.'
    : '';
  glossaryScroll.scrollTop = 0;
}

glossaryQuery.addEventListener('input', searchGlossary);
document.querySelector('#glossary-search').addEventListener('submit', event => {
  event.preventDefault();
  searchGlossary();
});

glossary.addEventListener('close', () => {
  glossaryOpener?.focus({ preventScroll: true });
});

function openGlossary(opener) {
  glossaryOpener = opener;
  const term = opener.dataset.term;
  glossaryQuery.value = '';
  document.querySelector('#glossary-status').textContent = '';
  glossaryContent.innerHTML = glossaryList();
  const entry = [...glossaryContent.children].find(item => item.querySelector('dt').textContent === term);
  glossary.showModal();
  glossaryScroll.scrollTop = 0;
  if (entry) {
    entry.focus({preventScroll:true});
    entry.scrollIntoView({block:'nearest'});
  }
}

document.addEventListener('click', event => {
  const termButton = event.target.closest('[data-term], [data-glossary]');
  if (termButton) {
    openGlossary(termButton);
    return;
  }
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const action = button.dataset.action;
  if (action === 'predict') main.querySelector('[data-field="note0"]').focus();
  if (action.endsWith('-flow') || action.startsWith('flow-')) changeFlow(action, button, state.exercises[exerciseIndex]);
  if (action === 'export') exportAnswers();
  if (action === 'reset') resetDialog.showModal();
});

window.addEventListener('beforeprint', () => {
  const printReflection = document.querySelector('#print-reflection');
  if (printReflection) printReflection.innerHTML = definitionList([['Unanswered questions', state.questions || '—'], ['My final reflection', state.reflection || '—']]);
});

document.querySelector('#confirm-reset').addEventListener('click', () => {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    announce('Your browser blocks access to local storage.');
    resetDialog.close();
    return;
  }
  state = fresh();
  resetDemo();
  resetDialog.close();
  location.hash = 'start';
  announce('Your progress was reset.');
});

window.addEventListener('hashchange', () => render());
initAssessment();
initTeacherLock();
initDemo();
render(false);
if (!storageAvailable) announce('Local storage is blocked. Use the export.');
