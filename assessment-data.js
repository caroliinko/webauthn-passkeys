const keyRoles = ['Erzeugt den kryptografischen Nachweis.', 'Ermöglicht dem Dienst, den Nachweis zu prüfen.'];
const loginMeanings = [
  'Frischer Zufallswert, der den Nachweis an einen konkreten Vorgang bindet.',
  'Bezeichnet den Geltungsbereich des Credentials.',
  'Enthält die Signatur als Bestandteil des kryptografischen Nachweises.'
];

const knowledgeTasks = [
  {
    title: 'Zwei Schlüssel, zwei Aufgaben', match: true,
    items: [
      {id:'private', label:'Privater Schlüssel', options:keyRoles, correct:0, term:'Privater Schlüssel', why:'Der private Schlüssel bleibt beim Authenticator beziehungsweise im Passkey-System und erzeugt den Nachweis.'},
      {id:'public', label:'Öffentlicher Schlüssel', options:keyRoles, correct:1, term:'Öffentlicher Schlüssel', why:'Der Dienst prüft den Nachweis mit dem öffentlichen Schlüssel.'}
    ]
  },
  {
    title: 'Reicht der öffentliche Schlüssel?',
    items: [{id:'publicAlone', label:'Eine andere Person kennt den öffentlichen Schlüssel deines Credentials. Kann sie sich allein damit als du anmelden?', correct:1, term:'Öffentlicher Schlüssel',
      options:['Ja, denn beide Schlüssel ermöglichen die Anmeldung.', 'Nein, für einen gültigen neuen Nachweis fehlt der passende private Schlüssel.', 'Ja, sobald sie zusätzlich deinen Benutzernamen kennt.'],
      why:'Der öffentliche Schlüssel dient der Prüfung. Er ermöglicht allein nicht, einen gültigen neuen Nachweis zu erzeugen.'}]
  },
  {
    title: 'Welche Rolle haben PIN und Biometrie?',
    items: [{id:'verification', label:'Wozu dienen Geräte-PIN oder Biometrie bei einer Passkey-Anmeldung?', correct:0, term:'Lokale Freigabe',
      options:['Sie geben die Verwendung des Passkeys lokal frei.', 'Sie werden als Passwort an den Dienst übertragen.', 'Sie ersetzen den öffentlichen Schlüssel des Dienstes.'],
      why:'Die Freigabe erfolgt lokal. Der Dienst prüft anschließend einen kryptografischen Nachweis.'}]
  },
  {
    title: 'Eine fremde RP ID',
    context:'Eine Seite unter https://www.webauthn.me fordert eine Registrierung für die RP ID example.org an. Zwischen diesen Domains ist keine besondere Autorisierung eingerichtet.',
    items: [{id:'foreignRp', label:'Welches Verhalten erwartest du?', correct:0, term:'RP ID',
      options:['Der Browser lehnt die nicht autorisierte RP ID ab.', 'Der Browser registriert das Credential für jede beliebige Domain.', 'Der Browser ersetzt die fremde RP ID automatisch durch die aktuelle Domain.'],
      why:'Der Browser prüft, ob die aufrufende Website für die angeforderte RP ID autorisiert ist. Zusätzlich muss der Dienst die vorgesehenen serverseitigen Prüfungen durchführen.'}]
  },
  {
    title: 'Die Daten einer Anmeldung verstehen', match: true,
    items: [
      {id:'challenge', label:'challenge', options:loginMeanings, correct:0, term:'Challenge', why:'Die Challenge gehört zum aktuellen Vorgang. Ein alter Nachweis passt deshalb nicht zu einer neuen Challenge.'},
      {id:'rpId', label:'rpId', options:loginMeanings, correct:1, term:'RP ID', why:'Die RP ID bestimmt, für welchen Dienst das Credential verwendet werden darf.'},
      {id:'signature', label:'response.signature', options:loginMeanings, correct:2, term:'Signatur', why:'Der Authenticator erzeugt die Signatur mit dem privaten Schlüssel. Der Dienst prüft sie mit dem hinterlegten öffentlichen Schlüssel.'}
    ]
  }
];
const knowledgeItems = knowledgeTasks.flatMap(task => task.items);

const transferCases = [
  {
    id:'lossA', title:'Fall A · Synchronisierte Kopie',
    question:'Dein Smartphone ist verloren. Ein synchronisierter Passkey ist auf deinem weiterhin zugänglichen Laptop verfügbar. Wie kannst du dich anmelden und welche Voraussetzung muss erfüllt sein?',
    criteria:['Die verfügbare Passkey-Kopie auf dem Laptop verwenden.', 'Die lokale Freigabe muss möglich sein.']
  },
  {
    id:'lossB', title:'Fall B · Einziger gerätegebundener Passkey',
    question:'Dein einziger gerätegebundener Passkey ist verloren. Es gibt keinen weiteren registrierten Authenticator. Welcher Zugangsweg kommt infrage und wovon hängt er ab?',
    criteria:['Einen vorbereiteten Alternativzugang oder die Kontowiederherstellung des Dienstes nutzen.', 'Der Dienst muss den Weg anbieten und die erforderlichen Nachweise müssen erbracht werden können.']
  }
];

const agreement = ['1 = trifft gar nicht zu', '2 = trifft eher nicht zu', '3 = teils/teils', '4 = trifft eher zu', '5 = trifft vollständig zu', 'Kann ich nicht beurteilen'];
const surveyItems = [
  {id:'overall', title:'Gesamtbewertung', question:'Wie gut hat dir die Veranstaltung insgesamt gefallen?', options:['1 = überhaupt nicht gut', '2 = eher nicht gut', '3 = teils/teils', '4 = gut', '5 = sehr gut', 'Keine Angabe']},
  {id:'clarity', title:'Verständlichkeit', question:'Die Erklärungen waren für mich verständlich.', options:agreement},
  {id:'instructions', title:'Aufgabenstellung', question:'Ich wusste bei den Übungen, was ich tun sollte.', options:agreement},
  {id:'support', title:'Lernunterstützung', question:'Die Übungen haben mir geholfen, die Funktionsweise von WebAuthn und Passkeys zu verstehen.', options:agreement},
  {id:'difficulty', title:'Schwierigkeit', question:'Wie schwierig waren die Übungen für dich?', options:['Viel zu leicht', 'Eher zu leicht', 'Passend', 'Eher zu schwierig', 'Viel zu schwierig', 'Nicht bearbeitet']},
  {id:'pace', title:'Tempo', question:'Wie hast du das Tempo der Veranstaltung erlebt?', options:['Viel zu langsam', 'Eher zu langsam', 'Passend', 'Eher zu schnell', 'Viel zu schnell']},
  {id:'technical', title:'Technische Schwierigkeiten', question:'Wie stark haben technische Schwierigkeiten deine Bearbeitung beeinträchtigt?', options:['Gar nicht', 'Etwas', 'Stark', 'Ich habe die technischen Versuche nicht durchgeführt']},
  {id:'helpful', title:'Besonders hilfreiche Bestandteile', question:'Was hat dir beim Verstehen besonders geholfen?', multiple:true, options:['Die kurzen Erklärungen', 'Die Demonstration', 'Das eigene Ausprobieren', null, 'Die Untersuchung der Daten', 'Die Fallaufgabe zum Geräteverlust', 'Das Glossar und die Hilfestellungen', 'Etwas anderes']}
];

const surveyText = [
  {id:'technicalText', question:'Was hat nicht funktioniert?'},
  {id:'helpfulText', question:'Was hat dir außerdem geholfen?'},
  {id:'keep', question:'Was sollte bei einer nächsten Durchführung unbedingt beibehalten werden?'},
  {id:'improve', question:'Was sollte konkret verbessert werden?'},
  {id:'open', question:'Welche Frage zum Thema ist für dich noch offen?'}
];

const assessmentSchema = 'webauthn-seminar-2026-27-v1';
const transferPending = 'Offene Transferaufgabe: Bewertung ausstehend.';
const assessmentHandoff = 'Die Datei muss noch über den im Kurs vereinbarten Weg abgegeben werden.';
const closedScore = answers => knowledgeItems.filter(item => answers[item.id] === item.correct).length;
