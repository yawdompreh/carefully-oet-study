const content = document.querySelector('#app-content');
const navigation = document.querySelector('#navigation');
const storageKey = 'carefully-oet-progress-v1';
let reviewed = [];
let storageAvailable = true;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  reviewed = Array.isArray(saved) ? saved.filter(id => chapters.some(chapter => chapter.id === id)) : [];
} catch (error) {
  storageAvailable = false;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function saveProgress() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(reviewed));
    storageAvailable = true;
  } catch (error) {
    storageAvailable = false;
  }
}

function chapterButton(chapter, index) {
  return `<button class="chapter-card" data-go="chapter/${chapter.id}">
    <div class="card-top"><span class="icon-tile">${chapter.icon}</span><span class="card-index">${String(index + 1).padStart(2, '0')} / 07</span></div>
    <h3>${escapeHTML(chapter.title)}</h3><p>${escapeHTML(chapter.subtitle)}</p>
    <div class="card-footer"><span>${reviewed.includes(chapter.id) ? '✓ REVIEWED' : chapter.length.toUpperCase()}</span><span>↗</span></div>
  </button>`;
}

function updateNavigation(active) {
  navigation.innerHTML = `
    <button class="nav-item ${active === 'home' ? 'active' : ''}" data-go="home"><span class="nav-icon">⌂</span> Overview</button>
    <div class="nav-divider"></div>
    ${chapters.map((chapter, i) => `<button class="nav-item ${active === chapter.id ? 'active' : ''}" data-go="chapter/${chapter.id}"><span class="nav-icon">${chapter.icon}</span>${escapeHTML(chapter.title)}<span class="nav-number">${String(i + 1).padStart(2, '0')}</span></button>`).join('')}
    <div class="nav-divider"></div>
    <button class="nav-item ${active === 'exams' ? 'active' : ''}" data-go="exams"><span class="nav-icon">☷</span> Final practice</button>`;
  const percent = Math.round(reviewed.length / chapters.length * 100);
  document.querySelector('#side-percent').textContent = `${percent}%`;
  document.querySelector('#side-progress').style.width = `${percent}%`;
  document.querySelector('#side-count').textContent = `${reviewed.length} of ${chapters.length} chapters reviewed`;
}

function pageHeader(label, title, description) {
  return `<div class="page-head"><button class="back-link" data-go="home">← Back to overview</button><div class="eyebrow">${escapeHTML(label)}</div><h1>${escapeHTML(title)}</h1><p>${escapeHTML(description)}</p></div>`;
}

function home() {
  const percent = Math.round(reviewed.length / chapters.length * 100);
  content.innerHTML = `
    <div class="heading-row"><div><div class="eyebrow">A LITTLE PROGRESS EVERY DAY</div><h1>Your study space<span style="color:#91b79a">.</span></h1><p class="subheading">A calmer, clearer way to prepare for the OET.</p></div><div class="date-tag">MADE FOR HEALTHCARE PROFESSIONALS ✳</div></div>
    <section class="hero"><div class="hero-copy"><div class="eyebrow">WELCOME TO CAREFULLY</div><h2>Better preparation.<br><i>Better conversations.</i></h2><p>Thoughtful study notes and practice to help you communicate with confidence.</p><button class="btn" data-go="chapter/${(chapters.find(c => !reviewed.includes(c.id)) || chapters[0]).id}">Continue learning <span>↗</span></button></div><div class="hero-art" aria-hidden="true"><div class="orb"></div><div class="book"></div><div class="leaf">❧</div></div></section>
    <div class="dashboard-grid"><section><div class="section-title"><div><div class="eyebrow">LEARN AT YOUR OWN PACE</div><h2>Explore the chapters</h2><p>Small steps, meaningful progress.</p></div><span class="small muted">07 CHAPTERS</span></div><div class="chapters-grid">${chapters.map(chapterButton).join('')}</div></section>
    <aside class="dashboard-aside"><div class="panel"><div class="eyebrow">YOUR JOURNEY</div><h3>Progress so far</h3><div class="progress-ring" style="--progress:${percent}%"><span>${percent}%<small>reviewed</small></span></div><p class="center muted small">Every chapter is a step closer.</p><div class="mini-stats"><div><strong>${reviewed.length}<span> / 7</span></strong><span>Chapters reviewed</span></div><div><strong>2</strong><span>Practice exams</span></div></div></div><div class="panel tip-panel"><div class="eyebrow">A GENTLE REMINDER ✳</div><p>“Good communication starts with listening.”</p><p class="small muted" style="font-family:inherit;font-size:11px">Take your time. You’re building skills for real conversations.</p></div><div class="panel"><div class="eyebrow">READY TO REVIEW?</div><h3>Put it into practice</h3><p class="small muted">Bring everything together with a mixed practice exam.</p><button class="btn secondary" data-go="exams">Explore final practice ↗</button></div></aside></div>
    ${!storageAvailable ? '<p class="callout" role="status">Browser storage is unavailable. Progress will not be saved between visits.</p>' : ''}`;
}

function lesson(chapter) {
  const index = chapters.indexOf(chapter);
  content.innerHTML = `${pageHeader(`CHAPTER ${String(index + 1).padStart(2, '0')} / 07`, chapter.title, chapter.intro)}
    <div class="meta-row"><span class="tag">${chapter.length}</span><span class="tag">${chapter.questions.length} practice questions</span><span class="tag sand">Handbook pp. ${chapter.pages}</span></div>
    <div class="detail-layout"><div>${chapter.sections.map(section => `<section class="lesson-block"><h2>${escapeHTML(section.title)}</h2>${section.text ? `<p>${escapeHTML(section.text)}</p>` : ''}${section.bullets ? `<ul>${section.bullets.map(item => `<li>${escapeHTML(item)}</li>`).join('')}</ul>` : ''}${section.tip ? `<div class="callout"><strong>✳ &nbsp;Remember</strong><br>${escapeHTML(section.tip)}</div>` : ''}</section>`).join('')}</div>
    <aside><div class="panel side-card"><div class="eyebrow">YOUR NEXT STEP</div><h3>Make it stick</h3><p>Review the chapter, then test your understanding with a short question bank.</p><button class="btn" data-go="quiz/${chapter.id}">Start chapter quiz ↗</button><button class="btn secondary" id="mark-reviewed">${reviewed.includes(chapter.id) ? '✓ Marked as reviewed' : 'Mark chapter reviewed'}</button><p class="source">Based on OET Teachers Handbook (2024), pages ${chapter.pages}. Questions are original, not official OET material.</p>${!storageAvailable ? '<p role="status">Browser storage is unavailable; your progress may not persist.</p>' : ''}</div></aside></div>`;
  document.querySelector('#mark-reviewed').addEventListener('click', () => {
    if (!reviewed.includes(chapter.id)) reviewed.push(chapter.id);
    saveProgress();
    updateNavigation(chapter.id);
    lesson(chapter);
  });
}

function exams() {
  content.innerHTML = `${pageHeader('BRING IT ALL TOGETHER', 'Final practice', 'Review the complete study guide with two mixed sets and reflective writing and speaking activities.')}
    <div class="quiz-intro">These are short, original revision exercises—not full-length or official OET exams. They reuse questions from the chapter banks; neither the score nor the activities predict an OET result. Listening practice here has no audio.</div>
    <div class="exam-grid"><article class="exam-card"><div class="icon-tile">✳</div><div class="eyebrow">MIXED REVIEW · SET 01</div><h2>Practice exam one</h2><p>Fourteen questions across all seven chapters, followed by a writing reflection.</p><button class="btn" data-go="exam/1">Start exam one ↗</button></article>
    <article class="exam-card"><div class="icon-tile">◈</div><div class="eyebrow">MIXED REVIEW · SET 02</div><h2>Practice exam two</h2><p>Fourteen different questions across all seven chapters, followed by a speaking reflection.</p><button class="btn" data-go="exam/2">Start exam two ↗</button></article></div>`;
}

function quizQuestions(chapter, examNumber) {
  if (chapter) return chapter.questions.map(question => ({ question, category: chapter.title }));
  const indices = examNumber === 1 ? [0, 1] : [2, 3];
  return chapters.flatMap(item => indices.map(index => ({ question: item.questions[index], category: item.title })));
}

function quiz(chapter, examNumber) {
  const isExam = !chapter;
  const items = quizQuestions(chapter, examNumber);
  const title = isExam ? `Practice exam ${examNumber === 1 ? 'one' : 'two'}` : `${chapter.title} quiz`;
  const description = isExam ? 'A mixed review of every chapter. Select one answer for each question.' : 'Check your understanding with five original practice questions.';
  content.innerHTML = `<div class="quiz-shell">${pageHeader(isExam ? 'FINAL PRACTICE' : 'CHAPTER QUESTION BANK', title, description)}
    <div class="quiz-intro">${isExam ? 'Short revision set only—not an official, timed or full-length OET exam. Questions are drawn from the chapter banks.' : 'Choose one answer per question. Submit to see your score and explanations.'}</div>
    <form id="quiz-form" novalidate>${items.map(({ question, category }, index) => `<fieldset class="question"><div class="question-top"><span>QUESTION ${String(index + 1).padStart(2, '0')} / ${items.length}</span><span>${escapeHTML(category)}</span></div><h3 id="question-${index}">${escapeHTML(question[0])}</h3>${question[1].map((option, optionIndex) => `<label class="option"><input type="radio" name="q${index}" value="${optionIndex}" aria-labelledby="question-${index} option-${index}-${optionIndex}"><span id="option-${index}-${optionIndex}">${escapeHTML(option)}</span></label>`).join('')}<div id="feedback-${index}"></div></fieldset>`).join('')}
    <p id="quiz-error" role="alert"></p><button class="btn" type="submit">Check my answers ↗</button></form>
    <div id="quiz-result" tabindex="-1"></div>
    ${isExam ? practiceActivity(examNumber) : ''}</div>`;
  document.querySelector('#quiz-form').addEventListener('submit', event => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const missing = items.filter((_, index) => !data.has(`q${index}`)).length;
    const error = document.querySelector('#quiz-error');
    if (missing) {
      error.textContent = `Please answer all questions before submitting. ${missing} remaining.`;
      return;
    }
    error.textContent = '';
    let score = 0;
    items.forEach(({ question }, index) => {
      const correct = Number(data.get(`q${index}`)) === question[2];
      if (correct) score++;
      const feedback = document.querySelector(`#feedback-${index}`);
      feedback.className = `feedback${correct ? '' : ' incorrect'}`;
      feedback.innerHTML = `<strong>${correct ? '✓ Correct' : 'Not quite'}</strong> · ${escapeHTML(question[3])}${correct ? '' : `<br><strong>Answer:</strong> ${escapeHTML(question[1][question[2]])}`}`;
    });
    const result = document.querySelector('#quiz-result');
    result.innerHTML = `<div class="result-banner"><div class="eyebrow">YOUR RESULTS</div><h2>${score} out of ${items.length} correct</h2><p>Review the explanations above. This is a study score, not an official OET grade.</p><button class="btn secondary" type="button" id="retry-quiz">Try again ↻</button></div>`;
    document.querySelector('#retry-quiz').addEventListener('click', () => { quiz(chapter, examNumber); window.scrollTo(0, 0); });
    result.focus();
  });
}

function practiceActivity(number) {
  if (number === 1) return `<section class="practice-box"><div class="eyebrow">OPTIONAL WRITING REFLECTION · NOT SCORED</div><h3>Write for your reader</h3><p>Scenario: A patient, Jordan Ellis, is being discharged after a fall. The team recommends a home safety assessment. Write a brief referral to a community occupational therapist, stating the reason for referral and what support is requested. Do not invent clinical details.</p><label for="reflection">Your draft (not saved)</label><textarea id="reflection" placeholder="Begin your draft here..."></textarea><p class="small">Review your purpose, relevant content, clarity, style, organisation and language. Ask a qualified teacher for feedback.</p></section>`;
  return `<section class="practice-box"><div class="eyebrow">OPTIONAL SPEAKING REFLECTION · NOT SCORED</div><h3>Practise a patient conversation</h3><p>Scenario: A patient is worried about attending a follow-up appointment. With a partner, explore their concerns, explain the purpose in plain language and check their understanding. Avoid inventing clinical facts.</p><label for="reflection">Notes for your role play (not saved)</label><textarea id="reflection" placeholder="Write a few prompts here..."></textarea><p class="small">Reflect on empathy, listening, structure, questions and checking understanding. Ask a qualified teacher for feedback.</p></section>`;
}

function render() {
  const route = location.hash.slice(1) || 'home';
  const [type, id] = route.split('/');
  const chapter = chapters.find(item => item.id === id);
  if (type === 'home' && !id) {
    updateNavigation('home'); document.querySelector('#breadcrumb').textContent = 'Overview'; home();
  } else if (type === 'exams' && !id) {
    updateNavigation('exams'); document.querySelector('#breadcrumb').textContent = 'Final practice'; exams();
  } else if ((type === 'chapter' || type === 'quiz') && chapter) {
    updateNavigation(chapter.id); document.querySelector('#breadcrumb').textContent = chapter.title;
    if (type === 'chapter') lesson(chapter); else quiz(chapter);
  } else if (type === 'exam' && (id === '1' || id === '2')) {
    updateNavigation('exams'); document.querySelector('#breadcrumb').textContent = 'Final practice'; quiz(null, Number(id));
  } else {
    updateNavigation(''); document.querySelector('#breadcrumb').textContent = 'Not found';
    content.innerHTML = '<div class="empty"><h1>Page not found.</h1><button class="btn" data-go="home">Return to overview</button></div>';
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-go]');
  if (!button) return;
  const next = `#${button.dataset.go}`;
  if (location.hash === next) render(); else location.hash = next;
  window.scrollTo(0, 0);
});
document.querySelector('#reset-progress').addEventListener('click', () => {
  if (!confirm('Reset all reviewed chapter progress on this device?')) return;
  reviewed = [];
  saveProgress();
  render();
});
window.addEventListener('hashchange', render);
render();
