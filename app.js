// ============================================
// 俄语专四备考学习系统 - 主逻辑
// РУС-4 Система подготовки - Главная логика
// ============================================

// --- 全局状态 ---
const APP = {
  currentPage: 'dashboard',
  currentGrammarTopic: 'declension',
  currentExerciseCategory: null,
  currentQuestionIndex: 0,
  exerciseAnswered: false,
  examTimer: null,
  examTimeRemaining: 0,
  speechRate: 1,
  isRecording: false,
  recognition: null,
};

// --- 数据管理（localStorage）---
const Store = {
  get(key, fallback = null) {
    try {
      const val = localStorage.getItem('rus4_' + key);
      return val ? JSON.parse(val) : fallback;
    } catch { return fallback; }
  },
  set(key, value) {
    localStorage.setItem('rus4_' + key, JSON.stringify(value));
  },
  // 打卡记录
  getCheckins() { return this.get('checkins', {}); },
  saveCheckin(date, tasks) { 
    const c = this.getCheckins(); 
    c[date] = tasks; 
    this.set('checkins', c); 
  },
  // 错题本
  getMistakes() { return this.get('mistakes', []); },
  addMistake(q) {
    const m = this.getMistakes();
    const existing = m.find(x => x.id === q.id);
    if (existing) { existing.count = (existing.count || 1) + 1; existing.lastDate = todayStr(); }
    else { m.push({ ...q, count: 1, lastDate: todayStr(), mastered: false }); }
    this.set('mistakes', m);
  },
  toggleMastered(id) {
    const m = this.getMistakes();
    const item = m.find(x => x.id === id);
    if (item) item.mastered = !item.mastered;
    this.set('mistakes', m);
  },
  // 收藏词汇
  getStarredVocab() { return this.get('starred_vocab', []); },
  toggleStarVocab(word) {
    let s = this.getStarredVocab();
    if (s.includes(word)) s = s.filter(w => w !== word);
    else s.push(word);
    this.set('starred_vocab', s);
    return s.includes(word);
  },
  // 练习统计
  getStats() { return this.get('stats', { total: 0, correct: 0, byCategory: {} }); },
  recordAnswer(category, isCorrect) {
    const s = this.getStats();
    s.total++;
    if (isCorrect) s.correct++;
    if (!s.byCategory[category]) s.byCategory[category] = { total: 0, correct: 0 };
    s.byCategory[category].total++;
    if (isCorrect) s.byCategory[category].correct++;
    this.set('stats', s);
    // 答题后自动同步到云端
    if (typeof syncToCloud === 'function') syncToCloud();
  },
  // 今日任务完成状态
  getTodayTasks() { return this.get('today_tasks_' + todayStr(), []); },
  toggleTodayTask(index) {
    let t = this.getTodayTasks();
    if (t.includes(index)) t = t.filter(i => i !== index);
    else t.push(index);
    this.set('today_tasks_' + todayStr(), t);
    return t;
  }
};

// --- 工具函数 ---
function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function daysUntilExam() {
  const exam = new Date(SCHEDULE_DATA.examDate);
  const now = new Date();
  return Math.max(0, Math.ceil((exam - now) / (1000 * 60 * 60 * 24)));
}

function getCurrentWeek() {
  const start = new Date(SCHEDULE_DATA.startDate);
  const now = new Date();
  const diff = Math.floor((now - start) / (1000 * 60 * 60 * 24));
  return Math.min(Math.max(0, Math.floor(diff / 7)), 6);
}

function isWeekend() {
  const day = new Date().getDay();
  return day === 0 || day === 6;
}

function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// --- 语音合成（TTS）---
function speak(text, rate = APP.speechRate) {
  if (!('speechSynthesis' in window)) {
    showToast('浏览器不支持语音功能', 'error');
    return;
  }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ru-RU';
  u.rate = rate;
  u.pitch = 1;
  // 尝试找俄语语音
  const voices = window.speechSynthesis.getVoices();
  const ruVoice = voices.find(v => v.lang.startsWith('ru'));
  if (ruVoice) u.voice = ruVoice;
  window.speechSynthesis.speak(u);
}

// 确保语音列表加载
if ('speechSynthesis' in window) {
  window.speechSynthesis.onvoiceschanged = () => {};
  window.speechSynthesis.getVoices();
}

// --- 语音识别（STT）---
function initRecognition() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  const r = new SR();
  r.lang = 'ru-RU';
  r.interimResults = false;
  r.maxAlternatives = 3;
  return r;
}

// --- 通知 ---
function showToast(msg, type = 'info') {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️'}</span> ${msg}`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}

// --- 页面导航 ---
function navigateTo(page) {
  APP.currentPage = page;
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const pageEl = document.getElementById('page-' + page);
  const navEl = document.querySelector(`[data-page="${page}"]`);
  if (pageEl) pageEl.classList.add('active');
  if (navEl) navEl.classList.add('active');
  // 初始化页面内容
  switch (page) {
    case 'dashboard': renderDashboard(); break;
    case 'grammar': renderGrammar(); break;
    case 'exercises': renderExercises(); break;
    case 'vocabulary': renderVocabulary(); break;
    case 'listening': renderListening(); break;
    case 'reading': renderReading(); break;
    case 'mistakes': renderMistakes(); break;
    case 'exam': renderExam(); break;
    case 'schedule': renderSchedule(); break;
    case 'admin': if (typeof renderAdminPanel === 'function') renderAdminPanel(); break;
  }
  // 移动端关闭侧边栏
  document.getElementById('sidebar').classList.remove('open');
}

// ==========================================
// 仪表盘 / Панель управления
// ==========================================
function renderDashboard() {
  const days = daysUntilExam();
  const stats = Store.getStats();
  const week = getCurrentWeek();
  const weekData = SCHEDULE_DATA.weeks[week];
  const todayDone = Store.getTodayTasks();
  const tasks = isWeekend() ? SCHEDULE_DATA.dailyTasks.weekend : SCHEDULE_DATA.dailyTasks.weekday;
  const completionRate = tasks.length > 0 ? Math.round((todayDone.length / tasks.length) * 100) : 0;
  const accuracy = stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0;

  // 更新倒计时
  const cdNum = document.getElementById('countdown-num');
  if (cdNum) cdNum.textContent = days;

  const container = document.getElementById('dashboard-content');
  if (!container) return;

  container.innerHTML = `
    <div class="stats-grid">
      <div class="stat-card"><div class="stat-icon">📅</div><div class="stat-value">${days}</div><div class="stat-label">距考试天数 / Дней до экзамена</div></div>
      <div class="stat-card"><div class="stat-icon">📝</div><div class="stat-value">${stats.total}</div><div class="stat-label">已做题数 / Решено задач</div></div>
      <div class="stat-card"><div class="stat-icon">🎯</div><div class="stat-value">${accuracy}%</div><div class="stat-label">正确率 / Точность</div></div>
      <div class="stat-card"><div class="stat-icon">✅</div><div class="stat-value">${completionRate}%</div><div class="stat-label">今日完成率 / Выполнено сегодня</div></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
      <div class="card">
        <div class="card-header"><div class="card-title">📋 今日任务 / Задачи на сегодня</div><div style="font-size:12px;color:var(--text-muted)">第${week + 1}周 ${weekData ? weekData.title : ''}</div></div>
        <div class="task-list" id="today-task-list"></div>
      </div>
      <div class="card">
        <div class="card-header"><div class="card-title">📊 各模块掌握率</div></div>
        <div id="category-stats"></div>
        <div style="margin-top:20px">
          <div class="card-title" style="font-size:14px;margin-bottom:12px">🏆 学习日历</div>
          <div id="mini-calendar"></div>
        </div>
      </div>
    </div>
  `;

  // 渲染今日任务
  const taskList = document.getElementById('today-task-list');
  tasks.forEach((task, i) => {
    const done = todayDone.includes(i);
    const div = document.createElement('div');
    div.className = `task-item${done ? ' completed' : ''}`;
    div.innerHTML = `
      <div class="task-checkbox"></div>
      <span class="task-text">${task.icon} ${task.task}</span>
      <span class="task-time">${task.time}</span>
      <span class="task-tag ${task.tag}">${task.duration}min</span>
    `;
    div.onclick = () => {
      Store.toggleTodayTask(i);
      renderDashboard();
      showToast(done ? '取消完成' : '任务完成！ Молодец! 🎉', done ? 'info' : 'success');
    };
    taskList.appendChild(div);
  });

  // 渲染分类统计
  const catStats = document.getElementById('category-stats');
  const categories = {
    declension_choice: '变格',
    aspect_choice: '动词体',
    fill_blank: '填空',
    translation: '翻译',
    motion_choice: '运动动词',
    general_grammar: '综合语法'
  };
  let catHTML = '';
  for (const [key, name] of Object.entries(categories)) {
    const cat = stats.byCategory[key];
    const pct = cat ? Math.round((cat.correct / cat.total) * 100) : 0;
    const count = cat ? cat.total : 0;
    catHTML += `
      <div style="margin-bottom:8px">
        <div class="progress-mini-label"><span>${name}</span><span>${pct}% (${count}题)</span></div>
        <div class="progress-mini-bar"><div class="progress-mini-fill" style="width:${pct}%"></div></div>
      </div>
    `;
  }
  catStats.innerHTML = catHTML;

  // 渲染迷你日历
  renderMiniCalendar();
}

function renderMiniCalendar() {
  const cal = document.getElementById('mini-calendar');
  if (!cal) return;
  const checkins = Store.getCheckins();
  const today = new Date();
  const start = new Date(SCHEDULE_DATA.startDate);
  const headers = ['一', '二', '三', '四', '五', '六', '日'];
  let html = '<div class="calendar-grid">';
  headers.forEach(h => { html += `<div class="calendar-header">${h}</div>`; });
  // 填充本月日历
  const year = today.getFullYear(), month = today.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (firstDay + 6) % 7; // 周一为第一天
  for (let i = 0; i < offset; i++) html += '<div class="calendar-day"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isToday = d === today.getDate();
    const checkedIn = checkins[dateStr] && checkins[dateStr].length > 0;
    const isPast = new Date(dateStr) < new Date(todayStr());
    let cls = 'calendar-day';
    if (isToday) cls += ' today';
    else if (checkedIn) cls += ' completed';
    else if (isPast && new Date(dateStr) >= start) cls += ' missed';
    else cls += ' future';
    html += `<div class="${cls}">${d}</div>`;
  }
  html += '</div>';
  cal.innerHTML = html;
}

// ==========================================
// 语法知识库 / Грамматика
// ==========================================
function renderGrammar() {
  const container = document.getElementById('grammar-content');
  if (!container) return;
  // 标签页
  let tabsHtml = '<div class="grammar-tabs">';
  for (const [key, data] of Object.entries(GRAMMAR_DATA)) {
    tabsHtml += `<div class="grammar-tab${APP.currentGrammarTopic === key ? ' active' : ''}" onclick="APP.currentGrammarTopic='${key}';renderGrammar()">${data.icon} ${data.title}</div>`;
  }
  tabsHtml += '</div>';
  const topic = GRAMMAR_DATA[APP.currentGrammarTopic];
  let contentHtml = '<div class="grammar-content">';
  if (topic) {
    topic.sections.forEach(section => {
      contentHtml += `<div class="grammar-section"><h2>${section.title}</h2><p style="color:var(--text-secondary);margin-bottom:16px">${section.content}</p>`;
      if (section.table) {
        contentHtml += '<table class="grammar-table"><thead><tr>';
        section.table.headers.forEach(h => { contentHtml += `<th>${h}</th>`; });
        contentHtml += '</tr></thead><tbody>';
        section.table.rows.forEach(row => {
          contentHtml += '<tr>';
          row.forEach((cell, i) => {
            const cls = i > 0 ? ' class="russian-text"' : '';
            contentHtml += `<td${cls}>${cell}</td>`;
          });
          contentHtml += '</tr>';
        });
        contentHtml += '</tbody></table>';
      }
      if (section.examples) {
        contentHtml += '<h3>例句 / Примеры</h3>';
        section.examples.forEach(ex => {
          contentHtml += `<div class="example-sentence">
            <div class="ru">${ex.ru} <button class="speak-btn" onclick="event.stopPropagation();speak('${ex.ru.replace(/'/g, "\\'")}')">🔊</button></div>
            <div class="zh">${ex.zh}</div>
          </div>`;
        });
      }
      contentHtml += '</div><hr style="border-color:var(--border);margin:24px 0">';
    });
  }
  contentHtml += '</div>';
  container.innerHTML = tabsHtml + contentHtml;
}

// ==========================================
// 练习系统 / Упражнения
// ==========================================
function renderExercises() {
  const container = document.getElementById('exercises-content');
  if (!container) return;
  if (!APP.currentExerciseCategory) {
    // 显示练习类型选择
    let html = '<div class="card-grid">';
    for (const [key, data] of Object.entries(EXERCISES_DATA)) {
      const stats = Store.getStats().byCategory[key];
      const done = stats ? stats.total : 0;
      const total = data.questions.length;
      html += `<div class="card" style="cursor:pointer" onclick="startExercise('${key}')">
        <div class="card-title">${data.icon} ${data.title}</div>
        <p style="color:var(--text-secondary);margin:8px 0;font-size:13px">共 ${total} 题 | 已做 ${done} 题</p>
        <div class="progress-mini-bar"><div class="progress-mini-fill" style="width:${total > 0 ? (done / total) * 100 : 0}%"></div></div>
      </div>`;
    }
    html += '</div>';
    container.innerHTML = html;
  } else {
    renderQuestion();
  }
}

function startExercise(category) {
  APP.currentExerciseCategory = category;
  APP.currentQuestionIndex = 0;
  APP.exerciseAnswered = false;
  renderExercises();
}

function renderQuestion() {
  const container = document.getElementById('exercises-content');
  const category = EXERCISES_DATA[APP.currentExerciseCategory];
  if (!category) return;
  const questions = category.questions;
  const q = questions[APP.currentQuestionIndex];
  const total = questions.length;
  const current = APP.currentQuestionIndex + 1;

  let html = `
    <div style="margin-bottom:16px"><button class="btn btn-secondary" onclick="APP.currentExerciseCategory=null;renderExercises()">← 返回题型选择</button></div>
    <div class="exercise-progress">
      <div class="exercise-progress-bar"><div class="exercise-progress-fill" style="width:${(current / total) * 100}%"></div></div>
      <span class="exercise-progress-text">${current}/${total}</span>
    </div>
    <div class="question-card">
      <div class="question-number">${category.title} — 第 ${current} 题</div>
      <div class="question-text">${q.text} <button class="speak-btn" onclick="speak('${q.text.replace(/___/g, '').replace(/'/g, "\\'").replace(/\(.*?\)/g, '')}')">🔊</button></div>
  `;

  if (category.type === 'choice') {
    html += '<div class="options-list" id="options-list">';
    q.options.forEach((opt, i) => {
      html += `<div class="option-item" id="opt-${i}" onclick="selectOption(${i}, ${q.correct})">
        <div class="option-letter">${String.fromCharCode(65 + i)}</div>
        <span>${opt}</span>
      </div>`;
    });
    html += '</div>';
  } else if (category.type === 'fill') {
    html += `<input class="fill-input" id="fill-input" placeholder="输入答案 / Введите ответ..." autocomplete="off">
      <div style="margin-top:8px;font-size:12px;color:var(--text-muted)">💡 提示: ${q.hint || ''}</div>
      <button class="btn btn-primary" style="margin-top:12px" onclick="checkFillAnswer()">提交答案 / Проверить</button>`;
  } else if (category.type === 'translation') {
    html += `<textarea class="dictation-area" id="translation-input" placeholder="请输入俄语翻译 / Переведите на русский..." rows="3"></textarea>
      <button class="btn btn-primary" style="margin-top:12px" onclick="checkTranslation()">提交 / Проверить</button>`;
  }

  html += '<div id="answer-feedback"></div></div>';
  html += `<div style="display:flex;gap:12px;margin-top:16px">
    <button class="btn btn-secondary" onclick="prevQuestion()" ${current <= 1 ? 'disabled' : ''}>← 上一题</button>
    <button class="btn btn-primary" onclick="nextQuestion()" id="next-btn">下一题 →</button>
  </div>`;
  container.innerHTML = html;
}

function selectOption(selected, correct) {
  if (APP.exerciseAnswered) return;
  APP.exerciseAnswered = true;
  const isCorrect = selected === correct;
  const q = EXERCISES_DATA[APP.currentExerciseCategory].questions[APP.currentQuestionIndex];
  Store.recordAnswer(APP.currentExerciseCategory, isCorrect);
  if (!isCorrect) Store.addMistake(q);
  document.getElementById('opt-' + selected).classList.add(isCorrect ? 'correct' : 'wrong');
  if (!isCorrect) document.getElementById('opt-' + correct).classList.add('correct');
  document.getElementById('answer-feedback').innerHTML = `
    <div class="answer-explanation ${isCorrect ? 'correct' : 'wrong'}">
      ${isCorrect ? '✅ 正确！Правильно!' : '❌ 错误 / Неправильно'}<br>
      <span style="color:var(--text-secondary)">${q.explanation}</span>
    </div>`;
}

function checkFillAnswer() {
  if (APP.exerciseAnswered) return;
  APP.exerciseAnswered = true;
  const input = document.getElementById('fill-input');
  const q = EXERCISES_DATA[APP.currentExerciseCategory].questions[APP.currentQuestionIndex];
  const userAnswer = input.value.trim().toLowerCase();
  const correctAnswer = q.answer.toLowerCase();
  const isCorrect = userAnswer === correctAnswer;
  Store.recordAnswer(APP.currentExerciseCategory, isCorrect);
  if (!isCorrect) Store.addMistake(q);
  input.classList.add(isCorrect ? 'correct' : 'wrong');
  input.disabled = true;
  document.getElementById('answer-feedback').innerHTML = `
    <div class="answer-explanation ${isCorrect ? 'correct' : 'wrong'}">
      ${isCorrect ? '✅ 正确！' : `❌ 错误。正确答案: <span class="correct-answer">${q.answer}</span>`}<br>
      <span style="color:var(--text-secondary)">${q.explanation}</span>
    </div>`;
}

function checkTranslation() {
  if (APP.exerciseAnswered) return;
  APP.exerciseAnswered = true;
  const input = document.getElementById('translation-input');
  const q = EXERCISES_DATA[APP.currentExerciseCategory].questions[APP.currentQuestionIndex];
  const userText = input.value.trim();
  const hasKeywords = q.keywords.filter(k => userText.toLowerCase().includes(k.toLowerCase()));
  const score = q.keywords.length > 0 ? Math.round((hasKeywords.length / q.keywords.length) * 100) : 0;
  const isCorrect = score >= 70;
  Store.recordAnswer(APP.currentExerciseCategory, isCorrect);
  if (!isCorrect) Store.addMistake(q);
  document.getElementById('answer-feedback').innerHTML = `
    <div class="answer-explanation ${isCorrect ? 'correct' : 'wrong'}">
      <strong>参考答案:</strong> <span class="russian-text">${q.answer}</span>
      <button class="speak-btn" onclick="speak('${q.answer.replace(/'/g, "\\'")}')">🔊</button><br>
      <strong>关键词匹配:</strong> ${hasKeywords.length}/${q.keywords.length} (${score}%)<br>
      <span style="color:var(--text-secondary)">${q.explanation}</span>
    </div>`;
}

function nextQuestion() {
  const category = EXERCISES_DATA[APP.currentExerciseCategory];
  if (APP.currentQuestionIndex < category.questions.length - 1) {
    APP.currentQuestionIndex++;
    APP.exerciseAnswered = false;
    renderQuestion();
  } else {
    showToast('本组练习已完成！🎉', 'success');
    APP.currentExerciseCategory = null;
    renderExercises();
  }
}

function prevQuestion() {
  if (APP.currentQuestionIndex > 0) {
    APP.currentQuestionIndex--;
    APP.exerciseAnswered = false;
    renderQuestion();
  }
}

// ==========================================
// 词汇本 / Словарь
// ==========================================
function renderVocabulary() {
  const container = document.getElementById('vocabulary-content');
  if (!container) return;
  const starred = Store.getStarredVocab();
  let filterCat = 'all';
  let searchTerm = '';

  function render() {
    let filtered = VOCABULARY_DATA;
    if (filterCat === 'starred') filtered = filtered.filter(v => starred.includes(v.word));
    else if (filterCat !== 'all') filtered = filtered.filter(v => v.category === filterCat);
    if (searchTerm) filtered = filtered.filter(v => v.word.includes(searchTerm) || v.translation.includes(searchTerm));

    let html = `<div class="vocab-search">
      <input type="text" id="vocab-search-input" placeholder="搜索词汇... / Поиск..." value="${searchTerm}">
      <button class="btn btn-primary" onclick="document.getElementById('vocab-search-input').value='';renderVocabulary()">清除</button>
    </div>`;
    html += '<div class="grammar-tabs" style="margin-bottom:16px">';
    html += `<div class="grammar-tab ${filterCat === 'all' ? 'active' : ''}" onclick="vocabFilter='all';renderVocabulary()">全部 (${VOCABULARY_DATA.length})</div>`;
    html += `<div class="grammar-tab ${filterCat === 'starred' ? 'active' : ''}" onclick="vocabFilter='starred';renderVocabulary()">⭐ 收藏 (${starred.length})</div>`;
    for (const [key, cat] of Object.entries(VOCAB_CATEGORIES)) {
      const count = VOCABULARY_DATA.filter(v => v.category === key).length;
      if (count > 0) html += `<div class="grammar-tab ${filterCat === key ? 'active' : ''}" onclick="vocabFilter='${key}';renderVocabulary()">${cat.icon} ${cat.name.split('/')[0].trim()} (${count})</div>`;
    }
    html += '</div>';
    html += '<div class="vocab-list">';
    filtered.forEach(v => {
      const isStarred = starred.includes(v.word);
      html += `<div class="vocab-item">
        <div class="vocab-word">${v.word} <button class="speak-btn" onclick="event.stopPropagation();speak('${v.word}')">🔊</button></div>
        <div class="vocab-translation">${v.translation} <span style="color:var(--text-muted);font-size:11px">(${v.gender})</span></div>
        <div class="vocab-case-tag" onclick="showVocabDetail('${v.word}')" style="cursor:pointer">查看变格</div>
        <div class="vocab-star ${isStarred ? 'starred' : ''}" onclick="Store.toggleStarVocab('${v.word}');renderVocabulary()">★</div>
      </div>`;
    });
    if (filtered.length === 0) html += '<div class="empty-state"><div class="empty-icon">📭</div><div class="empty-text">暂无词汇</div></div>';
    html += '</div>';
    container.innerHTML = html;
    // 搜索监听
    const si = document.getElementById('vocab-search-input');
    if (si) si.addEventListener('input', (e) => { searchTerm = e.target.value; render(); });
  }

  // 使用全局变量简化筛选
  if (typeof vocabFilter !== 'undefined') filterCat = vocabFilter;
  render();
}

function showVocabDetail(word) {
  const v = VOCABULARY_DATA.find(v => v.word === word);
  if (!v || !v.cases) return;
  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
  overlay.innerHTML = `<div class="modal">
    <div class="modal-title">${v.word} — ${v.translation} (${v.gender})</div>
    <table class="grammar-table">
      <tr><td>Им. (1格)</td><td class="russian-text">${v.word}</td></tr>
      <tr><td>Род. (2格)</td><td class="russian-text">${v.cases.gen}</td></tr>
      <tr><td>Дат. (3格)</td><td class="russian-text">${v.cases.dat}</td></tr>
      <tr><td>Вин. (4格)</td><td class="russian-text">${v.cases.acc}</td></tr>
      <tr><td>Тв. (5格)</td><td class="russian-text">${v.cases.inst}</td></tr>
      <tr><td>Пр. (6格)</td><td class="russian-text">${v.cases.prep}</td></tr>
    </table>
    <div class="example-sentence" style="margin-top:12px">
      <div class="ru">${v.example} <button class="speak-btn" onclick="speak('${v.example.replace(/'/g, "\\'")}')">🔊</button></div>
      <div class="zh">${v.exampleZh}</div>
    </div>
    <button class="btn btn-secondary" style="margin-top:16px;width:100%" onclick="this.closest('.modal-overlay').remove()">关闭 / Закрыть</button>
  </div>`;
  document.body.appendChild(overlay);
}

// ==========================================
// 听力训练 / Аудирование
// ==========================================
function renderListening() {
  const container = document.getElementById('listening-content');
  if (!container) return;
  const texts = SCHEDULE_DATA.listeningTexts;
  let html = '<div class="card-grid">';
  texts.forEach((t, i) => {
    html += `<div class="card" style="cursor:pointer" onclick="startListening(${i})">
      <div class="card-title">🎧 ${t.title}</div>
      <div style="font-size:12px;color:var(--text-muted);margin-top:4px">难度: ${'⭐'.repeat(t.level)}</div>
    </div>`;
  });
  html += '</div><div id="listening-player-area"></div>';
  container.innerHTML = html;
}

function startListening(index) {
  const t = SCHEDULE_DATA.listeningTexts[index];
  const area = document.getElementById('listening-player-area');
  area.innerHTML = `
    <div class="listening-player" style="margin-top:24px">
      <h3 style="margin-bottom:16px">${t.title}</h3>
      <div class="player-controls">
        <button class="play-btn" onclick="speak('${t.text.replace(/'/g, "\\'")}', APP.speechRate)">▶</button>
        <div class="speed-control">
          <button class="speed-btn ${APP.speechRate === 0.6 ? 'active' : ''}" onclick="APP.speechRate=0.6;this.parentElement.querySelectorAll('.speed-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active')">0.6x</button>
          <button class="speed-btn ${APP.speechRate === 0.8 ? 'active' : ''}" onclick="APP.speechRate=0.8;this.parentElement.querySelectorAll('.speed-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active')">0.8x</button>
          <button class="speed-btn ${APP.speechRate === 1 ? 'active' : ''}" onclick="APP.speechRate=1;this.parentElement.querySelectorAll('.speed-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active')">1x</button>
          <button class="speed-btn ${APP.speechRate === 1.2 ? 'active' : ''}" onclick="APP.speechRate=1.2;this.parentElement.querySelectorAll('.speed-btn').forEach(b=>b.classList.remove('active'));this.classList.add('active')">1.2x</button>
        </div>
        <button class="btn btn-secondary btn-sm" onclick="window.speechSynthesis.cancel()">⏹ 停止</button>
      </div>
      <h4 style="margin:16px 0 8px;color:var(--accent-cyan)">📝 听写练习 / Диктант</h4>
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:8px">听完后尝试写下你听到的内容：</p>
      <textarea class="dictation-area" id="dictation-input" placeholder="输入你听到的内容..."></textarea>
      <div style="margin-top:8px;display:flex;gap:8px">
        <button class="btn btn-primary" onclick="checkDictation('${t.text.replace(/'/g, "\\'")}')">对照答案</button>
        <button class="btn btn-secondary" onclick="document.getElementById('dictation-result').innerHTML='<div class=\\'example-sentence\\' style=\\'margin-top:8px\\'><div class=\\'ru\\'>${t.text.replace(/'/g, "\\'")}</div><div class=\\'zh\\'>${t.translation.replace(/'/g, "\\'")}</div></div>'">显示原文</button>
      </div>
      <div id="dictation-result"></div>
    </div>
  `;
}

function checkDictation(originalText) {
  const input = document.getElementById('dictation-input').value.trim();
  if (!input) { showToast('请先输入听写内容', 'error'); return; }
  const original = originalText.toLowerCase().replace(/[.,!?;:—–]/g, '').split(/\s+/);
  const user = input.toLowerCase().replace(/[.,!?;:—–]/g, '').split(/\s+/);
  let correct = 0;
  original.forEach(w => { if (user.includes(w)) correct++; });
  const score = Math.round((correct / original.length) * 100);
  document.getElementById('dictation-result').innerHTML = `
    <div class="answer-explanation ${score >= 70 ? 'correct' : 'wrong'}" style="margin-top:12px">
      <strong>匹配度: ${score}%</strong> (${correct}/${original.length} 词匹配)<br>
      ${score >= 90 ? '🌟 优秀！Отлично!' : score >= 70 ? '👍 不错！Хорошо!' : score >= 50 ? '💪 继续努力！' : '📚 需要多练习听力'}
    </div>`;
}

// ==========================================
// 朗读练习 / Чтение вслух
// ==========================================
function renderReading() {
  const container = document.getElementById('reading-content');
  if (!container) return;
  const texts = SCHEDULE_DATA.readingTexts;
  let html = '<div class="card-grid">';
  texts.forEach((t, i) => {
    html += `<div class="card" style="cursor:pointer" onclick="startReading(${i})">
      <div class="card-title">📖 ${t.title}</div>
      <div style="font-size:12px;color:var(--text-muted);margin-top:4px">难度: ${'⭐'.repeat(t.level)}</div>
    </div>`;
  });
  html += '</div><div id="reading-area"></div>';
  container.innerHTML = html;
}

function startReading(index) {
  const t = SCHEDULE_DATA.readingTexts[index];
  const words = t.text.split(/\s+/);
  const area = document.getElementById('reading-area');
  area.innerHTML = `
    <div class="card" style="margin-top:24px">
      <h3 style="margin-bottom:16px">📖 ${t.title}</h3>
      <div class="reading-text" id="reading-words">${words.map((w, i) => `<span class="word" id="rw-${i}" onclick="speak('${w.replace(/'/g, "\\'")}')">${w}</span>`).join(' ')}</div>
      <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-primary" onclick="speak('${t.text.replace(/'/g, "\\'")}', 0.8)">🔊 朗读全文</button>
        <button class="btn btn-secondary" onclick="startSpeechRecognition(${index})">🎤 开始录音对比</button>
        <button class="btn btn-secondary" onclick="window.speechSynthesis.cancel()">⏹ 停止</button>
      </div>
      <div id="speech-result"></div>
      <div class="example-sentence" style="margin-top:16px">
        <div class="zh">${t.translation}</div>
      </div>
    </div>
  `;
}

function startSpeechRecognition(textIndex) {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) { showToast('浏览器不支持语音识别，请使用 Chrome', 'error'); return; }
  const r = new SR();
  r.lang = 'ru-RU';
  r.interimResults = false;
  r.maxAlternatives = 1;
  r.continuous = true;
  const t = SCHEDULE_DATA.readingTexts[textIndex];
  const resultDiv = document.getElementById('speech-result');
  resultDiv.innerHTML = '<div class="recording-indicator"><div class="dot"></div>录音中... 请朗读上方文本 / Говорите...</div>';
  r.onresult = (e) => {
    let transcript = '';
    for (let i = 0; i < e.results.length; i++) transcript += e.results[i][0].transcript + ' ';
    compareReading(t.text, transcript.trim());
  };
  r.onerror = () => { resultDiv.innerHTML = '<div style="color:var(--accent-red)">录音出错，请重试</div>'; };
  r.onend = () => {
    if (resultDiv.querySelector('.recording-indicator')) resultDiv.innerHTML = '<div style="color:var(--text-muted)">录音结束</div>';
  };
  r.start();
  // 15秒后自动停止
  setTimeout(() => r.stop(), 15000);
}

function compareReading(original, spoken) {
  const origWords = original.toLowerCase().replace(/[.,!?;:—–«»]/g, '').split(/\s+/);
  const spokenWords = spoken.toLowerCase().replace(/[.,!?;:—–«»]/g, '').split(/\s+/);
  // 标记每个原文单词
  origWords.forEach((w, i) => {
    const el = document.getElementById('rw-' + i);
    if (!el) return;
    const cleanWord = w.replace(/[.,!?;:—–«»]/g, '');
    if (spokenWords.some(sw => sw === cleanWord || levenshtein(sw, cleanWord) <= 2)) {
      el.classList.add('correct');
      el.classList.remove('incorrect');
    } else {
      el.classList.add('incorrect');
      el.classList.remove('correct');
    }
  });
  const correct = document.querySelectorAll('.word.correct').length;
  const total = origWords.length;
  document.getElementById('speech-result').innerHTML = `
    <div class="answer-explanation ${correct / total >= 0.7 ? 'correct' : 'wrong'}" style="margin-top:12px">
      <strong>朗读准确度: ${Math.round((correct / total) * 100)}%</strong><br>
      <span style="color:var(--accent-green)">绿色</span> = 正确 | <span style="color:var(--accent-red)">红色</span> = 需要改进<br>
      你的发音: <em>${spoken}</em>
    </div>`;
}

// 编辑距离
function levenshtein(a, b) {
  const m = a.length, n = b.length;
  const d = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) d[i][0] = i;
  for (let j = 0; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}

// ==========================================
// 错题本 / Книга ошибок
// ==========================================
function renderMistakes() {
  const container = document.getElementById('mistakes-content');
  if (!container) return;
  const mistakes = Store.getMistakes();
  if (mistakes.length === 0) {
    container.innerHTML = '<div class="empty-state"><div class="empty-icon">🎉</div><div class="empty-text">暂无错题 / Нет ошибок!</div><div class="empty-hint">做题时错误的题目会自动收录到这里</div></div>';
    return;
  }
  const active = mistakes.filter(m => !m.mastered);
  const mastered = mistakes.filter(m => m.mastered);
  let html = `<div style="margin-bottom:16px;color:var(--text-secondary)">共 ${mistakes.length} 道错题，其中 ${active.length} 道待掌握</div>`;
  const renderCards = (list) => {
    list.forEach(m => {
      html += `<div class="mistake-card ${m.mastered ? 'mastered' : ''}">
        <div class="mistake-header">
          <strong>${m.text}</strong>
          <span class="mistake-count">错 ${m.count} 次</span>
        </div>
        <div style="color:var(--text-secondary);font-size:13px;margin-bottom:8px">${m.explanation || ''}</div>
        ${m.answer ? `<div style="color:var(--accent-green);font-size:13px">正确答案: ${m.answer}</div>` : ''}
        ${m.options ? `<div style="color:var(--accent-green);font-size:13px">正确答案: ${m.options[m.correct]}</div>` : ''}
        <div style="margin-top:8px;display:flex;gap:8px">
          <button class="btn btn-sm ${m.mastered ? 'btn-secondary' : 'btn-success'}" onclick="Store.toggleMastered('${m.id}');renderMistakes()">
            ${m.mastered ? '标记未掌握' : '✅ 标记已掌握'}
          </button>
        </div>
      </div>`;
    });
  };
  if (active.length > 0) { html += '<h3 style="margin-bottom:12px;color:var(--accent-red)">❌ 待掌握</h3>'; renderCards(active); }
  if (mastered.length > 0) { html += '<h3 style="margin:20px 0 12px;color:var(--accent-green)">✅ 已掌握</h3>'; renderCards(mastered); }
  container.innerHTML = html;
}

// ==========================================
// 模拟考试 / Пробный экзамен
// ==========================================
function renderExam() {
  const container = document.getElementById('exam-content');
  if (!container) return;
  container.innerHTML = `
    <div class="card" style="text-align:center;max-width:600px;margin:0 auto">
      <div style="font-size:48px;margin-bottom:16px">📝</div>
      <h2>俄语专四模拟考试</h2>
      <h3 style="color:var(--text-russian)">Пробный экзамен ТРЯ-4</h3>
      <p style="color:var(--text-secondary);margin:16px 0">从所有题库中随机抽取30道题，限时45分钟</p>
      <div style="display:flex;gap:12px;justify-content:center;margin-top:24px">
        <button class="btn btn-primary btn-lg" onclick="startMockExam(30, 45)">开始考试 (30题/45分钟)</button>
        <button class="btn btn-secondary btn-lg" onclick="startMockExam(15, 20)">快速模拟 (15题/20分钟)</button>
      </div>
    </div>
    <div id="exam-area"></div>
  `;
}

function startMockExam(count, minutes) {
  // 从所有分类中随机抽题
  let allQuestions = [];
  for (const [key, data] of Object.entries(EXERCISES_DATA)) {
    data.questions.forEach(q => allQuestions.push({ ...q, category: key, type: data.type }));
  }
  allQuestions = shuffleArray(allQuestions).slice(0, count);
  APP.examQuestions = allQuestions;
  APP.examIndex = 0;
  APP.examAnswers = new Array(count).fill(null);
  APP.examTimeRemaining = minutes * 60;
  APP.exerciseAnswered = false;

  // 启动计时器
  if (APP.examTimer) clearInterval(APP.examTimer);
  APP.examTimer = setInterval(() => {
    APP.examTimeRemaining--;
    updateExamTimer();
    if (APP.examTimeRemaining <= 0) { clearInterval(APP.examTimer); finishExam(); }
  }, 1000);

  renderExamQuestion();
}

function updateExamTimer() {
  const el = document.getElementById('exam-timer-display');
  if (!el) return;
  const m = Math.floor(APP.examTimeRemaining / 60);
  const s = APP.examTimeRemaining % 60;
  el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  const timer = el.closest('.exam-timer');
  if (timer) {
    timer.classList.remove('warning', 'danger');
    if (APP.examTimeRemaining < 300) timer.classList.add('danger');
    else if (APP.examTimeRemaining < 600) timer.classList.add('warning');
  }
}

function renderExamQuestion() {
  const area = document.getElementById('exam-area') || document.getElementById('exam-content');
  const q = APP.examQuestions[APP.examIndex];
  const total = APP.examQuestions.length;
  const current = APP.examIndex + 1;
  const m = Math.floor(APP.examTimeRemaining / 60);
  const s = APP.examTimeRemaining % 60;

  let html = `
    <div class="exam-timer" style="margin-top:20px">
      <div>第 ${current}/${total} 题</div>
      <div class="timer-display" id="exam-timer-display">${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}</div>
      <button class="btn btn-danger btn-sm" onclick="finishExam()">交卷</button>
    </div>
    <div class="question-card">
      <div class="question-text">${q.text}</div>
  `;
  if (q.type === 'choice' && q.options) {
    html += '<div class="options-list">';
    q.options.forEach((opt, i) => {
      html += `<div class="option-item" onclick="examSelectOption(${i})"><div class="option-letter">${String.fromCharCode(65 + i)}</div><span>${opt}</span></div>`;
    });
    html += '</div>';
  } else {
    html += `<input class="fill-input" id="exam-fill-input" placeholder="输入答案..." onkeydown="if(event.key==='Enter')examSubmitFill()">
    <button class="btn btn-primary" style="margin-top:8px" onclick="examSubmitFill()">确认</button>`;
  }
  html += `</div><div style="display:flex;gap:8px;margin-top:12px">
    <button class="btn btn-secondary" onclick="examPrev()" ${current <= 1 ? 'disabled' : ''}>← 上一题</button>
    <button class="btn btn-primary" onclick="examNext()">下一题 →</button>
  </div>`;
  area.innerHTML = html;
}

function examSelectOption(i) {
  APP.examAnswers[APP.examIndex] = i;
  document.querySelectorAll('.option-item').forEach((el, idx) => {
    el.classList.toggle('selected', idx === i);
    el.querySelector('.option-letter').style.cssText = idx === i ? '' : '';
  });
  setTimeout(() => examNext(), 500);
}

function examSubmitFill() {
  const input = document.getElementById('exam-fill-input');
  if (input) { APP.examAnswers[APP.examIndex] = input.value.trim(); examNext(); }
}

function examNext() {
  if (APP.examIndex < APP.examQuestions.length - 1) { APP.examIndex++; renderExamQuestion(); }
  else finishExam();
}

function examPrev() {
  if (APP.examIndex > 0) { APP.examIndex--; renderExamQuestion(); }
}

function finishExam() {
  if (APP.examTimer) clearInterval(APP.examTimer);
  let correct = 0;
  APP.examQuestions.forEach((q, i) => {
    let isCorrect = false;
    if (q.type === 'choice') isCorrect = APP.examAnswers[i] === q.correct;
    else if (q.answer) isCorrect = String(APP.examAnswers[i]).toLowerCase().trim() === q.answer.toLowerCase().trim();
    if (isCorrect) correct++;
    Store.recordAnswer(q.category || 'exam', isCorrect);
    if (!isCorrect && APP.examAnswers[i] !== null) Store.addMistake(q);
  });
  const total = APP.examQuestions.length;
  const score = Math.round((correct / total) * 100);
  const area = document.getElementById('exam-area') || document.getElementById('exam-content');
  area.innerHTML = `
    <div class="card" style="text-align:center;max-width:600px;margin:24px auto">
      <div style="font-size:64px;margin-bottom:16px">${score >= 80 ? '🏆' : score >= 60 ? '👍' : '💪'}</div>
      <h2>考试结果 / Результат</h2>
      <div class="stat-value" style="font-size:48px;margin:16px 0">${score}%</div>
      <p>正确 ${correct}/${total} 题</p>
      <p style="color:var(--text-secondary);margin-top:8px">${score >= 80 ? '优秀！Отлично!' : score >= 60 ? '及格，继续努力！Хорошо, но можно лучше!' : '需要多加练习！Нужно больше тренироваться!'}</p>
      <button class="btn btn-primary btn-lg" style="margin-top:24px" onclick="renderExam()">返回</button>
    </div>`;
}

// ==========================================
// 学习计划 / Учебный план
// ==========================================
function renderSchedule() {
  const container = document.getElementById('schedule-content');
  if (!container) return;
  const currentWeek = getCurrentWeek();
  let html = '';
  SCHEDULE_DATA.weeks.forEach((w, i) => {
    const isCurrent = i === currentWeek;
    const isPast = i < currentWeek;
    html += `<div class="card" style="margin-bottom:16px;${isCurrent ? 'border-color:var(--primary);box-shadow:var(--shadow-glow)' : ''};${isPast ? 'opacity:0.6' : ''}">
      <div class="card-header">
        <div class="card-title">${isCurrent ? '📍 ' : isPast ? '✅ ' : '🔜 '}第${w.week}周: ${w.title}</div>
        <span style="font-size:12px;color:var(--text-muted)">${w.dateRange}</span>
      </div>
      <ul style="color:var(--text-secondary);font-size:14px;padding-left:20px">
        ${w.focus.map(f => `<li>${f}</li>`).join('')}
      </ul>
    </div>`;
  });
  container.innerHTML = html;
}

// ==========================================
// 侧边栏进度更新
// ==========================================
function updateSidebarProgress() {
  const stats = Store.getStats();
  const totalQ = Object.values(EXERCISES_DATA).reduce((sum, d) => sum + d.questions.length, 0);
  const pct = totalQ > 0 ? Math.min(100, Math.round((stats.total / totalQ) * 100)) : 0;
  const fill = document.getElementById('sidebar-progress-fill');
  const text = document.getElementById('sidebar-progress-text');
  if (fill) fill.style.width = pct + '%';
  if (text) text.textContent = pct + '%';
}

// ==========================================
// 初始化 / Инициализация
// ==========================================
function initApp() {
  // 设置倒计时
  const cdNum = document.getElementById('countdown-num');
  if (cdNum) cdNum.textContent = daysUntilExam();
  // 导航事件
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => navigateTo(item.dataset.page));
  });
  // 默认页面
  navigateTo('dashboard');
  updateSidebarProgress();
  // 定时更新 + 自动同步
  setInterval(updateSidebarProgress, 30000);
  if (typeof startAutoSync === 'function') startAutoSync();
  // 显示管理员导航标题
  if (isAdmin) {
    const adminTitle = document.getElementById('nav-admin-title');
    if (adminTitle) adminTitle.style.display = 'block';
  }
}

// 页面加载完成后初始化（由 Firebase onAuthStateChanged 触发）
// document.addEventListener('DOMContentLoaded', initApp);
