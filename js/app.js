// =============================================
// Español Vivo — Main App Logic
// =============================================

const App = {
  state: {
    currentView: 'home',
    currentWeek: 0,
    currentDay: 0,
    currentSection: 0,
    score: 0,
    streak: 0,
    totalXP: 0,
    completedLessons: new Set(),
    quizAnswers: [],
    conversationHistory: [],
    isAILoading: false,
    timerInterval: null,
    secondsElapsed: 0,
    lastStudyDate: null,
  },

  init() {
    this.loadProgress();
    this.render();
    this.bindNav();
    this.startTimer();
    this.checkStreak();
  },

  loadProgress() {
    try {
      const saved = localStorage.getItem('espanol_vivo_progress');
      if (saved) {
        const data = JSON.parse(saved);
        this.state.score = data.score || 0;
        this.state.streak = data.streak || 0;
        this.state.totalXP = data.totalXP || 0;
        this.state.completedLessons = new Set(data.completedLessons || []);
        this.state.lastStudyDate = data.lastStudyDate || null;
      }
    } catch(e) {}
  },

  saveProgress() {
    try {
      localStorage.setItem('espanol_vivo_progress', JSON.stringify({
        score: this.state.score,
        streak: this.state.streak,
        totalXP: this.state.totalXP,
        completedLessons: [...this.state.completedLessons],
        lastStudyDate: new Date().toDateString()
      }));
    } catch(e) {}
  },

  checkStreak() {
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (this.state.lastStudyDate === yesterday) {
      // streak continues
    } else if (this.state.lastStudyDate !== today) {
      // streak broken if more than 1 day passed
      if (this.state.lastStudyDate && this.state.lastStudyDate !== yesterday) {
        this.state.streak = 0;
      }
    }
  },

  startTimer() {
    this.state.timerInterval = setInterval(() => {
      this.state.secondsElapsed++;
      const el = document.getElementById('timer-display');
      if (el) {
        const mins = Math.floor(this.state.secondsElapsed / 60);
        const secs = this.state.secondsElapsed % 60;
        el.textContent = `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}`;
      }
    }, 1000);
  },

  bindNav() {
    document.getElementById('nav-home')?.addEventListener('click', () => this.showView('home'));
    document.getElementById('nav-lessons')?.addEventListener('click', () => this.showView('lessons'));
    document.getElementById('nav-practice')?.addEventListener('click', () => this.showView('practice'));
    document.getElementById('nav-culture')?.addEventListener('click', () => this.showView('culture'));
    document.getElementById('nav-chat')?.addEventListener('click', () => this.showView('chat'));
  },

  showView(view) {
    this.state.currentView = view;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.getElementById(`nav-${view}`)?.classList.add('active');
    this.render();
  },

  render() {
    const main = document.getElementById('main-content');
    if (!main) return;
    switch(this.state.currentView) {
      case 'home': main.innerHTML = this.renderHome(); break;
      case 'lessons': main.innerHTML = this.renderLessons(); break;
      case 'lesson-detail': main.innerHTML = this.renderLessonDetail(); break;
      case 'practice': main.innerHTML = this.renderPractice(); break;
      case 'culture': main.innerHTML = this.renderCulture(); break;
      case 'chat': main.innerHTML = this.renderChat(); break;
    }
    this.bindViewEvents();
  },

  renderHome() {
    const curriculum = window.CURRICULUM;
    const totalLessons = curriculum.weeks.reduce((acc, w) => acc + w.days.length, 0);
    const completed = this.state.completedLessons.size;
    const pct = Math.round((completed / totalLessons) * 100);
    const nextWeek = curriculum.weeks[Math.min(Math.floor(completed / 2), curriculum.weeks.length - 1)];

    return `
      <div class="home-view">
        <div class="hero-banner">
          <div class="hero-content">
            <div class="hero-badge">¡Bienvenido!</div>
            <h1 class="hero-title">Español<br><span class="accent">Vivo</span></h1>
            <p class="hero-sub">20 minutos al día • Arte, Música, Historia Mexicana</p>
          </div>
          <div class="hero-art">
            <div class="aztec-sun"></div>
          </div>
        </div>

        <div class="stats-row">
          <div class="stat-card">
            <div class="stat-icon">🔥</div>
            <div class="stat-value">${this.state.streak}</div>
            <div class="stat-label">Días seguidos</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">⭐</div>
            <div class="stat-value">${this.state.totalXP}</div>
            <div class="stat-label">XP total</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">📚</div>
            <div class="stat-value">${completed}/${totalLessons}</div>
            <div class="stat-label">Lecciones</div>
          </div>
          <div class="stat-card">
            <div class="stat-icon">⏱</div>
            <div class="stat-value" id="timer-display">00:00</div>
            <div class="stat-label">Hoy</div>
          </div>
        </div>

        <div class="progress-section">
          <div class="progress-header">
            <span>Progreso total</span>
            <span>${pct}%</span>
          </div>
          <div class="progress-bar-bg">
            <div class="progress-bar-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <div class="next-lesson-card" data-action="start-next">
          <div class="nlc-week-badge">Semana ${nextWeek.week}</div>
          <div class="nlc-content">
            <div class="nlc-theme">${nextWeek.theme}</div>
            <div class="nlc-theme-en">${nextWeek.themeEn}</div>
            <div class="nlc-cta">
              <span>Comenzar lección →</span>
            </div>
          </div>
          <div class="nlc-icon">🎨</div>
        </div>

        <div class="quick-actions">
          <button class="quick-btn" data-action="go-practice">
            <span class="qb-icon">🎯</span>
            <span>Practicar</span>
          </button>
          <button class="quick-btn" data-action="go-culture">
            <span class="qb-icon">🎭</span>
            <span>Cultura</span>
          </button>
          <button class="quick-btn" data-action="go-chat">
            <span class="qb-icon">💬</span>
            <span>Chat IA</span>
          </button>
        </div>

        <div class="daily-phrase-card">
          <div class="dp-label">Frase del día</div>
          <div class="dp-phrase" id="daily-phrase">Cargando...</div>
          <div class="dp-translation" id="daily-translation"></div>
        </div>
      </div>
    `;
  },

  renderLessons() {
    const curriculum = window.CURRICULUM;
    return `
      <div class="lessons-view">
        <h2 class="view-title">Plan de Estudio</h2>
        <p class="view-subtitle">4 semanas • Arte, Música y Cultura Mexicana</p>
        <div class="weeks-list">
          ${curriculum.weeks.map((week, wi) => `
            <div class="week-card">
              <div class="week-header" data-week="${wi}">
                <div class="week-num">Semana ${week.week}</div>
                <div class="week-theme">${week.theme}</div>
                <div class="week-expand">▾</div>
              </div>
              <div class="week-culture-peek">
                <span class="culture-tag">🎨 ${week.culture.artist}</span>
              </div>
              <div class="week-days">
                ${week.days.map((day, di) => {
                  const key = `${wi}-${di}`;
                  const done = this.state.completedLessons.has(key);
                  return `
                    <button class="day-btn ${done ? 'done' : ''}" data-week="${wi}" data-day="${di}">
                      <span class="day-check">${done ? '✓' : (di + 1)}</span>
                      <span class="day-title">${day.title}</span>
                      <span class="day-focus">${day.focus}</span>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  renderLessonDetail() {
    const week = window.CURRICULUM.weeks[this.state.currentWeek];
    const day = week.days[this.state.currentDay];
    const sections = ['vocab', 'phrase', 'grammar', 'quiz'];
    const section = sections[this.state.currentSection];
    const key = `${this.state.currentWeek}-${this.state.currentDay}`;
    const done = this.state.completedLessons.has(key);

    return `
      <div class="lesson-view">
        <div class="lesson-header">
          <button class="back-btn" data-action="back-lessons">← Lecciones</button>
          <div class="lesson-progress-dots">
            ${sections.map((s, i) => `<span class="dot ${i <= this.state.currentSection ? 'active' : ''}"></span>`).join('')}
          </div>
          <div class="lesson-xp-badge">+20 XP</div>
        </div>

        <div class="lesson-culture-strip">
          <span class="lcs-label">🎨 Esta semana:</span>
          <span class="lcs-artist">${week.culture.artist}</span>
        </div>

        <h2 class="lesson-title">${day.title}</h2>
        <p class="lesson-focus">${day.focus}</p>

        ${section === 'vocab' ? `
          <div class="vocab-section">
            <h3 class="section-heading">Vocabulario</h3>
            <div class="vocab-grid">
              ${day.vocabulary.map(v => `
                <div class="vocab-card" data-es="${v.es}" data-en="${v.en}">
                  <div class="vc-es">${v.es}</div>
                  <div class="vc-pronunciation">[${v.pronunciation}]</div>
                  <div class="vc-en">${v.en}</div>
                  <button class="vc-speak" data-speak="${v.es}" title="Escuchar">🔊</button>
                </div>
              `).join('')}
            </div>
            <button class="section-next-btn" data-action="next-section">Siguiente →</button>
          </div>
        ` : ''}

        ${section === 'phrase' ? `
          <div class="phrase-section">
            <h3 class="section-heading">Frase Cultural</h3>
            <div class="big-phrase-card">
              <div class="bpc-es">"${day.phrase}"</div>
              <div class="bpc-en">${day.phraseEn}</div>
              <div class="bpc-artist">— ${week.culture.artist}</div>
            </div>
            <div class="culture-fact-card">
              <div class="cfc-title">Sabías que...</div>
              <div class="cfc-fact">${week.culture.fact}</div>
              <div class="cfc-fact-en">${week.culture.factEn}</div>
            </div>
            <button class="section-next-btn" data-action="next-section">Siguiente →</button>
          </div>
        ` : ''}

        ${section === 'grammar' ? `
          <div class="grammar-section">
            <h3 class="section-heading">Gramática</h3>
            <div class="grammar-card">
              <div class="gc-icon">📖</div>
              <div class="gc-text">${day.grammar}</div>
            </div>
            <div class="grammar-example">
              <strong>Practica:</strong> ¿Puedes crear una oración con estas palabras?
              <div class="example-words">
                ${day.vocabulary.slice(0,3).map(v => `<span class="example-word">${v.es}</span>`).join('')}
              </div>
            </div>
            <button class="section-next-btn" data-action="next-section">¡Al quiz! →</button>
          </div>
        ` : ''}

        ${section === 'quiz' ? this.renderQuiz(day, week, done) : ''}
      </div>
    `;
  },

  renderQuiz(day, week, done) {
    const questions = [
      {
        q: `¿Cómo se dice "${day.vocabulary[0].en}" en español?`,
        options: this.shuffleOptions(day.vocabulary[0].es, day.vocabulary.slice(1).map(v => v.es)),
        answer: day.vocabulary[0].es
      },
      {
        q: `¿Qué significa "${day.vocabulary[1].es}"?`,
        options: this.shuffleOptions(day.vocabulary[1].en, day.vocabulary.slice(2).map(v => v.en)),
        answer: day.vocabulary[1].en
      }
    ];

    return `
      <div class="quiz-section">
        <h3 class="section-heading">¡Quiz rápido!</h3>
        ${questions.map((q, qi) => `
          <div class="quiz-question" data-qi="${qi}">
            <div class="qq-text">${q.q}</div>
            <div class="qq-options">
              ${q.options.map(opt => `
                <button class="quiz-opt" data-answer="${opt}" data-correct="${q.answer}" data-qi="${qi}">
                  ${opt}
                </button>
              `).join('')}
            </div>
            <div class="qq-feedback" id="feedback-${qi}"></div>
          </div>
        `).join('')}
        ${done ? `
          <div class="lesson-complete-banner">
            <span>✓ Lección completada</span>
          </div>
        ` : `
          <button class="complete-lesson-btn" data-action="complete-lesson">
            ¡Completar lección! +20 XP
          </button>
        `}
      </div>
    `;
  },

  shuffleOptions(correct, others) {
    const opts = [correct, ...others.slice(0, 2)];
    return opts.sort(() => Math.random() - 0.5);
  },

  renderPractice() {
    const allVocab = [];
    window.CURRICULUM.weeks.forEach(week => {
      week.days.forEach(day => {
        day.vocabulary.forEach(v => allVocab.push(v));
      });
    });
    const shuffled = allVocab.sort(() => Math.random() - 0.5).slice(0, 8);

    return `
      <div class="practice-view">
        <h2 class="view-title">Práctica</h2>
        <div class="practice-tabs">
          <button class="ptab active" data-tab="flashcards">Tarjetas</button>
          <button class="ptab" data-tab="listen">Escuchar</button>
          <button class="ptab" data-tab="write">Escribir</button>
        </div>

        <div class="flashcard-area" id="flashcard-area">
          <div class="flashcard" id="flashcard" data-flipped="false">
            <div class="fc-front">
              <div class="fc-lang">Español</div>
              <div class="fc-word" id="fc-word">${shuffled[0]?.es || ''}</div>
              <div class="fc-pron" id="fc-pron">[${shuffled[0]?.pronunciation || ''}]</div>
            </div>
            <div class="fc-back">
              <div class="fc-lang">English</div>
              <div class="fc-word" id="fc-answer">${shuffled[0]?.en || ''}</div>
            </div>
          </div>
          <p class="fc-hint">Toca para voltear / Tap to flip</p>
          <div class="fc-controls">
            <button class="fc-btn fc-wrong" data-action="fc-wrong">✗ Repasar</button>
            <button class="fc-btn fc-right" data-action="fc-right">✓ ¡Lo sé!</button>
          </div>
        </div>

        <div class="practice-write-area" id="write-area" style="display:none">
          <div class="write-prompt">Traduce al español:</div>
          <div class="write-word" id="write-word">${shuffled[0]?.en || ''}</div>
          <input type="text" class="write-input" id="write-input" placeholder="Escribe aquí...">
          <button class="write-check-btn" data-action="check-write">Verificar</button>
          <div class="write-feedback" id="write-feedback"></div>
        </div>
      </div>
    `;
  },

  renderCulture() {
    const curriculum = window.CURRICULUM;
    return `
      <div class="culture-view">
        <h2 class="view-title">Arte y Cultura</h2>
        <p class="view-subtitle">Descubre México a través de su arte, música e historia</p>
        <div class="culture-grid">
          ${curriculum.weeks.map((week, i) => `
            <div class="culture-card">
              <div class="cc-week">Semana ${week.week}</div>
              <div class="cc-artist">${week.culture.artist}</div>
              <div class="cc-period">${week.culture.period}</div>
              <div class="cc-artwork-title">${week.culture.artwork}</div>
              <div class="cc-artwork-desc">${week.culture.artworkDesc}</div>
              <div class="cc-divider"></div>
              <div class="cc-fact-es">${week.culture.fact}</div>
              <div class="cc-fact-en">${week.culture.factEn}</div>
              <div class="cc-theme-badge">${week.theme}</div>
            </div>
          `).join('')}
        </div>

        <div class="history-timeline">
          <h3 class="timeline-title">Historia de México — Fechas clave</h3>
          <div class="timeline">
            ${[
              { year: '1325', es: 'Fundación de Tenochtitlán', en: 'Founding of Tenochtitlán (Aztec capital)' },
              { year: '1521', es: 'Conquista española', en: 'Spanish Conquest' },
              { year: '1810', es: 'Grito de Independencia', en: 'Mexican Independence begins' },
              { year: '1910', es: 'Revolución Mexicana', en: 'Mexican Revolution' },
              { year: '1953', es: 'Las mujeres votan por primera vez', en: 'Women vote for the first time' },
            ].map(e => `
              <div class="timeline-item">
                <div class="ti-year">${e.year}</div>
                <div class="ti-dot"></div>
                <div class="ti-content">
                  <div class="ti-es">${e.es}</div>
                  <div class="ti-en">${e.en}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  renderChat() {
    return `
      <div class="chat-view">
        <div class="chat-header">
          <div class="chat-avatar">🦅</div>
          <div>
            <div class="chat-name">Quetzal — Tu tutor de español</div>
            <div class="chat-sub">Powered by Claude AI • Habla español conmigo</div>
          </div>
        </div>

        <div class="chat-messages" id="chat-messages">
          <div class="msg assistant">
            <div class="msg-bubble">
              ¡Hola! Soy Quetzal, tu tutor virtual. Puedo ayudarte a practicar español, responder preguntas sobre gramática, y contarte más sobre la cultura mexicana. 
              <br><br>
              ¿Sobre qué quieres hablar hoy? Puedes escribirme en inglés o en español — ¡las dos están bien!
            </div>
          </div>
          <div class="msg assistant">
            <div class="msg-bubble suggestions-bubble">
              <div class="suggestion-label">Prueba preguntar:</div>
              <button class="suggestion-btn" data-suggestion="¿Cómo se dice 'I am learning' en español?">¿Cómo se dice 'I am learning'?</button>
              <button class="suggestion-btn" data-suggestion="Tell me about Frida Kahlo in Spanish">Tell me about Frida Kahlo</button>
              <button class="suggestion-btn" data-suggestion="Give me a short sentence to practice with the word familia">Practice sentence with 'familia'</button>
            </div>
          </div>
        </div>

        <div class="chat-input-area">
          <textarea class="chat-input" id="chat-input" placeholder="Escribe tu mensaje... (en español o inglés)" rows="2"></textarea>
          <button class="chat-send-btn" id="chat-send" data-action="send-chat">
            <span>Enviar</span>
            <span class="send-icon">→</span>
          </button>
        </div>
      </div>
    `;
  },

  bindViewEvents() {
    // Nav quick actions
    document.querySelectorAll('[data-action]').forEach(el => {
      el.addEventListener('click', (e) => {
        const action = el.dataset.action;
        this.handleAction(action, el, e);
      });
    });

    // Lesson day buttons
    document.querySelectorAll('.day-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        this.state.currentWeek = parseInt(btn.dataset.week);
        this.state.currentDay = parseInt(btn.dataset.day);
        this.state.currentSection = 0;
        this.state.currentView = 'lesson-detail';
        this.render();
      });
    });

    // Speak buttons
    document.querySelectorAll('[data-speak]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.speak(btn.dataset.speak);
      });
    });

    // Quiz options
    document.querySelectorAll('.quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const qi = btn.dataset.qi;
        const correct = btn.dataset.correct;
        const answer = btn.dataset.answer;
        const feedback = document.getElementById(`feedback-${qi}`);
        document.querySelectorAll(`.quiz-opt[data-qi="${qi}"]`).forEach(b => b.disabled = true);
        if (answer === correct) {
          btn.classList.add('correct');
          if (feedback) feedback.innerHTML = '✓ ¡Correcto!';
          this.state.score++;
        } else {
          btn.classList.add('wrong');
          document.querySelectorAll(`.quiz-opt[data-qi="${qi}"]`).forEach(b => {
            if (b.dataset.answer === correct) b.classList.add('correct');
          });
          if (feedback) feedback.innerHTML = `✗ La respuesta era: <strong>${correct}</strong>`;
        }
      });
    });

    // Practice tabs
    document.querySelectorAll('.ptab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.ptab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        const t = tab.dataset.tab;
        document.getElementById('flashcard-area').style.display = (t === 'flashcards' || t === 'listen') ? 'flex' : 'none';
        document.getElementById('write-area').style.display = t === 'write' ? 'block' : 'none';
      });
    });

    // Flashcard flip
    const fc = document.getElementById('flashcard');
    if (fc) {
      fc.addEventListener('click', () => {
        const flipped = fc.dataset.flipped === 'true';
        fc.dataset.flipped = String(!flipped);
        fc.classList.toggle('flipped', !flipped);
      });
    }

    // Chat
    const chatInput = document.getElementById('chat-input');
    const chatSend = document.getElementById('chat-send');
    if (chatInput && chatSend) {
      chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          this.sendChat();
        }
      });
      chatSend.addEventListener('click', () => this.sendChat());
    }

    // Chat suggestions
    document.querySelectorAll('.suggestion-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const chatInput = document.getElementById('chat-input');
        if (chatInput) {
          chatInput.value = btn.dataset.suggestion;
          this.sendChat();
        }
      });
    });

    // Daily phrase load
    if (document.getElementById('daily-phrase')) {
      this.loadDailyPhrase();
    }
  },

  handleAction(action, el, e) {
    switch(action) {
      case 'start-next':
      case 'go-lessons':
        this.showView('lessons');
        break;
      case 'go-practice':
        this.showView('practice');
        break;
      case 'go-culture':
        this.showView('culture');
        break;
      case 'go-chat':
        this.showView('chat');
        break;
      case 'back-lessons':
        this.showView('lessons');
        break;
      case 'next-section':
        this.state.currentSection = Math.min(this.state.currentSection + 1, 3);
        this.render();
        break;
      case 'complete-lesson': {
        const key = `${this.state.currentWeek}-${this.state.currentDay}`;
        this.state.completedLessons.add(key);
        this.state.totalXP += 20;
        this.state.streak = Math.max(1, this.state.streak);
        this.state.lastStudyDate = new Date().toDateString();
        this.saveProgress();
        this.showCompletionToast();
        this.render();
        break;
      }
      case 'fc-right':
      case 'fc-wrong':
        this.nextFlashcard();
        break;
      case 'check-write':
        this.checkWrite();
        break;
      case 'send-chat':
        this.sendChat();
        break;
    }
  },

  nextFlashcard() {
    const allVocab = [];
    window.CURRICULUM.weeks.forEach(week => {
      week.days.forEach(day => day.vocabulary.forEach(v => allVocab.push(v)));
    });
    const v = allVocab[Math.floor(Math.random() * allVocab.length)];
    const fc = document.getElementById('flashcard');
    if (fc) {
      fc.classList.remove('flipped');
      fc.dataset.flipped = 'false';
      setTimeout(() => {
        document.getElementById('fc-word').textContent = v.es;
        document.getElementById('fc-pron').textContent = `[${v.pronunciation}]`;
        document.getElementById('fc-answer').textContent = v.en;
      }, 150);
    }
  },

  checkWrite() {
    const input = document.getElementById('write-input');
    const feedback = document.getElementById('write-feedback');
    const allVocab = [];
    window.CURRICULUM.weeks.forEach(week => {
      week.days.forEach(day => day.vocabulary.forEach(v => allVocab.push(v)));
    });
    const current = document.getElementById('write-word')?.textContent;
    const match = allVocab.find(v => v.en === current);
    if (!match || !input || !feedback) return;
    const correct = input.value.trim().toLowerCase() === match.es.toLowerCase();
    feedback.innerHTML = correct
      ? `<span class="correct-msg">✓ ¡Perfecto! "${match.es}"</span>`
      : `<span class="wrong-msg">✗ La respuesta es: <strong>${match.es}</strong></span>`;
    if (correct) {
      this.state.totalXP += 5;
      this.saveProgress();
    }
    setTimeout(() => {
      const next = allVocab[Math.floor(Math.random() * allVocab.length)];
      document.getElementById('write-word').textContent = next.en;
      input.value = '';
      feedback.innerHTML = '';
    }, 2000);
  },

  speak(text) {
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'es-MX';
      utter.rate = 0.85;
      speechSynthesis.cancel();
      speechSynthesis.speak(utter);
    }
  },

  async loadDailyPhrase() {
    const phrases = [
      { es: "El arte es la mentira que nos hace ver la verdad.", en: "Art is the lie that shows us the truth. — Picasso" },
      { es: "Viva México, cabrones.", en: "Long live Mexico!" },
      { es: "La vida es sueño.", en: "Life is a dream." },
      { es: "Poco a poco se va lejos.", en: "Little by little one goes far." },
      { es: "El que busca, encuentra.", en: "He who seeks, finds." },
    ];
    const p = phrases[new Date().getDate() % phrases.length];
    document.getElementById('daily-phrase').textContent = p.es;
    document.getElementById('daily-translation').textContent = p.en;
  },

  async sendChat() {
    const input = document.getElementById('chat-input');
    if (!input || !input.value.trim() || this.state.isAILoading) return;

    const userMsg = input.value.trim();
    input.value = '';

    this.addChatMessage('user', userMsg);
    this.state.conversationHistory.push({ role: 'user', content: userMsg });
    this.state.isAILoading = true;

    const typingId = this.addChatMessage('assistant', '<span class="typing-dots"><span>.</span><span>.</span><span>.</span></span>', true);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          system: `You are Quetzal, a warm, encouraging Spanish tutor specializing in Mexican Spanish, culture, art, music, and history. 
          
Your role:
- Help users learn Spanish vocabulary, grammar, and pronunciation
- Share interesting facts about Mexican culture, art (Frida Kahlo, Diego Rivera, etc.), music (mariachi, cumbia, etc.), literature (Octavio Paz, Juan Rulfo), and history
- Correct Spanish mistakes gently and provide the correct form
- If a user writes in Spanish, respond primarily in Spanish but offer clarification in English
- If a user writes in English, respond in both Spanish and English
- Keep responses concise (3-5 sentences usually), engaging, and educational
- Use emojis occasionally to keep the tone warm
- Always encourage and celebrate progress
- Current lesson topics: greetings, family, colors, music, food, numbers`,
          messages: this.state.conversationHistory
        })
      });

      const data = await response.json();
      const reply = data.content?.[0]?.text || 'Lo siento, hubo un error. Please try again.';

      this.updateChatMessage(typingId, reply);
      this.state.conversationHistory.push({ role: 'assistant', content: reply });
    } catch (err) {
      this.updateChatMessage(typingId, 'Lo siento — there was a connection error. Please try again.');
    }

    this.state.isAILoading = false;
  },

  addChatMessage(role, content, isTemp = false) {
    const messages = document.getElementById('chat-messages');
    if (!messages) return null;
    const id = `msg-${Date.now()}`;
    const div = document.createElement('div');
    div.className = `msg ${role}`;
    div.id = id;
    div.innerHTML = `<div class="msg-bubble">${content}</div>`;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
    return id;
  },

  updateChatMessage(id, content) {
    const el = document.getElementById(id);
    if (el) {
      el.querySelector('.msg-bubble').innerHTML = content.replace(/\n/g, '<br>');
    }
  },

  showCompletionToast() {
    const toast = document.createElement('div');
    toast.className = 'completion-toast';
    toast.innerHTML = '🎉 ¡Lección completada! +20 XP';
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('show'), 100);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
