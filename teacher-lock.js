const encryptedTeacherKey = 'passkey-seminar-teacher-encrypted-v1';
const legacyTeacherKey = 'passkey-seminar-teacher-v1';
let teacherSession;
let teacherWrites = Promise.resolve();

const vaultBytes = base64 => Uint8Array.from(atob(base64), char => char.charCodeAt(0));
const vaultBase64 = bytes => {
  const view = new Uint8Array(bytes);
  const chunks = [];
  for (let offset = 0; offset < view.length; offset += 16384) {
    chunks.push(String.fromCharCode(...view.subarray(offset, offset + 16384)));
  }
  return btoa(chunks.join(''));
};

async function deriveTeacherKey(password) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({
    name:'PBKDF2', hash:'SHA-256', salt:vaultBytes(teacherVault.salt), iterations:600000
  }, material, {name:'AES-GCM',length:256}, false, ['encrypt','decrypt']);
}

async function decryptTeacher(key, payload) {
  return crypto.subtle.decrypt({name:'AES-GCM', iv:vaultBytes(payload.iv)}, key, vaultBytes(payload.data));
}

function saveTeacherRecords(key, records) {
  const snapshot = new TextEncoder().encode(JSON.stringify(records));
  const writing = teacherWrites.then(async () => {
    try {
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = await crypto.subtle.encrypt({name:'AES-GCM',iv}, key, snapshot);
      localStorage.setItem(encryptedTeacherKey, JSON.stringify({iv:vaultBase64(iv),data:vaultBase64(data)}));
      localStorage.removeItem(legacyTeacherKey);
      return true;
    } catch {
      return false;
    }
  });
  teacherWrites = writing;
  return writing;
}

async function loadTeacherRecords(key) {
  await teacherWrites;
  let stored;
  let legacy;
  try {
    stored = localStorage.getItem(encryptedTeacherKey);
    legacy = localStorage.getItem(legacyTeacherKey);
  } catch {
    return [];
  }
  if (stored) {
    const bytes = await decryptTeacher(key, JSON.parse(stored));
    return JSON.parse(new TextDecoder().decode(bytes));
  }
  if (!legacy) return [];
  const records = JSON.parse(legacy);
  if (!await saveTeacherRecords(key, records)) {
    throw Error('Die vorhandenen Daten konnten nicht verschlüsselt gespeichert werden.');
  }
  return records;
}

function loadTeacherModule(code) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(new Blob([code], {type:'text/javascript'}));
    const script = document.createElement('script');
    const finish = () => {
      script.remove();
      URL.revokeObjectURL(url);
    };
    script.onload = () => {
      const activate = globalThis.activateTeacher;
      delete globalThis.activateTeacher;
      finish();
      if (typeof activate !== 'function') reject(Error('Die Lehrendenansicht konnte nicht geladen werden.'));
      else resolve(activate);
    };
    script.onerror = () => {
      finish();
      reject(Error('Die Lehrendenansicht konnte nicht geladen werden.'));
    };
    script.src = url;
    document.head.append(script);
  });
}

function teacherRoute(view = 'knowledge') {
  if (teacherSession) return teacherSession.view(view);
  return heading('Lehrendenansicht', 'Lehrendenansicht entsperren', 'Gib das Passwort ein, um Ergebnisse zu importieren und auszuwerten.')
    + `<form id="teacher-unlock" class="panel reading">
      <label class="field"><span>Passwort</span><input type="password" name="password" autocomplete="current-password" maxlength="256" required></label>
      <button class="button primary" type="submit">Entsperren</button>
      <p class="form-message" role="status"></p>
    </form>`;
}

function closeTeacherSession() {
  teacherSession?.controller.abort();
  teacherSession = undefined;
}

function initTeacherLock() {
  main.addEventListener('submit', async event => {
    const form = event.target;
    if (form.id !== 'teacher-unlock') return;
    event.preventDefault();
    const status = form.querySelector('[role=status]');
    if (!window.isSecureContext || !crypto.subtle) {
      status.textContent = 'Öffne die Lehrendenansicht über HTTPS oder localhost.';
      return;
    }
    const button = form.querySelector('button');
    if (button.disabled) return;
    button.disabled = true;
    const input = form.elements.password;
    status.textContent = 'Lehrendenansicht wird entsperrt …';
    let key;
    let code;
    try {
      key = await deriveTeacherKey(input.value);
      code = await decryptTeacher(key, teacherVault);
    } catch {
      status.textContent = 'Das Passwort ist falsch. Versuche es erneut.';
      input.select();
      input.focus();
    } finally {
      button.disabled = false;
    }
    if (!code || !form.isConnected) return;
    button.disabled = true;
    input.value = '';
    try {
      const records = await loadTeacherRecords(key);
      const activate = await loadTeacherModule(code);
      if (!form.isConnected) return;
      const controller = new AbortController();
      const view = activate({records, saveRecords:records => saveTeacherRecords(key, records), signal:controller.signal});
      teacherSession = {controller,view};
      render(false);
      main.focus();
    } catch (error) {
      status.textContent = error.message || 'Die gespeicherten Lehrendendaten konnten nicht geöffnet werden.';
      button.disabled = false;
    }
  });
  main.addEventListener('click', event => {
    if (!event.target.closest('[data-teacher-lock]')) return;
    closeTeacherSession();
    render(false);
    main.querySelector('#teacher-unlock input').focus();
  });
  window.addEventListener('pagehide', () => {
    if (!teacherSession) return;
    closeTeacherSession();
    render(false);
  });
}
