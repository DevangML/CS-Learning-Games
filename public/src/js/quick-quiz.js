// Quick Quiz: 3-5 randomized questions across topics, 60-second countdown
(function(){
  class QuickQuiz {
    constructor() {
      this.state = { q: [], idx: 0, score: 0, time: 60, timer: null };
      this.setupRoute();
    }

    setupRoute() {
      if (!window.router) return;
      window.router.route('/quick-quiz', this.show.bind(this), { title: 'Quick Quiz - SQL Mastery Quest' });
    }

    buildQuestionPool() {
      // Aggregate from THEORY_TOPICS quizzes if available; fallback to THEORY_QUIZZES
      const pool = [];
      if (window.THEORY_TOPICS) {
        Object.values(window.THEORY_TOPICS).forEach(t => {
          (t.quiz || []).forEach(q => pool.push(q));
        });
      }
      if (pool.length === 0 && window.THEORY_QUIZZES) {
        Object.values(window.THEORY_QUIZZES).forEach(qz => {
          (qz.questions || []).forEach(q => pool.push(q));
        });
      }
      return pool;
    }

    pickRandom(n) {
      const arr = this.buildQuestionPool().slice();
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr.slice(0, Math.min(n, arr.length));
    }

    startTimer() {
      this.clearTimer();
      this.state.time = 60;
      this.state.timer = setInterval(() => {
        this.state.time--;
        const el = document.getElementById('qq-time');
        if (el) el.textContent = `${this.state.time}s`;
        if (this.state.time <= 0) this.finish();
      }, 1000);
    }

    clearTimer() {
      if (this.state.timer) { clearInterval(this.state.timer); this.state.timer = null; }
    }

    show() {
      // Hide other sections similar to gameRouter behavior
      const blog = document.getElementById('blog-main'); if (blog) blog.style.display = 'none';
      const levelSelector = document.getElementById('levelSelector'); if (levelSelector) levelSelector.style.display = 'none';
      const roadmapHeader = document.getElementById('roadmapHeader'); if (roadmapHeader) roadmapHeader.style.display = 'none';

      const gameArea = document.getElementById('gameArea');
      if (gameArea) { gameArea.classList.add('active'); gameArea.style.display = 'block'; }

      // Build quick quiz questions
      this.state.q = this.pickRandom(5);
      this.state.idx = 0; this.state.score = 0;

      // Render shell into game area right panel
      const qc = document.getElementById('currentQuestion');
      if (qc) qc.innerHTML = `
        <div id="qq-shell">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <div><strong>Quick Quiz</strong> — 5 questions</div>
            <div>⏱️ <span id="qq-time">60s</span></div>
          </div>
          <div id="qq-body"></div>
        </div>
      `;
      this.startTimer();
      this.renderQuestion();

      // Update nav active
      if (window.gameRouter) window.gameRouter.updateNavigation('/quick-quiz');
    }

    renderQuestion() {
      const q = this.state.q[this.state.idx];
      const body = document.getElementById('qq-body');
      if (!q || !body) return this.finish();
      body.innerHTML = `
        <div class="qq-question">
          <div style="margin:6px 0;">Q${this.state.idx + 1}. ${q.question || ''}</div>
          <div class="answer-options">
            ${(q.options || []).map((opt, i) => `<button class="answer-option" data-i="${i}"><span class="option-letter">${String.fromCharCode(65+i)}</span><span class="option-text">${opt}</span></button>`).join('')}
          </div>
        </div>
      `;
      body.querySelectorAll('.answer-option').forEach(btn => {
        btn.addEventListener('click', () => this.answer(parseInt(btn.dataset.i, 10)));
      });
    }

    answer(i) {
      const q = this.state.q[this.state.idx];
      const correct = (i === q.correct);
      if (correct) this.state.score++;
      this.state.idx++;
      if (this.state.idx < this.state.q.length) this.renderQuestion();
      else this.finish();
    }

    finish() {
      this.clearTimer();
      const body = document.getElementById('qq-body');
      if (!body) return;
      const total = this.state.q.length;
      const pct = Math.round((this.state.score / total) * 100);
      body.innerHTML = `
        <div class="quiz-results-container">
          <header class="results-header">
            <div class="breadcrumb"><a href="/blog" data-route="/blog">📚 Theory Hub</a> / Quick Quiz Results</div>
            <h1>🎯 Quick Quiz Results</h1>
          </header>
          <div class="results-summary">
            <div class="score-circle"><div class="score-number">${pct}%</div><div class="score-label">${this.grade(pct)}</div></div>
            <div class="results-stats">
              <div class="stat"><span class="stat-number">${this.state.score}</span><span class="stat-label">Correct</span></div>
              <div class="stat"><span class="stat-number">${total - this.state.score}</span><span class="stat-label">Incorrect</span></div>
              <div class="stat"><span class="stat-number">${total}</span><span class="stat-label">Total</span></div>
            </div>
          </div>
          <div class="results-actions">
            <button class="btn-primary" id="qq-retry">🔄 Try Another</button>
            <a href="/blog" class="btn-secondary" data-route="/blog">← Back to Topics</a>
          </div>
        </div>
      `;
      const retry = document.getElementById('qq-retry');
      if (retry) retry.addEventListener('click', () => this.show());
    }

    grade(p) {
      if (p >= 90) return '🏆 Excellent';
      if (p >= 80) return '⭐ Great';
      if (p >= 70) return '👍 Good';
      if (p >= 60) return '📖 Fair';
      return '🔄 Needs Review';
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    window.quickQuiz = new QuickQuiz();
  });
})();
