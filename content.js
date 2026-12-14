const terms = {
  'WebAuthn': 'Eine standardisierte Browser-Schnittstelle zur Registrierung und Verwendung von Credentials mit öffentlichen Schlüsseln.',
  'Passkey': 'Ein FIDO-Credential für die passwortlose Anmeldung. Passkeys können synchronisiert oder gerätegebunden sein.',
  'Credential': 'Ein registrierter Berechtigungsnachweis. Dazu gehören ein Schlüsselpaar und eine ID, mit der der Dienst den passenden Eintrag findet.',
  'Dienst / Relying Party': 'Die Anwendung, bei der du dich anmeldest. Sie speichert den öffentlichen Schlüssel mit Credential-ID und Kontozuordnung.',
  'Authenticator': 'Erzeugt und verwendet den privaten Schlüssel, etwa als Bestandteil eines Geräts oder als Sicherheitsschlüssel.',
  'Privater Schlüssel': 'Er erzeugt den kryptografischen Nachweis. Bei der Anmeldung wird er dem Dienst nicht übermittelt.',
  'Öffentlicher Schlüssel': 'Mit diesem Schlüssel kann der Dienst den kryptografischen Nachweis prüfen.',
  'Challenge': 'Ein frischer Zufallswert des Dienstes, der den Nachweis an einen konkreten Vorgang bindet.',
  'Signatur': 'Ein mit dem privaten Schlüssel erzeugter kryptografischer Nachweis, den der Dienst mit dem passenden öffentlichen Schlüssel prüfen kann.',
  'Origin': 'Der Ursprung einer Webanwendung aus Protokoll, Host und gegebenenfalls Port.',
  'RP ID': 'Die Domain, die den Geltungsbereich eines Credentials bestimmt. Sie muss für die aufrufende Origin autorisiert sein.',
  'FIDO2 und CTAP': 'FIDO2 verbindet WebAuthn und CTAP. CTAP beschreibt die Kommunikation zwischen Client und Authenticator.',
  'Passkey-Anbieter': 'Verwaltet Passkeys und ermöglicht gegebenenfalls deren geschützte Synchronisierung.',
  'Lokale Freigabe': 'Du gibst die Verwendung am Authenticator frei, etwa mit PIN oder Biometrie. Biometrische Merkmale werden dem Dienst nicht als Anmeldegeheimnis übermittelt.',
  'Synchronisiert oder gerätegebunden': 'Synchronisierte Passkeys können auf mehreren zugelassenen Geräten desselben Passkey-Systems verfügbar sein. Gerätegebundene Passkeys bleiben an ihren Authenticator gebunden.',
  'Single Sign-On': 'Beim Single Sign-On eröffnet eine Anmeldung Zugang zu mehreren Anwendungen. Gemeinsame WebAuthn-Standards allein erzeugen weder ein gemeinsames Konto noch Single Sign-On zwischen Diensten.',
  'Discoverable Credential': 'Der Authenticator kann das Credential anhand des Dienstes finden. So kann eine Anmeldung auch ohne vorherige Eingabe eines Benutzernamens beginnen.',
  'User Verification': 'Der Authenticator prüft lokal, ob du die Verwendung freigeben darfst, etwa per Geräte-PIN oder Biometrie.',
  'Browser-Konsole': 'Ein Bereich der Entwicklerwerkzeuge, in dem eine Website Diagnoseausgaben anzeigen kann.'
};

const lessons = [
  {
    title: 'Passkey erstellen und verwenden', short: 'Passkey ausprobieren',
    teaser: 'Registriere einen Passkey und melde dich damit an.',
    goal: 'Du kannst einen Passkey registrieren und für eine Anmeldung verwenden.',
    impulse: 'Bei der Registrierung entsteht ein Schlüsselpaar. Bei der Anmeldung erzeugt der [[Privater Schlüssel|private Schlüssel]] einen Nachweis, den der Dienst mit dem [[Öffentlicher Schlüssel|öffentlichen Schlüssel]] prüft.',
    steps: [
      'Überlege zuerst, wie dein Gerät den Passkey freigeben könnte, etwa per PIN oder Fingerabdruck. Schreib deine Erwartung unter „Meine Vermutung“ auf.',
      'Gib in der Demo im Feld „Erfundener Testalias“ einen ausgedachten Namen ein, zum Beispiel seminar-fuchs.',
      'Klicke auf „Passkey erstellen“ und folge der Aufforderung deines Geräts. Warte auf die Bestätigung der Registrierung.',
      'Klicke auf „Anmelden“ und folge erneut der Aufforderung deines Geräts.',
      'Halte unter „Dein Versuch“ fest, ob Registrierung und Anmeldung gelungen sind. Achte darauf, welche Freigabe das Gerät verlangt.',
      'Erkläre in eigenen Worten, was dein Gerät und was der Dienst bei der Anmeldung tun. Bearbeite danach den Wissenscheck.'
    ],
    links: [['https://webauthn.io/', 'WebAuthn-Demo öffnen'], ['https://tools.passkeys.dev/', 'Alternative Demo']],
    prompts: ['Welche Freigabe erwartest du bei der Registrierung und Anmeldung?', 'Was geschieht mit den beiden Schlüsseln beim Einrichten? Was erzeugt dein Gerät nach der Freigabe bei der Anmeldung, und was prüft der Dienst?', 'Warum bleiben privater Schlüssel, PIN und biometrische Daten beim Gerät oder Passkey-System? Warum kann der Dienst die Anmeldung trotzdem prüfen?'],
    hint: 'Die Freigabe kann je nach Gerät anders aussehen. Falls die integrierte Demo hakt, kannst du eine externe Demo oder das Beispielprotokoll nutzen. In WebAuthn.io findest du Discoverable Credential und User Verification unter Advanced Settings. Setze beide für die Übung auf Required.',
    match: {
      rows: ['Privater Schlüssel', 'Öffentlicher Schlüssel', 'PIN/Biometrie'],
      options: ['Verwendung lokal freigeben', 'Nachweis beim Dienst prüfen', 'Nachweis erzeugen'],
      correct: [2, 1, 0],
      explanations: ['Der private Schlüssel erzeugt den Nachweis.', 'Mit dem öffentlichen Schlüssel prüft der Dienst den Nachweis.', 'PIN oder Biometrie geben die Verwendung lokal frei.']
    }
  },
  {
    title: 'Challenge und Signatur untersuchen', short: 'Nachweise vergleichen',
    teaser: 'Vergleiche zwei Anmeldungen und finde die entscheidenden Felder.',
    goal: 'Du kannst relevante Felder einer WebAuthn-Anfrage und -Antwort erkennen und erklären.',
    impulse: 'Der Dienst erzeugt für jede Anmeldung eine frische [[Challenge]]. Die [[Signatur]] bindet den Nachweis indirekt über die Clientdaten an diese Challenge.',
    steps: [
      'Schreib unter „Meine Vermutung“ auf, welche Werte bei zwei Anmeldungen gleich bleiben oder sich ändern könnten.',
      'Nutze den Passkey aus Übung 1. Falls dir die Demo „Demo-Passkey erstellen“ anbietet, gib zuerst einen erfundenen Testalias ein und erstelle einen Passkey.',
      'Klicke auf „Anmelden und Daten ansehen“, bestätige die Anmeldung und wiederhole den Vorgang. In der Demo erscheinen zwei Ausgaben unter AUTHENTICATION OPTIONS.',
      'Suche in beiden Ausgaben die Zeile challenge. Trage unter „Hier findest du die Felder“ je ein kurzes Stück der beiden Werte ein. Trage auch die RP ID ein und beschreibe, wo das Feld response.signature zu sehen ist.',
      'Vergleiche, was gleich geblieben ist und was sich geändert hat. Erkläre den Ablauf unter „Deine Antworten“ und ordne danach im Wissenscheck die Felder zu.'
    ],
    links: [['https://webauthn.io/', 'WebAuthn-Demo öffnen']],
    prompts: ['Welche Werte sollten sich zwischen den Anmeldungen ändern? Was erwartest du bei der RP ID?', 'Wer erzeugt die Challenge, wann entsteht die Signatur und was macht der Dienst anschließend mit der Antwort? Beziehe dich auf deine beiden Demo-Ausgaben.', 'Warum braucht jeder Anmeldeversuch eine neue Challenge, obwohl die RP ID gleich bleibt? Was würde passieren, wenn eine alte signierte Antwort erneut eingereicht würde?'],
    hint: 'Die integrierte Demo zeigt die Felder direkt an. Falls du die externe Demo nutzt, öffne die Browser-Konsole in Chrome mit ⌘ + ⌥ + J (macOS) oder Strg + Umschalt + J (Windows). Alternativ kannst du die synthetischen Beispieldaten verwenden. Das Auffinden des Signaturfelds zeigt seine Rolle im Ablauf. Die integrierte Demo prüft die Signatur vor der Anzeige lokal.',
    match: {
      rows: ['Welches Feld bezeichnet den Dienst?', 'Welches Feld unterstützt die Frische des Vorgangs?', 'Welches Feld enthält die Signatur?'],
      options: ['challenge', 'response.signature', 'rpId (bei Registrierung: rp.id)'],
      correct: [2, 0, 1],
      explanations: ['rpId bezeichnet den Geltungsbereich des Dienstes.', 'challenge bindet den Nachweis an den aktuellen Vorgang.', 'response.signature enthält die Signatur in der Anmeldeantwort.']
    }
  },
  {
    title: 'Eine fremde RP ID', short: 'Domainbindung verstehen',
    teaser: 'Teste, wie der Browser auf einen Wechsel der RP ID reagiert.',
    goal: 'Du kannst die Dienstbindung eines Credentials durch einen kontrollierten Vergleich untersuchen.',
    impulse: 'Die [[RP ID]] muss für die aufrufende [[Origin]] autorisiert sein. Für den Vergleich ist zwischen der Lernwebsite und example.org keine besondere Autorisierung eingerichtet.',
    steps: [
      'Klicke auf „Kontrollversuch registrieren“ und bestätige die Aufforderung. Wähle unter „Vergleich der Versuche“ aus, ob die Registrierung mit der eigenen RP ID geklappt hat.',
      'Sag voraus, was beim Wechsel auf example.org passiert. Schreib deine Vermutung auf, bevor du den zweiten Versuch startest.',
      'Klicke auf „Mit example.org registrieren“. Trage unter „Vergleich der Versuche“ ein, wie der zweite Versuch ausgegangen ist.',
      'Vergleiche beide Ergebnisse und nutze sie, um den Ablauf unter „Deine Antworten“ zu erklären. Wenn der Kontrollversuch fehlgeschlagen ist, halte fest, was offenbleibt, und nutze bei Bedarf das Lernmodell.'
    ],
    links: [['https://www.webauthn.me/debugger', 'WebAuthn-Debugger öffnen']],
    prompts: ['Was erwartest du nach dem Wechsel der RP ID und warum?', 'Was vergleicht der Browser, wenn du ein Credential registrieren willst? Beschreibe die Prüfung mit der eigenen RP ID und mit example.org.', 'Warum verlangt WebAuthn, dass die aufrufende Website die RP ID verwenden darf? Wovor schützt diese Prüfung?'],
    hint: 'Wenn der Kontrollversuch gelingt und beim zweiten Versuch SecurityError erscheint, ist das die erwartete Ablehnung der fremden RP ID. Ein Timeout allein zeigt nicht, warum der Browser den Vorgang beendet hat. Wenn du stattdessen den externen Debugger nutzt, ist dort webauthn.me die Kontroll-RP-ID.',
  },
  {
    title: 'Gerät verloren. Zugang offen?', short: 'Zugangswege entwerfen',
    teaser: 'Entwirf einen Zugangsweg bei Geräteverlust oder Anbieterwechsel.',
    goal: 'Du kannst einen Zugangsweg im digitalen Ökosystem mit seinen Voraussetzungen begründen.',
    impulse: 'Der Zugang hängt vom Dienst und vom Passkey-System ab. Der [[Passkey-Anbieter]] kann eine synchronisierte Kopie bereitstellen. Der jeweilige Dienst entscheidet, welche zusätzlichen Zugänge und Wiederherstellungswege verfügbar sind.',
    steps: [
      'Wähle neben dem Arbeitsauftrag einen Fall aus. Halte unter „Meine Vermutung“ fest, welcher Weg zurück ins Konto für dich infrage kommt.',
      'Kreuze unter „Beteiligte Akteure“ an, wer an deinem Zugangsweg beteiligt ist, zum Beispiel die Person mit dem Konto oder der Dienst.',
      'Wähle im Ablauf-Editor einen Schritt aus und klicke auf „Schritt hinzufügen“. Ergänze die nächsten Schritte in der Reihenfolge, in der die Person sie ausführen würde. Mit den Pfeilen kannst du sie verschieben.',
      'Gehe deinen Ablauf durch und prüfe, an welcher Stelle der Zugang scheitern könnte.',
      'Erkläre unter „Deine Antworten“, was beim gewählten Zugangsweg im Hintergrund passiert und warum er unter diesen Voraussetzungen funktioniert.'
    ],
    prompts: ['Welcher Zugangsweg könnte in deinem Fall klappen?', 'Beschreibe deinen gewählten Zugangsweg. Was tun dabei Gerät, Dienst und gegebenenfalls Passkey-Anbieter? Woher kommt der Nachweis, mit dem die Person wieder ins Konto kommt?', 'Warum funktioniert dein Weg in diesem Fall? Nenne die Voraussetzung, die erfüllt sein muss, und erkläre, was ohne sie scheitert.'],
    hint: 'Beginne mit dem Zugang, der jetzt noch verfügbar ist. Kläre dann, wer ihn bereitstellt und welche lokale Freigabe oder welcher Wiederherstellungsnachweis nötig ist.'
  }
];

const cases = {
  A: {label:'Gerätegebundener Passkey verloren', description:'Einziger gerätegebundener Passkey verloren. Kein zweiter Authenticator vorhanden.'},
  B: {label:'Zweites Gerät verfügbar', description:'Synchronisierter Passkey. Ein zugängliches zweites Gerät ist vorhanden.'},
  C: {label:'Passkey-Anbieter wechseln', description:'Das bisherige Gerät ist noch verfügbar. Eine automatische Übertragung wird nicht vorausgesetzt.'}
};

const actors = ['Kontoinhaber:in', 'Dienst / Relying Party', 'Bisheriger Passkey-Anbieter', 'Neuer Passkey-Anbieter', 'Zweites Gerät / Authenticator', 'Support des Dienstes'];
const flowOptions = ['Mit bisherigem Passkey anmelden', 'Synchronisierte Kopie finden', 'Verwendung lokal freigeben', 'Vorbereiteten Alternativzugang verwenden', 'Kontowiederherstellung beim Dienst starten', 'Identität für die Wiederherstellung nachweisen', 'Zusätzlichen Passkey registrieren', 'Anmeldung auf dem neuen Gerät prüfen'];

const legacyQuiz = [
  'Warum reicht der öffentliche Schlüssel allein nicht für eine Anmeldung?',
  'Was soll bei einer nicht autorisierten RP ID passieren, und warum?',
  'Geräteverlust: Zugang mit und ohne weitere Passkey-Kopie? Nenne je einen Weg und begründe dessen Voraussetzung.'
];

const logtoSource = ['https://blog.logto.io/web-authn-and-passkey-101', 'Logto · WebAuthn and Passkey 101'];

const sources = [
  ['https://www.w3.org/TR/webauthn-3/', 'W3C · WebAuthn Level 3'],
  ['https://developer.mozilla.org/en-US/docs/Web/API/Web_Authentication_API', 'MDN · Web Authentication API'],
  ['https://fidoalliance.org/passkeys/', 'FIDO Alliance · Passkeys'],
  ['https://developer.chrome.com/docs/devtools/webauthn/', 'Chrome DevTools · WebAuthn'],
  logtoSource
];
