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
const modes = ['Noch offen', 'Live ausprobiert', 'Mit Beispielmaterial bearbeitet'];
const outcomes = ['Erfolgreich', 'Fehlgeschlagen', 'Nicht durchgeführt'];
const notes = ['Meine Vermutung', 'Was passiert im Hintergrund?', 'Warum passiert es so?'];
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
    announce('Der Browser blockiert die lokale Speicherung. Exportiere deine Antworten vor dem Schließen.');
  }
}

const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);
const termText = text => escape(text).replace(/\[\[([^|\]]+)(?:\|([^\]]+))?\]\]/g, (_, key, label) =>
  '<button class="term" data-term="' + key + '">' + (label || key) + '</button>');
const external = ([url, label], button = false) => '<a class="' + (button ? 'button' : 'external') + '" href="' + url + '" target="_blank" rel="noopener noreferrer">' + label + ' <span aria-hidden="true">↗</span><span class="sr-only"> (neuer Tab)</span></a>';
const details = (title, body) => '<details><summary>' + title + '</summary><div class="detail-body">' + body + '</div></details>';
const hasExerciseEntries = index => resultEntries(index).length > 0;
const currentCount = () => lessons.filter((_, index) => hasExerciseEntries(index)).length;
const exerciseStatus = index => hasExerciseEntries(index) ? 'Einträge vorhanden' : 'Noch offen';

function progress() {
  const count = currentCount();
  return `<div class="progress"><div><strong>Dein Fortschritt</strong><span>${count} von 4 Übungen mit Einträgen</span></div><progress value="${count}" max="4" aria-label="Übungen mit Einträgen"></progress></div>`;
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
      <h2 class="diagram-label" id="key-pair-title">Zwei Schlüssel, zwei Aufgaben</h2>
      <div class="key-block private"><span class="key-icon">${icon('key')}</span><div>
        <strong>Privater Schlüssel</strong>
        <span>Erzeugt bei der Anmeldung eine Signatur. Der Authenticator oder das Passkey-System verwendet ihn geschützt. Der private Schlüssel wird dem Dienst nicht übermittelt.</span>
      </div></div>
      <div class="key-block public"><span class="key-icon">${icon('shield')}</span><div>
        <strong>Öffentlicher Schlüssel</strong>
        <span>Der Dienst prüft damit die Signatur und ordnet den Schlüssel bei der Registrierung zusammen mit der Credential-ID dem Konto zu. Der öffentliche Schlüssel allein kann keinen gültigen Anmeldenachweis erzeugen.</span>
      </div></div>
      <p>Ein mathematisch zusammengehöriges Paar pro Credential.</p>
      <div class="key-diagram-note">PIN oder Biometrie geben die Verwendung des Passkeys lokal frei.</div>
    </aside>`;
}

function home() {
  return `<section class="hero">
    <div class="hero-copy"><p class="eyebrow"><span></span> Technologien digitaler Ökosysteme</p>
      <h1>WebAuthn <br>&amp; <span class="swash">Passkeys</span></h1>
      <p class="subtitle">Passwortlose Authentifizierung<br class="desktop-break"> in digitalen Ökosystemen</p>
      <p class="intro">Probiere Passkeys aus, untersuche, wie die Anmeldung funktioniert, und entwirf Zugangswege für digitale Ökosysteme.</p>
      <div class="hero-meta">4 Übungen</div>
      <div class="actions"><a class="button primary" href="#uebung-1">Übungen starten <span aria-hidden="true">→</span></a><a class="button" href="#wissen">Wissen auffrischen</a></div>
    </div>
    <img class="hero-poster" src="media/poster-passkeys-clear.webp" width="749" height="690" alt="Smartphone mit Biometrie-Symbol und USB-Sicherheitsschlüssel">
  </section>
  <section class="overview"><div class="overview-head"><div><h2>Deine vier Übungen</h2></div>${progress()}</div>${cards()}</section>`;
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
      <h2 id="webauthn-roles-title">Wer bei WebAuthn zusammenspielt</h2>
      <figure class="role-diagram" aria-labelledby="webauthn-roles-title">
        <div class="role-diagram-grid">
          <div class="role-card role-authenticator">
            <span class="role-icon">${icon('key')}</span>
            <h3>Authenticator</h3>
            <p>Verwahrt den privaten Schlüssel.</p>
          </div>
          <div class="role-connection role-connection-auth"><span aria-hidden="true">↔</span><small>Anfrage und Antwort</small></div>
          <div class="role-card role-browser">
            <span class="role-icon">${icon('browser')}</span>
            <h3>Browser</h3>
            <p>Vermittelt zwischen Website und Authenticator.</p>
          </div>
          <div class="role-connection role-connection-service"><span aria-hidden="true">↔</span><small>Challenge und Antwort</small></div>
          <div class="role-card role-service">
            <span class="role-icon">${icon('server')}</span>
            <h3>Dienst</h3>
            <p>Der Dienst, auch Relying Party genannt, ordnet das Credential einem Konto zu.</p>
          </div>
          <div class="role-connection role-connection-person"><span aria-hidden="true">↕</span><small>Bedient den Browser</small></div>
          <div class="role-connection role-connection-local"><span aria-hidden="true">↔</span><small>Lokale Freigabe am Authenticator</small></div>
          <div class="role-card role-person">
            <span class="role-icon">${icon('person')}</span>
            <h3>Du</h3>
            <p>Du entscheidest, wann du einen Passkey einrichtest oder verwendest.</p>
          </div>
        </div>
        <section class="authenticator-comparison" aria-labelledby="authenticator-comparison-title">
          <h3 id="authenticator-comparison-title">Integrierter oder externer Authenticator?</h3>
          <div class="authenticator-comparison-grid">
            <div class="authenticator-example">
              <div class="authenticator-example-icons">${icon('laptop')}</div>
              <h4>Integriert · im selben Gerät</h4>
              <p>Du meldest dich am Laptop an und bestätigst die Nutzung mit dessen PIN oder Fingerabdruck.</p>
            </div>
            <div class="authenticator-example">
              <div class="authenticator-example-icons">${icon('browser')}<span aria-hidden="true">↔</span>${icon('key')}${icon('phone')}</div>
              <h4>Extern · separates Gerät</h4>
              <p>Du meldest dich am Laptop an und nutzt dafür einen USB-Sicherheitsschlüssel oder bestätigst die Anmeldung auf einem separaten Smartphone.</p>
            </div>
          </div>
        </section>
        <p class="role-standards">WebAuthn gehört zu FIDO2. CTAP ergänzt WebAuthn und regelt den Austausch mit einem externen Authenticator, etwa einem USB-Sicherheitsschlüssel.</p>
        <figcaption>Eigene Darstellung nach ${external(logtoSource)}.</figcaption>
      </figure>
    </section>`;
}

function knowledge() {
  return `<div class="knowledge-page">
    <section class="knowledge-hero">
      <header class="knowledge-intro">
        <p class="eyebrow"><span></span> Wissen auffrischen · 60–90 Sekunden</p>
        <h1>Wie <span class="swash">Passkeys</span><br> funktionieren</h1>
        <p>Ein Passkey ist ein digitaler Schlüssel für die Anmeldung ohne Passwort.</p>
        <p>WebAuthn ist die standardisierte Schnittstelle im Browser, über die Websites Passkeys einrichten und zur Anmeldung verwenden.</p>
      </header>
      ${keyDiagram()}
    </section>

    ${webAuthnRoles()}

    <section class="knowledge-section" aria-labelledby="webauthn-flow-title">
      <h2 id="webauthn-flow-title">Vom Einrichten bis zur Anmeldung</h2>
      <h3 class="knowledge-phase-title">1. Passkey einrichten</h3>
      <figure class="knowledge-figma-diagram">
        <a href="diagrams/registration-de.svg" target="_blank" rel="noopener" aria-label="Diagramm vergrößern: 1. Passkey einrichten">
          <img src="diagrams/registration-de.svg" width="1712" height="630" alt="Sequenzdiagramm zur Registrierung mit Authenticator, Browser und Dienst" loading="lazy">
        </a>
        <figcaption>Aus der Seminarpräsentation. Diagramm nach ${external(logtoSource)} und ${external(sources[0])}.</figcaption>
      </figure>
      <details class="knowledge-flow-description"><summary>Ablauf als Text</summary>
      <ol class="knowledge-flow">
        <li><span class="knowledge-node-label">Website / Dienst</span>
          <h4>Registrierung starten</h4><p>Der Dienst schickt eine zufällige Challenge und die Angaben zum Konto.</p><span class="knowledge-flow-arrow" aria-hidden="true"></span></li>
        <li><span class="knowledge-node-label">Browser · WebAuthn</span>
          <h4>Passkey anfordern</h4><p>Die Website startet die Einrichtung über WebAuthn.</p><span class="knowledge-flow-arrow" aria-hidden="true"></span></li>
        <li><span class="knowledge-node-label">Gerät / Authenticator</span>
          <h4>Schlüsselpaar erstellen</h4><p>Nach deiner Freigabe erstellt der Authenticator den privaten und den öffentlichen Schlüssel.</p></li>
      </ol>
      <p class="knowledge-return"><span aria-hidden="true">↩</span> <strong>Zurück zum Dienst</strong> Der Browser liefert die Registrierungsantwort. Der Dienst prüft sie und speichert den öffentlichen Schlüssel zusammen mit der Credential-ID.</p>
      </details>

      <h3 class="knowledge-phase-title">2. Mit dem Passkey anmelden</h3>
      <figure class="knowledge-figma-diagram">
        <a href="diagrams/authentication-de.svg" target="_blank" rel="noopener" aria-label="Diagramm vergrößern: 2. Mit dem Passkey anmelden">
          <img src="diagrams/authentication-de.svg" width="1712" height="630" alt="Sequenzdiagramm zur Anmeldung mit Challenge, Signatur und Bestätigung" loading="lazy">
        </a>
        <figcaption>Aus der Seminarpräsentation. Diagramm nach ${external(logtoSource)} und ${external(sources[0])}.</figcaption>
      </figure>
      <details class="knowledge-flow-description"><summary>Ablauf als Text</summary>
      <ol class="knowledge-flow">
        <li><span class="knowledge-node-label">Website / Dienst</span>
          <h4>Neue Challenge senden</h4><p>Der Dienst gibt für diesen Anmeldeversuch einen frischen Zufallswert vor.</p><span class="knowledge-flow-arrow" aria-hidden="true"></span></li>
        <li><span class="knowledge-node-label">Browser · WebAuthn</span>
          <h4>Anmeldung anfordern</h4><p>Du bestätigst die Anmeldung am Gerät, etwa mit PIN oder Fingerabdruck.</p><span class="knowledge-flow-arrow" aria-hidden="true"></span></li>
        <li><span class="knowledge-node-label">Gerät / Authenticator</span>
          <h4>Nachweis signieren</h4><p>Der Authenticator verwendet den privaten Schlüssel, um einen an die Challenge gebundenen Nachweis zu signieren.</p></li>
      </ol>
      <p class="knowledge-return"><span aria-hidden="true">↩</span> <strong>Zurück zum Dienst</strong> Der Browser liefert die signierte Antwort. Der Dienst prüft unter anderem die Challenge und die Signatur mit dem gespeicherten öffentlichen Schlüssel.</p>
      </details>
    </section>

    <section class="knowledge-section knowledge-binding">
      <div>
        <h2>Ein Passkey gehört zu einem Dienst</h2>
        <p>Die RP ID legt fest, für welche Domain ein Credential gilt. Der Browser prüft, ob die aufrufende Website diese RP ID verwenden darf.</p>
        </div>
      <figure class="knowledge-domain">
        <figcaption>Beispiel für die Domainbindung</figcaption>
        <div class="knowledge-origin"><span>Aufrufende Website</span><code>https://www.webauthn.me</code></div>
        <span class="knowledge-domain-arrow" aria-hidden="true">↓</span>
        <ul class="knowledge-domain-options">
          <li><code>webauthn.me</code><span>✓ Zulässig</span></li>
          <li><code>example.org</code><span>✕ Abgelehnt</span></li>
        </ul>
        <p class="knowledge-domain-note">Das Beispiel geht davon aus, dass zwischen den Domains keine besondere Autorisierung eingerichtet ist.</p>
      </figure>
    </section>

    <section class="knowledge-section" aria-labelledby="knowledge-recovery-title">
      <h2 id="knowledge-recovery-title">Was passiert bei Geräteverlust?</h2>
      <dl class="knowledge-recovery">
        <div><dt>Synchronisierter Passkey</dt><dd>Wenn der Passkey auf einem anderen zugelassenen Gerät verfügbar ist, kannst du dich damit anmelden und die Nutzung dort freigeben.</dd></div>
        <div><dt>Gerätegebundener Passkey</dt><dd>Der Passkey bleibt an seinen Authenticator gebunden. Geht dieser verloren, brauchst du einen weiteren registrierten Passkey, einen vorbereiteten Alternativzugang oder die Kontowiederherstellung des Dienstes.</dd></div>
      </dl>
      <p class="knowledge-recovery-note">Welche Möglichkeiten du hast, hängt vom Dienst, deinem Passkey-Anbieter und den verfügbaren Geräten ab.</p>
    </section>

    <section class="knowledge-section knowledge-sources">
      <h2>Fachliche Quellen</h2>
      <ul class="source-list">${sources.map(link => '<li>' + external(link) + '</li>').join('')}</ul>
      <div class="actions"><a class="button primary" href="#uebung-1">Zur ersten Übung →</a></div>
    </section>
  </div>`;
}

function overview() {
  return heading('Praxis', 'Vier Übungen', 'Du kannst jede Übung erneut öffnen und deine Antworten ergänzen.') +
    '<div class="overview-head">' + progress() + '</div>' + cards();
}

function field(label, key, value, help = '') {
  return `<label class="field"><span>${label}</span>${help ? '<small>' + help + '</small>' : ''}
    <textarea rows="3" data-field="${key}">${escape(value)}</textarea></label>`;
}
function options(labels, value) {
  return '<option value="">Bitte auswählen</option>' + labels.map((label, index) =>
    `<option value="${index}"${String(index) === String(value) ? ' selected' : ''}>${label}</option>`).join('');
}
function select(label, key, labels, value) {
  return `<label class="field"><span>${label}</span><select data-field="${key}">${options(labels, value)}</select></label>`;
}
function special(i, record) {
  if (i === 0) return `
    <section class="panel"><h2>Dein Versuch</h2><p>Halte fest, was du in der Demo gesehen hast. Diese Angaben sind deine Selbstauskunft.</p>
    <div class="columns">${select('Registrierung', 'registration', outcomes, record.registration)}
    ${select('Anmeldung', 'authentication', outcomes, record.authentication)}</div>
    ${details('Beispielprotokoll öffnen', '<p><strong>Synthetisches Beispiel · kein ausgeführter Live-Versuch</strong></p><p>Register: Das Gerät fragte nach der Geräte-PIN. Das Credential wurde registriert. Authenticate: Nach erneuter lokaler Freigabe meldete die Demo eine erfolgreiche Anmeldung.</p>')}</section>`;
  if (i === 1) return `
    <section class="panel"><h2>Hier findest du die Felder</h2><ul class="source-list"><li>REGISTRATION OPTIONS · <code>challenge</code> und <code>rp.id</code></li><li>AUTHENTICATION OPTIONS · <code>challenge</code> und <code>rpId</code></li><li>AUTHENTICATION RESPONSE · <code>response.signature</code></li></ul>
    ${details('Beispielausgabe öffnen', `<p><strong>Synthetische Beispieldaten – kein ausgeführter Live-Versuch</strong></p><p>Die Werte sind zur Veranschaulichung gekürzt.</p><pre>REGISTRATION OPTIONS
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
    <div class="columns">${['Challenge · Anmeldung 1', 'Challenge · Anmeldung 2', 'RP ID', 'Wo steht die Signatur?'].map((label, index) => `<label class="field"><span>${label}</span><input data-field="log${index}" value="${escape(record['log' + index])}" placeholder="${index < 2 ? 'Kurzer Ausschnitt genügt' : ''}"></label>`).join('')}</div></section>`;
  if (i === 2) return `
    <section class="panel"><h2>Vergleich der Versuche</h2><p>Dokumentiere hier deine Live-Beobachtung als Selbstauskunft.</p>
    <div class="columns">${select('Kontrollversuch · eigene RP ID', 'control', outcomes, record.control)}
    ${select('Zweiter Versuch · example.org', 'foreign', [...outcomes, 'Timeout'], record.foreign)}</div><p id="comparison-feedback" aria-live="polite">${comparisonFeedback(record)}</p>
    ${details('Lernmodell für die Domainbeziehung öffnen', '<p><strong>Lernmodell · kein ausgeführter Browser-Sicherheitstest</strong></p><p><code>https://www.webauthn.me</code> → <code>webauthn.me</code>: für diese Origin zulässig, da die RP ID eine passende übergeordnete Domain ist.</p><p><code>https://www.webauthn.me</code> → <code>example.org</code>: in diesem Vergleich unzulässig.</p><p>Synthetisches Beispiel: Der Kontrollversuch gelingt. Beim zweiten Versuch meldet der Browser, dass die RP ID für die Origin nicht zulässig ist.</p>')}</section>`;
  return `<section class="panel"><h2>Wähle deinen Fall</h2>
    <fieldset class="case-grid"><legend class="sr-only">Fall auswählen</legend>
      ${Object.entries(cases).map(([id, item]) => `<label class="case"><input type="radio" name="case" data-field="case" value="${id}"${record.case === id ? ' checked' : ''}><span><strong>${id} · ${item.label}</strong><small>${item.description}</small></span></label>`).join('')}
    </fieldset>
    <fieldset class="actors"><legend>Beteiligte Akteure</legend>${actors.map((actor, index) => `<label><input type="checkbox" data-field="actor${index}"${record['actor' + index] ? ' checked' : ''}> ${actor}</label>`).join('')}</fieldset>
    <h3>Ablauf-Editor</h3><p>Füge die Schritte in der gewünschten Reihenfolge hinzu. Du kannst sie verschieben oder entfernen.</p>
    <div class="flow-add"><label class="field"><span>Schritt auswählen</span><select id="flow-select">${options(flowOptions)}</select></label><button class="button" data-action="add-flow">Schritt hinzufügen</button></div>
    <div id="flow-list">${flowList(record)}</div>${field('Ergänzung zum Ablauf', 'flowText', record.flowText, 'Was muss vorhanden sein und wovon hängt der Zugang ab?')}</section>`;
}

function comparisonFeedback(record) {
  if (record.control === undefined || record.control === '') return '';
  if (record.control !== '0') return 'Ohne erfolgreichen Kontrollversuch lässt sich der Unterschied nicht eindeutig auf die RP ID zurückführen.';
  if (record.foreign === '3') return 'Ein Timeout allein belegt keine RP-Bindung. Vergleiche die genaue Fehlermeldung mit dem Lernmodell.';
  if (record.foreign === '0') return 'Prüfe, ob die Demo die geänderte RP ID übernommen hat und ob der zweite Versuch wirklich dieselben übrigen Einstellungen hatte.';
  if (record.foreign === '1') return 'Prüfe die Fehlermeldung: Eine Ablehnung wegen der RP ID stützt die Erklärung. Andere Fehler können auch andere Ursachen haben.';
  return '';
}

function flowList(record) {
  const flow = record.flow || [];
  if (!flow.length) return '<p class="muted">Du hast noch keine Schritte hinzugefügt.</p>';
  return '<ol class="flow-list">' + flow.map((value, i) => `<li><span>${flowOptions[value]}</span><div class="flow-actions">
    <button class="button" data-action="flow-up" data-index="${i}" aria-label="Schritt ${i + 1} nach oben"${i === 0 ? ' disabled' : ''}>↑</button>
    <button class="button" data-action="flow-down" data-index="${i}" aria-label="Schritt ${i + 1} nach unten"${i === flow.length - 1 ? ' disabled' : ''}>↓</button>
    <button class="button" data-action="flow-remove" data-index="${i}" aria-label="Schritt ${i + 1} entfernen">✕</button></div></li>`).join('') + '</ol>';
}

function exercise(i) {
  const lesson = lessons[i];
  const record = state.exercises[i];
  return `
    <div class="exercise-top"><a href="#uebungen">← Alle Übungen</a></div>
    ${heading('Übung 0' + (i + 1), lesson.title, lesson.goal)}
    <div class="exercise-demo-layout">
      <div>
        <div class="callout"><h2>Wissensimpuls</h2><p>${termText(lesson.impulse)}</p></div>
        <section class="panel"><h2>Dein Arbeitsauftrag</h2><ol class="steps">${lesson.steps.map((step, index) => '<li>' + termText(step) +
          (i === 2 && index === 1 ? ' <button class="term" data-action="predict">Jetzt festhalten</button>' : '') + '</li>').join('')}</ol>
        ${details('Hilfestellung öffnen', '<p>' + lesson.hint + '</p>')}</section>
      </div>
      ${i < 3 ? demoPanel(i) : special(i, record)}
    </div>
    <div class="exercise-layout">
      <article>
        ${i < 3 ? special(i, record) : ''}
        <section class="panel"><h2>Deine Antworten</h2>
        ${field(notes[0], 'note0', record.note0, lesson.prompts[0])}
        ${i === 0 ? '' : '<h3>Ablauf erklären</h3><p>Erkläre in eigenen Worten, was hinter dem sichtbaren Ergebnis passiert. Nutze den Versuch oder die Beispieldaten als Ausgangspunkt.</p>'}
        ${notes.slice(1).map((label, i) => field(label, 'note' + (i + 1), record['note' + (i + 1)], lesson.prompts[i + 1])).join('')}
        ${exerciseCheck(i)}</section>
        <div class="actions between">${i ? '<a class="button" href="#uebung-' + i + '">← Vorherige Übung</a>' : '<a class="button" href="#uebungen">← Übersicht</a>'}
        <a class="button primary" href="${i === 3 ? '#feedback' : '#uebung-' + (i + 2)}">${i === 3 ? 'Zum Feedback' : 'Nächste Übung'} →</a></div>
      </article>
      <aside class="exercise-sidebar">${progress()}<nav aria-label="Übungsnavigation">${lessons.map((item, index) => `<a href="#uebung-${index + 1}"${i === index ? ' aria-current="page"' : ''}><span class="small-number">0${index + 1}</span><span><strong>${item.short}</strong><small data-exercise-status="${index}">${exerciseStatus(index)}</small></span></a>`).join('')}</nav>
      <p class="save-hint">${storageAvailable ? 'Deine Eingaben werden lokal in diesem Browser gespeichert.' : 'Lokales Speichern ist blockiert. Nutze den Export.'}</p></aside>
    </div>`;
}

function resultEntries(i) {
  const record = state.exercises[i];
  const entries = notes.map((label, n) => [label, record['note' + n]]);
  if (Number(record.mode) > 0) entries.unshift(['Früher erfasste Bearbeitungsart', modes[record.mode]]);
  if (i === 0) entries.push(['Registrierung · Selbstauskunft', outcomes[record.registration]], ['Anmeldung · Selbstauskunft', outcomes[record.authentication]]);
  if (i === 1) ['Challenge · Anmeldung 1', 'Challenge · Anmeldung 2', 'RP ID', 'Signaturfeld'].forEach((label, n) => entries.push([label, record['log' + n]]));
  if (i === 2) entries.push(['Kontrollversuch · Selbstauskunft', outcomes[record.control]], ['Fremde RP ID · Selbstauskunft', [...outcomes, 'Timeout'][record.foreign]]);
  if (i === 3) entries.push(['Fall', cases[record.case]?.label], ['Akteure', actors.filter((_, n) => record['actor' + n]).join(', ')],
    ['Ablauf', (record.flow || []).map((value, n) => (n + 1) + '. ' + flowOptions[value]).join('\n')], ['Ergänzung zum Ablauf', record.flowText]);
  const match = lessons[i].match;
  if (match) match.rows.forEach((row, n) => entries.push([row, match.options[record['match' + n]]]));
  const attempt = assessmentState().exerciseAttempts?.[i];
  if (attempt) {
    exerciseKnowledge[i].flatMap(task => knowledgeTasks[task].items).forEach(item =>
      entries.push(['Wissenscheck · ' + item.label, item.options[attempt.answers[item.id]]]));
    if (i === 3) transferCases.forEach(item => entries.push(['Wissenscheck · ' + item.title, attempt.transfer[item.id]]));
  }
  return entries.filter(([, value]) => value?.trim());
}

const definitionList = entries => '<dl class="result-list">' + entries.map(([label, value]) => '<dt>' + escape(label) + '</dt><dd>' + escape(value) + '</dd>').join('') + '</dl>';

function results() {
  return heading('Lernstand', 'Meine Ergebnisse', 'Sieh dir deine Beobachtungen an, ergänze offene Fragen und nimm deine Antworten mit.') +
    `<div class="reading">${progress()}
    <div class="actions results-actions"><button class="button primary" data-action="export">Ergebnisse als ZIP exportieren ↓</button></div>
    <p class="export-hint">Die ZIP-Datei enthält deine Übungsantworten sowie Wissenschecks und Feedback in zwei Dateien. ${assessmentHandoff}</p>
    ${lessons.map((item, i) => `<section class="panel result"><div class="result-title"><h2>0${i + 1} · ${item.title}</h2><a href="#uebung-${i + 1}">Bearbeiten ↗</a></div>${definitionList(resultEntries(i))}</section>`).join('')}
    <section class="panel result"><div class="result-title"><h2>Wissenscheck</h2><a href="#uebungen">Zu den Übungen ↗</a></div>${definitionList(assessmentEntries())}</section>
    <section class="panel result"><div class="result-title"><h2>Veranstaltungsfeedback</h2><a href="#feedback">Zum Feedback ↗</a></div>
      ${assessmentState().feedback ? definitionList(surveyAnswerEntries(assessmentState().feedback).length ? surveyAnswerEntries(assessmentState().feedback) : [['Rückmeldung', 'Keine Angaben']]) : '<p>Noch kein abgeschlossenes Feedback.</p>'}
    </section>

    ${legacyQuizEntries().length ? '<section class="panel result"><h2>Früherer Selbsttest</h2>' + definitionList(legacyQuizEntries()) + '</section>' : ''}
    <section class="panel result"><h2>Abschlussreflexion</h2>
      ${field('Offene Fragen', 'questions', state.questions, 'Was möchtest du im Seminar noch klären?')}
      ${field('Meine Abschlussreflexion', 'reflection', state.reflection, 'Was würdest du bei der Gestaltung eines passwortlosen Zugangs berücksichtigen?')}
      <div id="print-reflection" class="print-only"></div></section>
      <div class="actions"><button class="button" data-action="reset">Vollständig neu starten</button></div></div>`;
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
  document.title = main.querySelector('h1').textContent.replace(/\s*&/g, ' &') + ' | Masterseminar Digital Design';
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
  const exerciseText = lessons.map((lesson, i) => 'Übung ' + (i + 1) + ' · ' + lesson.title + '\n\n' + format(resultEntries(i)));
  const exercises = ['WebAuthn & Passkeys · Übungsantworten', ...exerciseText,
    format([['Offene Fragen', state.questions || '—'], ['Abschlussreflexion', state.reflection || '—']])].join('\n\n────────────────────────\n\n');
  const data = assessmentState();
  ensureCourseId(data);
  save();
  const selfTest = JSON.stringify(courseFile(data), null, 2);
  const zip = createResultZip([['uebungsantworten.txt', exercises], ['selbsttest.json', selfTest]]);
  downloadFile('webauthn-passkeys-ergebnisse.zip', zip);
  announce('ZIP-Datei erstellt. ' + assessmentHandoff);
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
      announce('Wähle zuerst einen Schritt aus.');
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
  if (storageAvailable) announce('Ablauf aktualisiert.');
}

function normalizeGlossaryText(text) {
  return text.toLocaleLowerCase('de').normalize('NFD').replace(/\p{Diacritic}/gu, '');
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
    ? count === 0 ? 'Keine passenden Begriffe gefunden.' : count === 1 ? '1 Begriff gefunden.' : count + ' Begriffe gefunden.'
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
  if (printReflection) printReflection.innerHTML = definitionList([['Offene Fragen', state.questions || '—'], ['Meine Abschlussreflexion', state.reflection || '—']]);
});

document.querySelector('#confirm-reset').addEventListener('click', () => {
  try {
    localStorage.removeItem(storageKey);
  } catch {
    announce('Der Browser blockiert den Zugriff auf den lokalen Speicher.');
    resetDialog.close();
    return;
  }
  state = fresh();
  resetDemo();
  resetDialog.close();
  location.hash = 'start';
  announce('Der Lernstand wurde zurückgesetzt.');
});

window.addEventListener('hashchange', () => render());
initAssessment();
initTeacherLock();
initDemo();
render(false);
if (!storageAvailable) announce('Lokales Speichern ist blockiert. Nutze den Export.');
