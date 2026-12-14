const keyRoles = ['Generates the cryptographic proof.', 'Lets the service verify the proof.'];
const loginMeanings = [
  'A fresh random value that binds the proof to a specific operation.',
  'Identifies the scope of the credential.',
  'Contains the signature as part of the cryptographic proof.'
];

const knowledgeTasks = [
  {
    title: 'Two keys, two roles', match: true,
    items: [
      {id:'private', label:'Private key', options:keyRoles, correct:0, term:'Private key', why:'The private key stays with the authenticator or within the passkey system and generates the proof.'},
      {id:'public', label:'Public key', options:keyRoles, correct:1, term:'Public key', why:'The service verifies the proof using the public key.'}
    ]
  },
  {
    title: 'Is the public key enough?',
    items: [{id:'publicAlone', label:'Someone else knows the public key of your credential. Can they use it alone to sign in as you?', correct:1, term:'Public key',
      options:['Yes. Either key can be used to sign in.', 'No. A valid new proof requires the matching private key.', 'Yes, if they also know your username.'],
      why:'The public key verifies the proof. It cannot generate a valid new proof on its own.'}]
  },
  {
    title: 'What is the role of PINs and biometrics?',
    items: [{id:'verification', label:'What are a device PIN or biometrics used for during passkey sign-in?', correct:0, term:'Local approval',
      options:['They approve use of the passkey locally.', 'They are sent to the service as a password.', 'They replace the public key stored by the service.'],
      why:'Approval happens locally. The service then verifies a cryptographic proof.'}]
  },
  {
    title: 'An unrelated RP ID',
    context:'A page at https://www.webauthn.me requests registration for the RP ID example.org. No special authorization exists between these domains.',
    items: [{id:'foreignRp', label:'What do you expect to happen?', correct:0, term:'RP ID',
      options:['The browser rejects the unauthorized RP ID.', 'The browser registers the credential for any domain.', 'The browser automatically replaces the unrelated RP ID with the current domain.'],
      why:'The browser checks whether the calling site is authorized for the requested RP ID. The service also needs to perform the required server-side checks.'}]
  },
  {
    title: 'Understand the sign-in data', match: true,
    items: [
      {id:'challenge', label:'challenge', options:loginMeanings, correct:0, term:'Challenge', why:'The challenge belongs to the current operation. An old proof therefore will not match a new challenge.'},
      {id:'rpId', label:'rpId', options:loginMeanings, correct:1, term:'RP ID', why:'The RP ID determines the scope in which the credential can be used.'},
      {id:'signature', label:'response.signature', options:loginMeanings, correct:2, term:'Signature', why:'The authenticator creates the signature with the private key. The service verifies it using the registered public key.'}
    ]
  }
];
const knowledgeItems = knowledgeTasks.flatMap(task => task.items);

const transferCases = [
  {
    id:'lossA', title:'Case A · Synced copy',
    question:'You have lost your phone. A synced passkey is available on your laptop. How can you sign in, and what condition needs to be met?',
    criteria:['Use the copy of the passkey on the laptop.', 'You must be able to approve use locally.']
  },
  {
    id:'lossB', title:'Case B · Only device-bound passkey',
    question:'You have lost your only device-bound passkey and have no other registered authenticator. How might you regain access, and what does that option depend on?',
    criteria:['Use a previously configured backup method or the account recovery process.', 'The service must offer the option, and you must be able to provide any required evidence.']
  }
];

const agreement = ['1 = strongly disagree', '2 = somewhat disagree', '3 = neither', '4 = somewhat agree', '5 = strongly agree', 'Cannot assess'];
const surveyItems = [
  {id:'overall', title:'Overall rating', question:'How much did you like the session overall?', options:['1 = not at all', '2 = not much', '3 = neither', '4 = liked it', '5 = liked it very much', 'Prefer not to answer']},
  {id:'clarity', title:'Clarity', question:'The explanations were clear to me.', options:agreement},
  {id:'instructions', title:'Instructions', question:'I knew what to do in the exercises.', options:agreement},
  {id:'support', title:'Learning support', question:'The exercises helped me understand how WebAuthn and passkeys work.', options:agreement},
  {id:'difficulty', title:'Difficulty', question:'How difficult were the exercises for you?', options:['Far too easy', 'A little too easy', 'About right', 'A little too difficult', 'Far too difficult', 'Did not attempt']},
  {id:'pace', title:'Pace', question:'How was the pace of the session for you?', options:['Far too slow', 'A little too slow', 'About right', 'A little too fast', 'Far too fast']},
  {id:'technical', title:'Technical difficulties', question:'How much did technical difficulties affect your work?', options:['Not at all', 'Somewhat', 'A lot', 'I did not run the technical demos']},
  {id:'helpful', title:'Most helpful parts', question:'What helped you understand the topic most?', multiple:true, options:['The short explanations', 'The demonstration', 'Trying it myself', null, 'Inspecting the data', 'The device loss case', 'The glossary and hints', 'Something else']}
];

const surveyText = [
  {id:'technicalText', question:'What did not work?'},
  {id:'helpfulText', question:'What else helped you?'},
  {id:'keep', question:'What should definitely be kept for the next session?'},
  {id:'improve', question:'What specifically should be improved?'},
  {id:'open', question:'What question about the topic remains open for you?'}
];

const assessmentSchema = 'webauthn-seminar-2026-27-v1';
const transferPending = 'Written application task: grading pending.';
const assessmentHandoff = 'Submit the file using the method agreed in the course.';
const closedScore = answers => knowledgeItems.filter(item => answers[item.id] === item.correct).length;
