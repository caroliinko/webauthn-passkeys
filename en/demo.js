const demoState = { credential:null, registration:null, attempts:[], comparison:{}, messages:{}, busy:false };
let demoOperation;
const demoRp = () => location.hostname;

function demoPanel(index) {
  const hasCredential = !!demoState.credential;
  const disabled = !isSecureContext || !window.PublicKeyCredential || !demoRp();
  const button = (action, label, active = true) => `<button type="button" class="button ${action === 'foreign' ? '' : 'primary'}" data-demo-action="${action}"${disabled || !active || demoState.busy ? ' disabled' : ''}>${label}</button>`;
  const alias = `<label class="field"><span>Made-up test alias</span><input id="demo-alias" maxlength="24" autocomplete="off" placeholder="e.g. seminar-fox" value="${escape(demoState.alias)}"></label>`;
  let body;
  if (index === 0) {
    body = `${alias}<p>The demo requires a discoverable credential and local approval.</p>
      <div class="actions">${button('register', 'Create passkey')} ${button('authenticate', 'Sign in', hasCredential)}</div>
      <p>${hasCredential ? 'A demo passkey is registered for this session.' : 'Create a demo passkey first.'}</p>`;
  } else if (index === 1) {
    body = `${hasCredential ? '' : alias}
      <p>Compare the output from two successful sign-ins. The demo shows shortened values from real browser operations.</p>
      <div class="actions">${hasCredential ? button('authenticate', 'Sign in and view data') : button('register', 'Create demo passkey')}</div>
      <div id="demo-logs">${demoLogs()}</div>`;
  } else {
    body = `<p>The origin of this learning site is <code>${escape(location.origin)}</code>. The control RP ID is <code>${escape(demoRp())}</code>.</p>
      <div class="actions">${button('control', 'Register control attempt')}
      ${button('foreign', 'Register with example.org', !!demoState.comparison.control?.ok)}</div>
      ${Object.entries(demoState.comparison).map(([key, result]) => `<p><strong>${key === 'control' ? 'Control attempt' : 'Unrelated RP ID'}:</strong> ${escape(result.message)}</p>`).join('')}`;
  }
  return `<section class="panel demo-panel" aria-labelledby="demo-heading">
    <h2 id="demo-heading">Try WebAuthn here</h2>
    <p class="demo-context">Live WebAuthn exchange in your browser</p>
    <div id="demo-controls">${body}</div>
    <p id="demo-status" role="status">${disabled ? 'This demo requires HTTPS or localhost and a browser that supports passkeys.' : escape(demoState.messages[index])}</p>
    <p class="muted demo-footnote">The demo does not create an account. The passkey may remain with your passkey provider, where you can delete it. The learning site keeps its demo data only until you reload.</p>
    ${details('Use an external demo instead', '<div class="actions">' + lessons[index].links.map(link => external(link, true)).join('') + '</div>')}
  </section>`;
}

function demoLogs() {
  const { registration, attempts, attemptCount = 0 } = demoState;
  if (!registration) return '<p>Output appears here after registration.</p>';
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
    throw Error('The browser response does not match this operation.');
  }
}

async function demoAuthenticatorData(raw, rpId) {
  if (!raw) throw Error('The browser did not provide verifiable authenticator data.');
  const bytes = new Uint8Array(raw);
  const rpHash = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(rpId)));
  if (bytes.length < 37 || !rpHash.every((byte, i) => bytes[i] === byte) || (bytes[32] & 5) !== 5) {
    throw Error('The RP ID or local approval could not be verified.');
  }
  return bytes;
}

async function createDemoCredential(rpId, alias, signal) {
  const challenge = crypto.getRandomValues(new Uint8Array(32));
  const result = await navigator.credentials.create({ signal, publicKey:{
    challenge,
    rp:{ id:rpId, name:'WebAuthn & Passkeys · Learning demo' },
    user:{ id:crypto.getRandomValues(new Uint8Array(16)), name:alias, displayName:alias },
    pubKeyCredParams:[{ type:'public-key', alg:-7 }],
    authenticatorSelection:{ residentKey:'required', userVerification:'required' },
    attestation:'none',
    timeout:60000
  }});
  demoClientData(result.response.clientDataJSON, challenge, 'webauthn.create');
  const publicKey = result.response.getPublicKey?.();
  if (!publicKey) throw Error('The browser did not provide a verifiable public key.');
  await demoAuthenticatorData(result.response.getAuthenticatorData?.(), rpId);
  return {
    id:result.rawId,
    key:await crypto.subtle.importKey('spki', publicKey, {name:'ECDSA', namedCurve:'P-256'}, false, ['verify']),
    challenge:demoBase64Url(challenge).slice(0, 12) + '…'
  };
}

// WebAuthn returns an ASN.1 DER ECDSA signature. Web Crypto expects fixed-width r || s.
function demoSignaturee(raw) {
  const bytes = new Uint8Array(raw);
  const signature = new Uint8Array(64);
  if (bytes[0] !== 0x30 || bytes[1] !== bytes.length - 2) throw Error('Invalid signature format.');
  let offset = 2;
  for (let part = 0; part < 2; part++) {
    const length = bytes[offset + 1];
    const start = offset + 2;
    const end = start + length;
    if (bytes[offset] !== 2 || !length || length > 33 || end > bytes.length || (bytes[start] & 128) || (length === 33 && bytes[start] !== 0)) throw Error('Invalid signature format.');
    const integer = bytes.subarray(length === 33 ? start + 1 : start, end);
    signature.set(integer, (part + 1) * 32 - integer.length);
    offset = end;
  }
  if (offset !== bytes.length) throw Error('Invalid signature format.');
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
  if (demoBase64Url(result.rawId) !== demoBase64Url(demoState.credential.id)) throw Error('The passkey does not match the registration.');
  const response = result.response;
  demoClientData(response.clientDataJSON, challenge, 'webauthn.get');
  const authData = await demoAuthenticatorData(response.authenticatorData, demoRp());
  const clientHash = new Uint8Array(await crypto.subtle.digest('SHA-256', response.clientDataJSON));
  const signed = new Uint8Array(authData.length + clientHash.length);
  signed.set(authData);
  signed.set(clientHash, authData.length);
  const verified = await crypto.subtle.verify({name:'ECDSA', hash:'SHA-256'}, demoState.credential.key, demoSignaturee(response.signature), signed);
  if (!verified) throw Error('The signature could not be verified.');
  if (signal.aborted) return;
  demoState.attemptCount = (demoState.attemptCount || 0) + 1;
  demoState.attempts = [...demoState.attempts.slice(-1), {
    challenge:demoBase64Url(challenge).slice(0, 12) + '…',
    signature:demoBase64Url(response.signature).slice(0, 12) + '…'
  }];
}

function demoError(error) {
  if (error.name === 'NotAllowedError') return 'The operation was canceled, timed out or did not receive a suitable approval.';
  if (error.name === 'SecurityError') return 'The browser rejected the requested RP ID for this origin (SecurityError).';
  if (error.name === 'NotSupportedError') return 'This browser or authenticator does not support the demo configuration.';
  if (error.name === 'Error') return error.message;
  return 'The browser could not complete the operation (' + error.name + ').';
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
      panel.querySelector('#demo-status').textContent = 'Enter a made-up test alias first.';
      panel.querySelector('#demo-alias').focus();
      return;
    }
    const controller = new AbortController();
    demoOperation = controller;
    demoState.busy = true;
    const buttons = panel.querySelectorAll('[data-demo-action]');
    buttons.forEach(control => { control.disabled = true; });
    panel.querySelector('#demo-status').textContent = 'Waiting for the browser to respond …';
    let message;
    try {
      if (action === 'authenticate') {
        await authenticateDemo(controller.signal);
        message = 'Sign-in confirmed. The demo verified the signature locally.';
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
          message = 'Passkey registered. The demo has stored its public key for this session.';
        } else {
          demoState.comparison[action] = {ok:true, message:'Registration successful.'};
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
