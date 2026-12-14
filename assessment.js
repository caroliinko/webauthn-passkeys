function assessmentState() {
  return state.assessment ||= { draft:{}, feedbackDraft:{} };
}

function choiceGroup(item, name, value, { multiple = false, required = false, letters = false } = {}) {
  const title = item.question || item.label;
  return `<fieldset class="choice-group"><legend>${escape(title)}</legend>
    ${item.options.map((option, i) => {
      if (option === null) return '';
      const checked = multiple ? (value || []).includes(i) : value === i;
      return `<label class="choice-row"><input type="${multiple ? 'checkbox' : 'radio'}" name="${name}" value="${i}"${checked ? ' checked' : ''}${required ? ' required' : ''}>
        <span>${letters ? String.fromCharCode(65 + i) + '. ' : ''}${escape(option)}</span></label>`;
    }).join('')}</fieldset>`;
}

function assessmentText(label, key, value, required = false) {
  return `<label class="field"><span>${escape(label)}</span><textarea rows="3" maxlength="4000" name="${key}"${required ? ' required' : ''}>${escape(value)}</textarea></label>`;
}

const exerciseKnowledge = [[0, 1, 2], [4], [3], []];

function exerciseCheck(index) {
  const data = assessmentState();
  const attempt = data.first || data.exerciseAttempts?.[index];
  const tasks = exerciseKnowledge[index].map(task => knowledgeTasks[task]);
  const cases = index === 3 ? transferCases : [];
  return `<form id="exercise-check-form" data-exercise="${index}" tabindex="-1">
      ${tasks.map(task => `
        ${task.match && !attempt ? '<p>Ordne jedem Eintrag die passende Bedeutung zu.</p>' : ''}
        ${task.context ? '<p>' + escape(task.context) + '</p>' : ''}
        ${task.items.map(item => {
          if (attempt) {
            const answer = attempt.answers[item.id];
            return `<div class="answer-review"><strong>${escape(item.label)}</strong>
              <p>${answer === item.correct ? 'Richtig' : 'Noch nicht richtig'} · ${escape(item.options[answer])}</p>
              ${answer === item.correct ? '' : '<p>Richtige Antwort: ' + escape(item.options[item.correct]) + '</p>'}
              <p>${escape(item.why)}</p>
              ${answer === item.correct ? '' : `<button type="button" class="term" data-term="${escape(item.term)}">Im Glossar: ${escape(item.term)}</button>`}</div>`;
          }
          return task.match
            ? `<label class="field"><span>${escape(item.label)}</span><select name="${item.id}" required>${options(item.options, data.draft[item.id])}</select></label>`
            : choiceGroup(item, item.id, data.draft[item.id], { required:true, letters:true });
        }).join('')}`).join('')}
      ${cases.map(item => attempt
        ? `<div class="answer-review"><h3>${escape(item.title)}</h3><p class="written-answer">${escape(attempt.transfer[item.id])}</p></div>`
        : assessmentText(item.title + '. ' + item.question, item.id, data.draft[item.id], true)).join('')}
      ${attempt ? (cases.length ? '<p>' + transferPending + '</p>' : '') :
        '<button class="button" type="submit">Antworten abschließen</button><p class="form-message" role="status"></p>'}
    </form>`;
}

function surveyAnswerEntries(feedback) {
  const entries = surveyItems.map(item => {
    const value = feedback[item.id];
    const label = item.multiple ? (value || []).map(i => item.options[i]).filter(Boolean).join(', ') : item.options[value];
    return [item.title, label];
  });
  return [...entries, ...surveyText.map(item => [item.question, feedback[item.id]])].filter(([, value]) => value?.trim());
}

function feedbackSection(data) {
  return `<section class="assessment-stage" aria-labelledby="feedback-heading">
    <h2 tabindex="-1" id="feedback-heading">Wie war die Veranstaltung für dich?</h2>
    <p class="stage-time">Etwa 3 Minuten</p>
    ${data.feedback ? `<div class="panel"><h3>Dein Veranstaltungsfeedback</h3>
        <p>Deine Rückmeldung ist lokal erfasst. ${assessmentHandoff}</p>
        ${surveyAnswerEntries(data.feedback).length ? definitionList(surveyAnswerEntries(data.feedback)) : '<p>Du hast keine Angaben gemacht.</p>'}</div>`
      : `<form id="feedback-form">
          <p>Alle Angaben sind freiwillig. Positive und kritische Rückmeldungen sind willkommen. Bitte nenne keine Namen, E-Mail-Adressen oder andere Angaben, die dich oder andere identifizieren.</p>
          ${surveyItems.map((item, i) => `<section class="panel"><h3>${i + 1}. ${item.title}</h3>
            ${choiceGroup(item, item.id, data.feedbackDraft[item.id], { multiple:item.multiple })}
            ${item.multiple ? '' : `<button class="term" type="button" data-clear-choice="${item.id}">Auswahl aufheben</button>`}
            ${item.id === 'technical' ? assessmentText(surveyText[0].question, 'technicalText', data.feedbackDraft.technicalText) : ''}
            ${item.id === 'helpful' ? assessmentText(surveyText[1].question, 'helpfulText', data.feedbackDraft.helpfulText) : ''}</section>`).join('')}
          <section class="panel"><h3>Freiwillige Abschlussfragen</h3>${surveyText.slice(2).map(item =>
            assessmentText(item.question, item.id, data.feedbackDraft[item.id])).join('')}</section>
          <div class="actions"><button class="button primary" type="submit">Veranstaltungsfeedback lokal abschließen</button></div>
        </form>`}
    </section>`;
}

function feedbackPage() {
  return heading('Veranstaltung · ca. 3 Minuten', 'Feedback', 'Gib freiwillig Rückmeldung zur Veranstaltung. Deine Angaben bleiben lokal, bis du die Ergebnisdatei über den vereinbarten Kursweg weitergibst.') +
    `<div class="reading assessment">${feedbackSection(assessmentState())}
    <div class="actions"><a class="button" href="#ergebnisse">Meine Ergebnisse →</a></div></div>`;
}

function assessmentEntries() {
  const data = assessmentState();
  if (!data.first) {
    const count = Object.keys(data.exerciseAttempts || {}).length;
    return [['Abgeschlossene Übungschecks', count + ' / 4']];
  }
  return [
    ['Geschlossene Aufgaben · erster Versuch', closedScore(data.first.answers) + ' von 8 Punkten'],
    ...knowledgeItems.map(item => [item.label, item.options[data.first.answers[item.id]]]),
    ['Transferaufgabe', transferPending],
    ...transferCases.map(item => [item.title, data.first.transfer[item.id]]),
    ...(data.lastPractice ? [['Letzter Übungsversuch · geschlossene Aufgaben', closedScore(data.lastPractice.answers) + ' von 8 Punkten']] : [])
  ];
}

function ensureCourseId(data) {
  data.id ||= [...crypto.getRandomValues(new Uint8Array(16))].map(byte => byte.toString(16).padStart(2, '0')).join('');
}

function courseFile(data) {
  const file = {
    schema:assessmentSchema,
    id:data.id || null,
    knowledge:data.first || null,
    feedback:data.feedback || null,
    uebungschecks:data.exerciseAttempts || {}
  };
  if (data.first) {
    file.wissenscheck = {
      geschlossenePunkte:closedScore(data.first.answers),
      maximalGeschlossenePunkte:8,
      transferbewertung:transferPending,
      antworten:Object.fromEntries(knowledgeItems.map(item => [item.label, item.options[data.first.answers[item.id]]])),
      transferantworten:Object.fromEntries(transferCases.map(item => [item.title, data.first.transfer[item.id]]))
    };
  } else {
    file.wissenscheck = {
      status:'Noch nicht abgeschlossen',
      antwortentwurf:data.draft
    };
  }
  if (data.feedback) file.veranstaltungsfeedback = Object.fromEntries(surveyAnswerEntries(data.feedback));
  else file.veranstaltungsfeedback = { status:'Noch nicht abgeschlossen', antwortentwurf:data.feedbackDraft };
  if (legacyQuizEntries().length) file.fruehererSelbsttest = Object.fromEntries(legacyQuizEntries());
  return file;
}

function setAssessmentView(selector) {
  render(false);
  main.querySelector(selector)?.focus();
}

function initAssessment() {
  main.addEventListener('input', event => {
    const input = event.target;
    const formId = input.form?.id;
    if (formId !== 'exercise-check-form' && formId !== 'feedback-form') return;
    const draft = formId === 'exercise-check-form' ? assessmentState().draft : assessmentState().feedbackDraft;
    if (input.type === 'checkbox') {
      draft[input.name] = [...input.form.querySelectorAll('input[name="' + input.name + '"]:checked')].map(option => Number(option.value));
    } else {
      draft[input.name] = input.matches('textarea') ? input.value : input.value === '' ? null : Number(input.value);
    }
    save();
  });

  main.addEventListener('submit', event => {
    const form = event.target;
    if (!['exercise-check-form', 'feedback-form'].includes(form.id)) return;
    event.preventDefault();
    const data = assessmentState();
    if (form.id === 'exercise-check-form') {
      const index = Number(form.dataset.exercise);
      const fields = new FormData(form);
      const cases = index === 3 ? transferCases : [];
      const missing = cases.find(item => !fields.get(item.id)?.trim());
      if (missing) {
        form.querySelector('.form-message').textContent = 'Schreibe eine kurze Antwort zu ' + missing.title + '.';
        form.elements[missing.id].focus();
        return;
      }
      const items = exerciseKnowledge[index].flatMap(task => knowledgeTasks[task].items);
      const attempts = data.exerciseAttempts ||= {};
      attempts[index] = {
        answers:Object.fromEntries(items.map(item => [item.id, Number(fields.get(item.id))])),
        transfer:Object.fromEntries(cases.map(item => [item.id, fields.get(item.id).trim()]))
      };
      if (!data.first && Object.keys(attempts).length === exerciseKnowledge.length) {
        data.first = {
          answers:Object.assign({}, ...Object.values(attempts).map(attempt => attempt.answers)),
          transfer:attempts[3].transfer
        };
      }
      ensureCourseId(data);
      save();
      setAssessmentView('#exercise-check-form');
      return;
    }
    data.feedback = { ...data.feedbackDraft };
    ensureCourseId(data);
    save();
    setAssessmentView('#feedback-heading');
  });

  main.addEventListener('click', event => {
    const clear = event.target.closest('[data-clear-choice]');
    if (clear) {
      const form = clear.closest('form');
      const choices = [...form.elements[clear.dataset.clearChoice]];
      choices.forEach(input => { input.checked = false; });
      delete assessmentState().feedbackDraft[clear.dataset.clearChoice];
      save();
      choices[0].focus();
      return;
    }

  });
}

function legacyQuizEntries() {
  return legacyQuiz.map((question, i) => [question, state.quiz?.['answer' + i]])
    .filter(([, answer]) => answer?.trim());
}
