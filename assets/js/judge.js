/**
 * Judge Dashboard Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    JudgeApp.init();
});

const JudgeApp = {
    init() {
        this.currentUser = JSON.parse(localStorage.getItem('we_session'));

        // For demo, ensure user is admin or judge
        if (!this.currentUser || (this.currentUser.role !== 'admin' && this.currentUser.email !== 'judge@we.edu.eg')) {
            // window.location.href = 'index.html';
            // return;
        }

        try {
            this.cacheDOM();
            this.bindEvents();
            this.initLanguageToggle();
            this.updateContent();
            this.loadJudgingData();
        } catch (err) {
            console.error('Judge Init Error:', err);
        }
    },

    cacheDOM() {
        this.userDisplay = document.getElementById('user-display');
        this.sidebarName = document.getElementById('sidebar-user-name');

        this.pendingList = document.getElementById('pending-projects');
        this.completedList = document.getElementById('completed-projects');

        this.navItems = document.querySelectorAll('.nav-item');
        this.tabPanes = document.querySelectorAll('.tab-pane');

        this.scoringModal = document.getElementById('scoring-modal');
        this.rubricsContainer = document.getElementById('rubrics-container');
        this.submitBtn = document.getElementById('submit-score-btn');
        this.commentsInput = document.getElementById('overall-comments');

        this.closeModalBtn = this.scoringModal ? this.scoringModal.querySelector('.close-modal') : null;
        this.logoutBtn = document.getElementById('logout-btn');
    },

    bindEvents() {
        if (this.logoutBtn) {
            this.logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('we_session');
                window.location.href = 'index.html';
            });
        }

        this.navItems.forEach(item => {
            item.addEventListener('click', () => {
                this.navItems.forEach(i => i.classList.remove('active'));
                this.tabPanes.forEach(p => p.classList.remove('active'));
                item.classList.add('active');
                document.getElementById(`tab-${item.dataset.tab}`).classList.add('active');
            });
        });

        if (this.closeModalBtn) {
            this.closeModalBtn.addEventListener('click', () => {
                this.scoringModal.style.display = 'none';
            });
        }

        if (this.submitBtn) {
            this.submitBtn.addEventListener('click', () => this.handleSubmitScore());
        }

        window.addEventListener('click', (e) => {
            if (e.target == this.scoringModal) this.scoringModal.style.display = 'none';
        });
    },

    // --- TRANSLATION LOGIC ---
    initLanguageToggle() {
        this.currentLang = localStorage.getItem('we_lang') || 'en';
        const toggleBtn = document.getElementById('lang-toggle');
        if (!toggleBtn) return;

        toggleBtn.addEventListener('click', () => {
            this.currentLang = this.currentLang === 'en' ? 'ar' : 'en';
            localStorage.setItem('we_lang', this.currentLang);
            this.updateContent();
            if (this.projects) this.renderProjects(); // Re-render dynamic content
        });
    },

    updateContent() {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(el => {
            const key = el.getAttribute('data-i18n');
            const value = key.split('.').reduce((obj, k) => obj && obj[k], translations[this.currentLang]);

            if (value) {
                if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                    el.placeholder = value;
                } else {
                    el.innerHTML = value;
                }
            }
        });

        // Direction & Locale
        document.documentElement.lang = this.currentLang;
        document.documentElement.dir = this.currentLang === 'ar' ? 'rtl' : 'ltr';

        // Toggle Text
        const langText = document.getElementById('lang-text');
        if (langText) langText.innerText = this.currentLang === 'en' ? 'عربي' : 'English';
    },

    t(key) {
        return key.split('.').reduce((obj, k) => obj && obj[k], translations[this.currentLang]);
    },

    async loadJudgingData() {
        try {
            const result = await API.getJudgingProjects();
            if (result.success) {
                this.projects = result.data.projects;
                this.rubrics = result.data.rubrics;
                this.renderProjects();
            }
        } catch (error) {
            console.error('Data error:', error);
        }
    },

    renderProjects() {
        const pending = this.projects.filter(p => p.status === 'pending');
        const completed = this.projects.filter(p => p.status === 'approved');

        this.pendingList.innerHTML = pending.length > 0 ? pending.map(proj => this.getProjectCard(proj)).join('') : `<p>${this.t('judge.no_pending')}</p>`;
        this.completedList.innerHTML = completed.length > 0 ? completed.map(proj => this.getProjectCard(proj)).join('') : `<p>${this.t('judge.no_completed')}</p>`;

        // Add event listeners to cards
        document.querySelectorAll('.evaluate-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const projId = e.target.closest('.evaluate-btn').dataset.id;
                this.openScoringModal(projId);
            });
        });
    },

    getProjectCard(proj) {
        return `
            <div class="glass card" style="text-align: left; padding: 20px;">
                <h3 style="margin-bottom: 5px;">${proj.title}</h3>
                <p style="font-size: 0.8rem; color: var(--accent); margin-bottom: 10px;">${proj.team_name || proj.student_name} • ${proj.competition}</p>
                <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 15px;">
                    <a href="${proj.file_path || '#'}" target="_blank" class="btn btn-outline" style="padding: 5px 12px; font-size: 0.8rem;">
                        <i class="ph ph-file-pdf"></i> ${this.t('judge.btn_view')}
                    </a>
                    ${proj.status === 'pending' ? `
                        <button class="btn btn-primary evaluate-btn" data-id="${proj.id}" style="padding: 5px 15px; font-size: 0.8rem;">
                            ${this.t('judge.btn_evaluate')}
                        </button>
                    ` : `<span class="status-badge" style="background: rgba(0,200,83,0.2); color: #00c853;">${this.t('judge.status_evaluated')}</span>`}
                </div>
            </div>
        `;
    },

    openScoringModal(projId) {
        const proj = this.projects.find(p => p.id == projId);
        this.currentProjectId = projId;

        document.getElementById('modal-project-title').innerText = proj.title;
        document.getElementById('modal-project-team').innerText = proj.team_name || proj.student_name;

        // Render Rubrics
        this.rubricsContainer.innerHTML = this.rubrics.map(r => `
            <div class="rubric-item">
                <div class="rubric-info">
                    <h4 style="margin: 0;">${r.criteria_name}</h4>
                    <span style="font-size: 0.8rem; color: #aaa;">${this.t('judge.modal_max_score')}: ${r.max_points}</span>
                </div>
                <input type="number" class="score-input" data-rubric-id="${r.id}" min="0" max="${r.max_points}" value="0">
            </div>
        `).join('');

        this.scoringModal.style.display = 'flex';
        this.updateContent(); // Ensure modal labels are translated
    },

    async handleSubmitScore() {
        const scores = [];
        this.rubricsContainer.querySelectorAll('.score-input').forEach(input => {
            scores.push({
                rubric_id: input.dataset.rubricId,
                score: input.value
            });
        });

        const data = {
            project_id: this.currentProjectId,
            judge_id: this.currentUser ? this.currentUser.id : 1,
            scores: scores,
            comments: this.commentsInput.value
        };

        this.submitBtn.disabled = true;
        this.submitBtn.disabled = true;
        this.submitBtn.innerText = this.t('judge.modal_submitting');

        try {
            const result = await API.submitScore(data);
            if (result.success) {
                alert(this.t('judge.modal_success'));
                this.scoringModal.style.display = 'none';
                this.loadJudgingData(); // Refresh list
            } else {
                alert('Error: ' + result.message);
            }
        } catch (error) {
            console.error(error);
        } finally {
            this.submitBtn.disabled = false;
            this.submitBtn.innerText = this.t('judge.modal_submit');
        }
    }
};
