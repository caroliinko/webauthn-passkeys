const demoState = { credential:null, registration:null, attempts:[], comparison:{}, messages:{}, busy:false };
let demoOperation;
const demoRp = () => location.hostname;

function demoPanel(index) {
  const hasCredential = !!demoState.credential;
  const disabled = !isSecureContext || !window.PublicKeyCredential || !demoRp();
  const button = (action, label, active = true) => `<button type="button" class="button ${action === 'foreign' ? '' : 'primary'}" data-demo-action="${action}"${disabled || !active || demoState.busy ? ' disabled' : ''}>${label}</button>`;
  const alias = `<label class="field"><span>Erfundener Testalias</span><input id="demo-alias" maxlength="24" autocomplete="off" placeholder="z. B. seminar-fuchs" value="${escape(demoState.alias)}"></label>`;
  let body;
  if (index === 0) {
    body = `${alias}<p>Die Demo verlangt ein auffindbares Credential und eine lokale Freigabe.</p>
      <div class="actions">${button('register', 'Passkey erstellen')} ${button('authenticate', 'Anmelden', hasCredential)}</div>
      <p>${hasCredential ? 'Für diese Sitzung ist ein Demo-Passkey registriert.' : 'Erstelle zuerst einen Demo-Passkey.'}</p>`;
  } else if (index === 1) {
    body = `${hasCredential ? '' : alias}
      <p>Vergleiche die Ausgaben von zwei erfolgreichen Anmeldungen. Angezeigt werden gekürzte Werte aus den echten Browser-Vorgängen.</p>
      <div class="actions">${hasCredential ? button('authenticate', 'Anmelden und Daten ansehen') : button('register', 'Demo-Passkey erstellen')}</div>
      <div id="demo-logs">${demoLogs()}</div>`;
  } else {
    body = `<p>Die Origin dieser Lernwebsite ist <code>${escape(location.origin)}</code>. Die Kontroll-RP-ID lautet <code>${escape(demoRp())}</code>.</p>
      <div class="actions">${button('control', 'Kontrollversuch registrieren')}
      ${button('foreign', 'Mit example.org registrieren', !!demoState.comparison.control?.ok)}</div>
      ${Object.entries(demoState.comparison).map(([key, result]) => `<p><strong>${key === 'control' ? 'Kontrollversuch' : 'Fremde RP ID'}:</strong> ${escape(result.message)}</p>`).join('')}`;
  }
  return `<section class="panel demo-panel" aria-labelledby="demo-heading">
    <h2 id="demo-heading">WebAuthn direkt ausprobieren</h2>
    <p class="demo-context">Echter WebAuthn-Vorgang im Browser</p>
    <div id="demo-controls">${body}</div>
    <p id="demo-status" role="status">${disabled ? 'Diese Demo benötigt HTTPS oder localhost und einen Browser mit Passkey-Unterstützung.' : escape(demoState.messages[index])}</p>
    <p class="muted demo-footnote">Die Demo legt kein Konto an. Der Passkey kann im Passkey-Anbieter verbleiben und dort gelöscht werden. Die Lernwebsite behält ihre Demo-Daten nur bis zum Neuladen.</p>
    ${details('Externe Demo als Ausweichmöglichkeit', '<div class="actions">' + lessons[index].links.map(link => external(link, true)).join('') + '</div>')}
  </section>`;
}

function demoLogs() {
  const { registration, attempts, attemptCount = 0 } = demoState;
  if (!registration) return '<p>Die Ausgaben erscheinen hier nach der Registrierung.</p>';
  const registrationLog = `REGISTRATION OPTIONS\nchallenge: ${registration.challenge}\nrp.id: ${demoRp()}`;
  const authenticationLogs = attempts.map((entry, i) => `AUTHENTICATION OPTIONS · ${attemptCount - attempts.length + i + 1}\nchallenge: ${entry.challenge}\nrpId: ${demoRp()}\n\nAUTHENTICATION RESPONSE\nresponse.signature: ${entry.signature}`);
  return [registrationLog, ...authenticationLogs].map(log => '<pre>' + escape(log) + '</pre>').join('');
}

function demoBase64Url(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function demoClientData(raw, challenge, type) {
  const client = JSON.parse(new TextDecoder().decode(raw));
  if (client.type !== type || client.challenge !== demoBase64Url(challenge) || client.origin !== location.origin || client.crossOrigin === true) {
    throw Error('Die Browser-Antwort passt nicht zu diesem Vorgang.');
  }
}

async function demoAuthenticatorData(raw, rpId) {
  if (!raw) throw Error('Der Browser liefert keine prüfbaren Authenticator-Daten.');
  const bytes = new Uint8Array(raw);
  const rpHash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rpId)));
  if (bytes.length < 37 || !rpHash.every((byte, i) => bytes[i] === byte) || (bytes[32] & 5) !== 5) {
    throw Error('Die RP-ID oder die lokale Freigabe konnte nicht bestätigt werden.');
  }
  return bytes;
}

async function createDemoCredential(rpId, alias, signal) {
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const result = await navigator.credentials.create({ signal, publicKey:{
    challenge,
    rp:{ id:rpId, name:'WebAuthn & Passkeys · Lerndemo' },
    user:{ id:crypto.getRandomValues(new Uint8Array(16)), name:alias, displayName:alias },
    pubKeyCredParams:[{ type:'public-key', alg:-7 }],
    authenticatorSelection:{ residentKey:'required', userVerification:'required' },
    attestation:'none',
    timeout:60000
  }});
  demoClientData(result.response.clientDataJSON, challenge, 'webauthn.create');
  const publicKey = result.response.getPublicKey?.();
  if (!publicKey) throw Error('Der Browser liefert keinen prüfbaren öffentlichen Schlüssel.');
  await demoAuthenticatorData(result.response.getAuthenticatorData?.(), rpId);
  return {
    id:result.rawId,
    key:await crypto.subtle.importKey('spki', publicKey, {name:'ECDSA', namedCurve:'P-256'}, false, ['verify']),
    challenge:demoBase64Url(challenge).slice(0, 12) + '…'
  };
}

// WebAuthn returns an ASN.1 DER ECDSA signature. Web Crypto expects fixed-width r || s.
function demoSignature(raw) {
  const bytes = new Uint8Array(raw);
  const signature = new Uint8Array(64);
  if (bytes[0] !== 0x30 || bytes[1] !== bytes.length - 2) throw Error('Ungültiges Signaturformat.');
  let offset = 2;
  for (let part = 0; part < 2; part++) {
    const length = bytes[offset + 1];
    const start = offset + 2;
    const end = start + length;
    if (bytes[offset] !== 2 || !length || length > 33 || end > bytes.length || (bytes[start] & 128) || (length === 33 && bytes[start] !== 0)) throw Error('Ungültiges Signaturformat.');
    const integer = bytes.subarray(length === 33 ? start + 1 : start, end);
    signature.set(integer, (part + 1) * 32 - integer.length);
    offset = end;
  }
  if (offset !== bytes.length) throw Error('Ungültiges Signaturformat.');
  return signature;
}

async function authenticateDemo(signal) {
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const result = await navigator.credentials.get({ signal, publicKey:{
    challenge,
    rpId:demoRp(),
    allowCredentials:[{ type:'public-key', id:demoState.credential.id }],
    userVerification:'required',
    timeout:60000
  }});
  if (demoBase64Url(result.rawId) !== demoBase64Url(demoState.credential.id)) throw Error('Der Passkey passt nicht zur Registrierung.');
  const response = result.response;
  demoClientData(response.clientDataJSON, challenge, 'webauthn.get');
  const authData = await demoAuthenticatorData(response.authenticatorData, demoRp());
  const clientHash = new Uint8Array(await crypto.subtle.digest('SHA-256', response.clientDataJSON));
  const signed = new Uint8Array(authData.length + clientHash.length);
  signed.set(authData);
  signed.set(clientHash, authData.length);
  const verified = await crypto.subtle.verify({name:'ECDSA', hash:'SHA-256'}, demoState.credential.key, demoSignature(response.signature), signed);
  if (!verified) throw Error('Die Signatur konnte nicht bestätigt werden.');
  if (signal.aborted) return;
  demoState.attemptCount = (demoState.attemptCount || 0) + 1;
  demoState.attempts = [...demoState.attempts.slice(-1), {
    challenge:demoBase64Url(challenge).slice(0, 12) + '…',
    signature:demoBase64Url(response.signature).slice(0, 12) + '…'
  }];
}

function demoError(error) {
  if (error.name === 'NotAllowedError') return 'Der Vorgang wurde abgebrochen, hat zu lange gedauert oder keine passende Freigabe gefunden.';
  if (error.name === 'SecurityError') return 'Der Browser hat die angeforderte RP-ID für diese Origin abgelehnt (SecurityError).';
  if (error.name === 'NotSupportedError') return 'Dieser Browser oder Authenticator unterstützt die gewählte Demo-Konfiguration nicht.';
  if (error.name === 'Error') return error.message;
  return 'Der Browser konnte den Vorgang nicht abschließen (' + error.name + ').';
}

function cancelDemo() {
  demoOperation?.abort();
  demoOperation = null;
  demoState.busy = false;
}

function resetDemo() {
  cancelDemo();
  Object.assign(demoState, {credential:null, registration:null, attempts:[], attemptCount:0, comparison:{}, messages:{}, alias:''});
}

function initDemo() {
  main.addEventListener('input', event => {
    if (event.target.id === 'demo-alias') demoState.alias = event.target.value;
  });
  main.addEventListener('click', async event => {
    const button = event.target.closest('[data-demo-action]');
    if (!button || demoState.busy) return;
    const action = button.dataset.demoAction;
    const index = exerciseIndex;
    const panel = button.closest('.demo-panel');
    if (action === 'register' && !demoState.alias?.trim()) {
      panel.querySelector('#demo-status').textContent = 'Gib zuerst einen erfundenen Testalias ein.';
      panel.querySelector('#demo-alias').focus();
      return;
    }
    const controller = new AbortController();
    demoOperation = controller;
    demoState.busy = true;
    const buttons = panel.querySelectorAll('[data-demo-action]');
    buttons.forEach(control => { control.disabled = true; });
    panel.querySelector('#demo-status').textContent = 'Warte auf die Rückmeldung des Browsers …';
    let message;
    try {
      if (action === 'authenticate') {
        await authenticateDemo(controller.signal);
        message = 'Anmeldung bestätigt. Die Demo hat die Signatur lokal geprüft.';
      } else {
        const rpId = action === 'foreign' ? 'example.org' : demoRp();
        const alias = action === 'register' ? demoState.alias.trim() : 'rp-vergleich';
        const credential = await createDemoCredential(rpId, alias, controller.signal);
        if (controller.signal.aborted) return;
        if (action === 'register') {
          demoState.credential = credential;
          demoState.registration = { challenge:credential.challenge };
          demoState.attempts = [];
          demoState.attemptCount = 0;
          message = 'Passkey registriert. Die Demo hat den öffentlichen Schlüssel für diese Sitzung übernommen.';
        } else {
          demoState.comparison[action] = {ok:true, message:'Registrierung erfolgreich.'};
          if (action === 'control') delete demoState.comparison.foreign;
        }
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      if (action === 'control' || action === 'foreign') {
        demoState.comparison[action] = {ok:false, message:demoError(error)};
        if (action === 'control') delete demoState.comparison.foreign;
      } else message = demoError(error);
    } finally {
      if (demoOperation === controller) cancelDemo();
    }
    if (!panel.isConnected) return;
    demoState.messages[index] = message || '';
    const updated = document.createElement('template');
    updated.innerHTML = demoPanel(index);
    const replacement = updated.content.firstElementChild;
    panel.querySelector('#demo-controls').replaceWith(replacement.querySelector('#demo-controls'));
    panel.querySelector('#demo-status').textContent = demoState.messages[index];
    const focus = panel.querySelector('[data-demo-action="' + action + '"]:not(:disabled)') || panel.querySelector('[data-demo-action]:not(:disabled)');
    focus?.focus({preventScroll:true});
  });
}
