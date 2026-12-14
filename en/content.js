const terms = {
  'WebAuthn': 'A standard browser API for registering and using public-key credentials.',
  'Passkey': 'A FIDO credential for passwordless sign-in. Passkeys can be synced or device-bound.',
  'Credential': 'A registered proof of authorization. It includes a key pair and an ID the service uses to find the matching record.',
  'Service / relying party': 'The application you sign in to. It stores the public key alongside the credential ID and its associated account.',
  'Authenticator': 'Creates and uses the private key. It may be built into a device or provided by a security key.',
  'Private key': 'It generates the cryptographic proof. The service does not receive it during sign-in.',
  'Public key': 'The service uses this key to verify the cryptographic proof.',
  'Challenge': 'A fresh random value from the service that binds the proof to a specific operation.',
  'Signature': 'A cryptographic proof generated with the private key. The service can verify it with the matching public key.',
  'Origin': 'The origin of a web application consists of the scheme, host and, where applicable, port.',
  'RP ID': 'The domain that defines the scope of a credential. It must be authorized for the calling origin.',
  'FIDO2 and CTAP': 'FIDO2 combines WebAuthn and CTAP. CTAP describes communication between the client and the authenticator.',
  'Passkey provider': 'Manages passkeys and may support secure synchronization.',
  'Local approval': 'You approve use on the authenticator, for example with a PIN or biometrics. The service does not receive your biometric information as a sign-in secret.',
  'Synced or device-bound': 'Synced passkeys may be available on several authorized devices in the same passkey system. Device-bound passkeys remain tied to their authenticator.',
  'Single Sign-On': 'With single sign-on, one sign-in grants access to several applications. Using the same WebAuthn standards does not create shared accounts or single sign-on across services.',
  'Discoverable Credential': 'The authenticator can find the credential based on the service. This lets you start signing in without first entering a username.',
  'User Verification': 'The authenticator verifies locally that you are allowed to use the credential, for example through a device PIN or biometrics.',
  'Browser console': 'A section of the developer tools where a website can display diagnostic output.'
};

const lessons = [
  {
    title: 'Create and use a passkey', short: 'Try a passkey',
    teaser: 'Register a passkey and use it to sign in.',
    goal: 'Learn how to register a passkey and use it to sign in.',
    impulse: 'Registration creates a key pair. During sign-in, the [[Private key|private key]] generates a proof that the service verifies with the [[Public key|public key]].',
    steps: [
      'First, think about how your device might ask you to approve the passkey, for example with a PIN or fingerprint. Write down what you expect under “My prediction”.',
      'In the demo, enter a made-up name in the “Made-up test alias” field, for example seminar-fox.',
      'Click “Create passkey” and follow the prompt on your device. Wait for the registration confirmation.',
      'Click “Sign in” and follow the prompt on your device again.',
      'Under “Your attempt”, record whether registration and sign-in succeeded. Notice how the device asks you to approve the request.',
      'Explain in your own words what your device and the service do during sign-in. Then complete the knowledge check.'
    ],
    links: [['https://webauthn.io/', 'Open WebAuthn demo'], ['https://tools.passkeys.dev/', 'Alternative demo']],
    prompts: ['How do you expect to approve registration and sign-in?', 'What happens to the two keys during setup? After you approve sign-in, what does your device generate, and what does the service verify?', 'Why do the private key, PIN, and biometric data stay with the device or passkey system? How can the service still verify sign-in?'],
    hint: 'The approval prompt may differ by device. If the integrated demo does not work, try an external demo or use the sample log. In WebAuthn.io, open Advanced Settings and set both Discoverable Credential and User Verification to Required.',
    match: {
      rows: ['Private key', 'Public key', 'PIN/biometrics'],
      options: ['Approve use locally', 'Verify the proof at the service', 'Generate the proof'],
      correct: [2, 1, 0],
      explanations: ['The private key generates the proof.', 'The service verifies the proof with the public key.', 'A PIN or biometrics approve use locally.']
    }
  },
  {
    title: 'Inspect the challenge and signature', short: 'Compare proofs',
    teaser: 'Compare two sign-ins and identify the key fields.',
    goal: 'Learn to identify and explain relevant fields in a WebAuthn request and response.',
    impulse: 'The service generates a fresh [[Challenge|challenge]] for each sign-in. The [[Signature|signature]] binds the proof to that challenge indirectly through the client data.',
    steps: [
      'Under “My prediction”, write down which values might stay the same and which might change between two sign-ins.',
      'Use the passkey from exercise 1. If the demo offers “Create demo passkey”, enter a made-up test alias and create one first.',
      'Click “Sign in and view data”, approve the request and repeat. The demo displays two entries under AUTHENTICATION OPTIONS.',
      'Find the challenge line in both entries. Under “Find the fields”, enter a short excerpt from each value. Enter the RP ID as well and say where you found response.signature.',
      'Compare what stayed the same and what changed. Explain the process under “Your answers”, then match the fields in the knowledge check.'
    ],
    links: [['https://webauthn.io/', 'Open WebAuthn demo']],
    prompts: ['Which values should change between sign-ins? What do you expect for the RP ID?', 'Who generates the challenge, when is the signature created, and what does the service do with the response? Refer to both demo outputs.', 'Why does each sign-in attempt need a new challenge even though the RP ID stays the same? What would happen if an old signed response were submitted again?'],
    hint: 'The integrated demo displays the fields directly. For the external demo, open the Chrome browser console with ⌘ + ⌥ + J (macOS) or Ctrl + Shift + J (Windows). You can also use the synthetic sample data. Finding the signature field shows its role in the process. The integrated demo verifies the signature locally before showing it.',
    match: {
      rows: ['Which field identifies the service?', 'Which field ensures the proof belongs to a fresh request?', 'Which field contains the signature?'],
      options: ['challenge', 'response.signature', 'rpId (during registration: rp.id)'],
      correct: [2, 0, 1],
      explanations: ['rpId specifies the scope of the service.', 'challenge binds the proof to the current operation.', 'response.signature contains the signature in the sign-in response.']
    }
  },
  {
    title: 'An unrelated RP ID', short: 'Understand domain binding',
    teaser: 'Test how the browser responds to a different RP ID.',
    goal: 'Use a controlled comparison to explore how a credential is bound to a service.',
    impulse: 'The [[RP ID]] must be authorized for the calling [[Origin|origin]]. For this comparison, the learning site and example.org have no special authorization in place.',
    steps: [
      'Click “Register control attempt” and approve the prompt. Under “Compare the attempts”, select whether registration with the site RP ID succeeded.',
      'Predict what will happen when the demo switches to example.org. Write down your prediction before you start the second attempt.',
      'Click “Register with example.org”. Under “Compare the attempts”, record the outcome of the second attempt.',
      'Compare both outcomes and use them to explain the process under “Your answers”. If the control attempt failed, note what remains unclear and use the domain example if needed.'
    ],
    links: [['https://www.webauthn.me/debugger', 'Open WebAuthn debugger']],
    prompts: ['What do you expect after changing the RP ID, and why?', 'What does the browser compare when you try to register a credential? Describe the check with the site RP ID and with example.org.', 'Why does WebAuthn require the calling site to be authorized to use the RP ID? What does that check protect against?'],
    hint: 'If the control attempt succeeds and the second attempt shows SecurityError, the browser rejected the unrelated RP ID as expected. A timeout alone does not explain why the browser ended the operation. In the external debugger, the control RP ID is webauthn.me.',
  },
  {
    title: 'Lost your device. Can you still get in?', short: 'Design recovery flows',
    teaser: 'Design a way to regain access after device loss or a change of provider.',
    goal: 'Explain a way to regain access in a digital ecosystem and what has to be in place for it to work.',
    impulse: 'Access depends on the service and the passkey system. The [[Passkey provider|passkey provider]] may make a synced copy available. The service decides which additional sign-in and recovery options it offers.',
    steps: [
      'Choose a case next to the instructions. Under “My prediction”, note how you think the person might regain access.',
      'Under “Who is involved?”, select the participants in your recovery flow, such as the account holder or the service.',
      'Select a step in the recovery flow editor and click “Add step”. Add the remaining steps in the order the person would take them. Use the arrows to reorder them.',
      'Walk through your recovery flow and consider where access might fail.',
      'Under “Your answers”, explain what happens behind the scenes in your chosen recovery flow and why it works under those conditions.'
    ],
    prompts: ['Which way of regaining access might work in your case?', 'Describe your chosen recovery flow. What do the device, service and, if relevant, passkey provider do? Where does the proof used to regain access come from?', 'Why does your recovery flow work in this case? Name a prerequisite and explain what would fail without it.'],
    hint: 'Start with the access option that is still available. Work out who provides it and what local approval or recovery evidence is required.'
  }
];

const cases = {
  A: {label:'Device-bound passkey lost', description:'The only device-bound passkey is lost. No second authenticator is available.'},
  B: {label:'Second device available', description:'The passkey is synced and a second device is accessible.'},
  C: {label:'Switch passkey providers', description:'The original device is still available. Do not assume the passkey transfers automatically.'}
};

const actors = ['Account holder', 'Service / relying party', 'Current passkey provider', 'New passkey provider', 'Second device / authenticator', 'Service support'];
const flowOptions = ['Sign in with the current passkey', 'Find a synced copy', 'Approve use locally', 'Use a previously configured backup method', 'Start account recovery with the service', 'Verify your identity for recovery', 'Register an additional passkey', 'Test sign-in on the new device'];

const legacyQuiz = [
  'Why is the public key alone insufficient for sign-in?',
  'What should happen with an unauthorized RP ID, and why?',
  'Device loss: How can you regain access with and without another passkey copy? Give one option and explain its prerequisite in each case.'
];

const logtoSource = ['https://blog.logto.io/web-authn-and-passkey-101', 'Logto · WebAuthn and Passkey 101'];

const sources = [
  ['https://www.w3.org/TR/webauthn-3/', 'W3C · WebAuthn Level 3'],
  ['https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API', 'MDN · Web Authentication API'],
  ['https://fidoalliance.org/passkeys/', 'FIDO Alliance · Passkeys'],
  ['https://developer.chrome.com/docs/devtools/webauthn/', 'Chrome DevTools · WebAuthn'],
  logtoSource
];
