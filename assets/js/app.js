/* 
   WE School Mansoura - Competition Platform 
   Main Logic with PHP Backend Integration
   
   Dependencies: 
   - translations.js
   - api.js (PHP Backend Communication)
*/

// === GLOBAL STATE ===
let currentLang = 'en';
let typingTimeout = null; // Track typing timeout to prevent duplicates

// === INITIALIZATION ===
document.addEventListener('DOMContentLoaded', () => {
    // 1. UI Effects
    initScrollHeader();
    initAnimations();
    initMouseGlow();
    initTiltEffect();
    initScrollProgress();
    initMagneticUI();
    initHeroParallax();
    // ChallengeManager.init(); // Removed

    // 2. Localization & Theme
    initLanguageToggle();
    initTheme();

    // 3. Logic Modules
    AuthManager.init();       // Handles Login/Signup
    DashboardManager.init();  // Handles Student Dashboard
    AdminManager.init();      // Handles Admin Panel
    initModalLogic();         // Handles Competition Registration

    // 4. Initial Render
    updateContent();
});

// === UI ANIMATIONS ===
function initAnimations() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
            if (entry.isIntersecting) {
                // Staggered reveal
                setTimeout(() => {
                    entry.target.classList.add('show');
                }, index * 100);
            }
        });
    }, { threshold: 0.1 });

    const hiddenElements = document.querySelectorAll('.hero-content, .hero-image-container, .section-title, .card, .competition-card, .leaderboard-container');
    hiddenElements.forEach(el => {
        el.classList.add('hidden');
        observer.observe(el);
    });
}

function initTypedEffect() {
    const textEl = document.getElementById('typing-text');
    if (!textEl) return;

    // Clear any existing typing sequence
    if (typingTimeout) {
        clearTimeout(typingTimeout);
        typingTimeout = null;
    }

    const fullText = translations[currentLang].hero.title.replace('<br>', ' ');
    let index = 0;
    textEl.innerText = '';

    function type() {
        if (index <= fullText.length) {
            // Using substring for better Arabic shaping support
            textEl.innerText = fullText.substring(0, index);
            index++;
            typingTimeout = setTimeout(type, 100);
        }
    }

    type();
}

function initFootballGame() {
    const ball = document.getElementById('game-ball');
    const field = document.getElementById('game-field');
    const goal = document.getElementById('goal-target');

    if (!ball || !field || !goal) return;

    let isDragging = false;
    let ballX = 50;
    let ballY = 175;

    // Set initial position
    ball.style.left = ballX + 'px';
    ball.style.top = ballY + 'px';

    ball.addEventListener('mousedown', (e) => {
        isDragging = true;
        ball.style.transition = 'none';
    });

    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        const rect = field.getBoundingClientRect();
        let x = e.clientX - rect.left - 30; // 30 is half ball width
        let y = e.clientY - rect.top - 30;

        // Constrain to field
        x = Math.max(0, Math.min(x, rect.width - 60));
        y = Math.max(0, Math.min(y, rect.height - 60));

        ball.style.left = x + 'px';
        ball.style.top = y + 'px';

        // Check Goal
        const goalRect = goal.getBoundingClientRect();
        const ballRect = ball.getBoundingClientRect();

        if (
            ballRect.right > goalRect.left &&
            ballRect.top > goalRect.top &&
            ballRect.bottom < goalRect.bottom
        ) {
            goal.classList.add('active');
        } else {
            goal.classList.remove('active');
        }
    });

    window.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;
        ball.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';

        if (goal.classList.contains('active')) {
            celebrateWin('GOAL!!! ⚽🏆');
            // Reset ball
            setTimeout(() => {
                ball.style.left = '50px';
                ball.style.top = '175px';
                goal.classList.remove('active');
            }, 2000);
        }
    });
}

function celebrateWin(message) {
    // Intense Confetti Party
    for (let i = 0; i < 150; i++) {
        setTimeout(createConfetti, i * 15);
    }

    const toast = document.createElement('div');
    toast.className = 'glass-v2'; // Custom high-end glass
    toast.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        padding: 60px; z-index: 20000; color: #ffd700; font-weight: 900;
        font-size: 4rem; text-align: center; border: 8px double #ffd700;
        background: rgba(0,0,0,0.95); border-radius: 40px;
        box-shadow: 0 0 100px rgba(255, 215, 0, 0.5);
        animation: win-pulse 1s infinite alternate;
    `;
    toast.innerHTML = `🌟👑 WINNER 👑🌟<br><span style="font-size: 2rem; color: #fff; display:block; margin-top:20px;">${message}</span>`;
    document.body.appendChild(toast);

    // Victory Audio (Crowd Cheer)
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2013/2013-preview.mp3');
    audio.play().catch(() => { });

    setTimeout(() => toast.remove(), 5000);
}

function showLoss(message) {
    const toast = document.createElement('div');
    toast.style.cssText = `
        position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
        padding: 50px; z-index: 20000; color: #ff5252; font-weight: 900;
        font-size: 3.5rem; text-align: center; border: 5px solid #ff5252;
        background: rgba(0,0,0,0.9); border-radius: 30px;
        box-shadow: 0 0 80px rgba(255, 82, 82, 0.4);
    `;
    toast.innerHTML = `💔 لوسر - خاسر 💔<br><span style="font-size: 1.5rem; color: #ddd; display:block; margin-top:10px;">${message}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => toast.remove(), 3000);
}

function createConfetti() {
    const confetti = document.createElement('div');
    confetti.className = 'confetti';
    confetti.style.left = Math.random() * 100 + 'vw';
    confetti.style.width = (Math.random() * 10 + 5) + 'px';
    confetti.style.height = (Math.random() * 20 + 10) + 'px';
    confetti.style.backgroundColor = ['#ffd700', '#ffffff', '#ffeb3b', '#6a0dad', '#00e5ff'][Math.floor(Math.random() * 5)];
    confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
    confetti.style.animation = `confetti-fall ${Math.random() * 2 + 3}s linear forwards`;
    document.body.appendChild(confetti);
    setTimeout(() => confetti.remove(), 5000);
}

function initHeroParallax() {
    const section = document.querySelector('.hero');
    const shapes = document.querySelectorAll('.parallax-icon');

    if (!section) return;

    section.addEventListener('mousemove', (e) => {
        const x = e.clientX;
        const y = e.clientY;

        shapes.forEach(shape => {
            const speed = shape.getAttribute('data-speed') || 0.05;
            const moveX = (window.innerWidth / 2 - x) * speed;
            const moveY = (window.innerHeight / 2 - y) * speed;

            shape.style.transform = `translate(${moveX}px, ${moveY}px)`;
        });
    });
}

function initMagneticUI() {
    const magneticElements = document.querySelectorAll('.btn, nav a, .social-btn');

    magneticElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            el.style.transform = `translate(${x * 0.3}px, ${y * 0.3}px) scale(1.05)`;
        });

        el.addEventListener('mouseleave', () => {
            el.style.transform = `translate(0, 0) scale(1)`;
        });
    });
}

function initScrollProgress() {
    const bar = document.getElementById('scroll-progress');
    if (!bar) return;

    window.addEventListener('scroll', () => {
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        bar.style.width = scrolled + "%";
    });
}

function initMouseGlow() {
    const glow = document.getElementById('mouse-glow');
    if (!glow) return;

    window.addEventListener('mousemove', (e) => {
        glow.style.left = e.clientX + 'px';
        glow.style.top = e.clientY + 'px';
    });
}

function initTiltEffect() {
    // Only apply to general cards, excluding competition cards as per user request
    const cards = document.querySelectorAll('.card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const centerX = rect.width / 2;
            const centerY = rect.height / 2;

            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
        });
    });
}

function initScrollHeader() {
    const header = document.querySelector('header');
    if (!header) return;
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) header.classList.add('scrolled');
        else header.classList.remove('scrolled');
    });
}

// === THEME SYSTEM ===
function initTheme() {
    const toggleBtn = document.getElementById('theme-toggle');
    if (!toggleBtn) return;

    const icon = toggleBtn.querySelector('i');

    // Load saved theme or default
    const savedTheme = localStorage.getItem('we_theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme, icon);

    toggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('we_theme', newTheme);
        updateThemeIcon(newTheme, icon);
    });
}

function updateThemeIcon(theme, icon) {
    if (theme === 'light') {
        icon.classList.replace('ph-moon', 'ph-sun');
    } else {
        icon.classList.replace('ph-sun', 'ph-moon');
    }
}

// === LOCALIZATION SYSTEM ===
function initLanguageToggle() {
    const toggleBtn = document.getElementById('lang-toggle');
    if (!toggleBtn) return;
    toggleBtn.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'ar' : 'en';
        updateContent();
    });
}

function updateContent() {
    // 1. Update text content for elements with data-i18n attribute
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        // 'translations' object comes from assets/js/translations.js
        const value = key.split('.').reduce((obj, k) => obj && obj[k], translations[currentLang]);
        if (value) el.innerHTML = value;
    });

    // 2. Update page direction (LTR/RTL)
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === 'ar' ? 'rtl' : 'ltr';

    // 3. Update Toggle Button Text
    const langText = document.getElementById('lang-text');
    if (langText) langText.innerText = translations[currentLang].toggle_text;

    // 4. Re-render dynamic content
    renderCompetitions();
    renderLeaderboard();
    initTypedEffect(); // Restart typing with new language
}

// === AUTHENTICATION MANAGER ===
const AuthManager = {
    init() {
        // Seed dummy users if not exists
        if (!localStorage.getItem('we_users')) {
            const bots = [
                { name: "The Elite Team", email: "elite@we.edu.eg", password: "bot", points: 2500, medals: "🥇🥇🥈" },
                { name: "Ahmed Mohamed", email: "ahmed@we.edu.eg", password: "bot", points: 2100, medals: "🥇🥈" },
                { name: "Sarah Ali", email: "sarah@we.edu.eg", password: "bot", points: 1950, medals: "🥈🥉" },
                { name: "RoboTeam 1", email: "robo@we.edu.eg", password: "bot", points: 1800, medals: "🥉" },
                { name: "Admin", email: "admin@we.edu.eg", password: "admin", points: 9999, medals: "👑", role: "admin" }
            ];
            localStorage.setItem('we_users', JSON.stringify(bots));
        }

        this.users = JSON.parse(localStorage.getItem('we_users')) || [];
        this.currentUser = JSON.parse(localStorage.getItem('we_session'));

        this.cacheDOM();
        this.bindEvents();
        this.updateUI();
    },

    cacheDOM() {
        this.modal = document.getElementById('auth-modal');
        this.loginBtn = document.getElementById('login-btn');
        this.logoutBtn = document.getElementById('logout-btn');
        this.closeBtn = this.modal ? this.modal.querySelector('.auth-close') : null;
        this.loginForm = document.getElementById('login-form');
        this.signupForm = document.getElementById('signup-form');
        this.tabs = document.querySelectorAll('.auth-tab');
        this.userSection = document.getElementById('user-section');
        this.userNameDisplay = document.getElementById('user-name');

        // This button acts as Dashboard entry Point
        this.dashBtn = document.getElementById('dashboard-btn');
    },

    bindEvents() {
        if (this.loginBtn) this.loginBtn.addEventListener('click', () => this.openModal());
        if (this.closeBtn) this.closeBtn.addEventListener('click', () => this.closeModal());
        if (this.logoutBtn) this.logoutBtn.addEventListener('click', () => this.logout());

        // Toggle Login/Signup Tabs
        if (this.tabs) {
            this.tabs.forEach(tab => {
                tab.addEventListener('click', (e) => {
                    const group = e.target.parentElement;
                    if (group.classList.contains('auth-tabs') && group.closest('#auth-modal')) {
                        group.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
                        e.target.classList.add('active');
                        if (e.target.dataset.tab === 'login') {
                            this.loginForm.style.display = 'block';
                            this.signupForm.style.display = 'none';
                        } else {
                            this.loginForm.style.display = 'none';
                            this.signupForm.style.display = 'block';
                        }
                    }
                });
            });
        }

        if (this.loginForm) this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        if (this.signupForm) this.signupForm.addEventListener('submit', (e) => this.handleSignup(e));

        window.addEventListener('click', (e) => { if (e.target == this.modal) this.closeModal(); });
    },

    openModal() { if (this.modal) this.modal.style.display = 'flex'; },
    closeModal() { if (this.modal) this.modal.style.display = 'none'; },

    async handleSignup(e) {
        e.preventDefault();
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const btn = this.signupForm.querySelector('button[type="submit"]');

        if (!name || !email || !password) return alert(translations[currentLang].auth.error_fill);

        // Visual feedback
        const originalText = btn.innerText;
        btn.innerText = "Processing...";
        btn.disabled = true;

        try {
            const response = await API.registerUser({ name, email, password });

            if (response.success) {
                // Also save locally for session persistence if needed, but primary is DB
                const newUser = { name, email, password, points: 0, medals: "-" };
                this.users.push(newUser);
                this.saveUsers(); // Keep local sync for now

                alert(translations[currentLang].auth.signup_success);
                const authTabs = this.modal.querySelectorAll('.auth-tab');
                if (authTabs[0]) authTabs[0].click(); // Switch to login tab
                this.signupForm.reset();
            } else {
                alert(response.message || "Registration failed");
            }
        } catch (error) {
            console.error(error);
            alert("Network error occurred");
        } finally {
            btn.innerText = originalText;
            btn.disabled = false;
        }
    },

    handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        const user = this.users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = user;
            localStorage.setItem('we_session', JSON.stringify(user));
            alert(translations[currentLang].auth.login_success);
            this.updateUI();
            this.closeModal();
            this.loginForm.reset();
            DashboardManager.updateStats();
        } else {
            alert(translations[currentLang].auth.error_cred);
        }
    },

    logout() {
        this.currentUser = null;
        localStorage.removeItem('we_session');
        this.updateUI();
        window.location.reload();
    },

    saveUsers() {
        localStorage.setItem('we_users', JSON.stringify(this.users));
        renderLeaderboard();
    },

    updateUI() {
        // If logged in, show User Section. If not, show Login Button.
        if (!this.loginBtn || !this.userSection) return;
        if (this.currentUser) {
            this.loginBtn.style.display = 'none';
            this.userSection.style.display = 'flex';
            if (this.userNameDisplay) this.userNameDisplay.innerText = this.currentUser.name;

            if (this.dashBtn) {
                const dashIcon = this.dashBtn.querySelector('i');
                if (this.currentUser.email === 'admin@we.edu.eg') {
                    this.dashBtn.setAttribute('title', 'Admin Panel');
                    if (dashIcon) dashIcon.className = "ph ph-lock-key";
                    this.dashBtn.onclick = () => AdminManager.open();
                } else if (this.currentUser.email === 'judge@we.edu.eg') {
                    this.dashBtn.setAttribute('title', 'Judge Dashboard');
                    if (dashIcon) dashIcon.className = "ph ph-shield-check";
                    this.dashBtn.onclick = () => window.location.href = 'judge_dashboard.html';
                } else {
                    this.dashBtn.setAttribute('title', 'Student Dashboard');
                    if (dashIcon) dashIcon.className = "ph ph-gauge";
                    this.dashBtn.onclick = () => {
                        // Restore Yesterday's behaviour (Modal)
                        DashboardManager.open();
                    };
                }
            }

            // Auto-fill competition form if exists
            const regName = document.getElementById('input-name');
            const regEmail = document.getElementById('input-email');
            if (regName) regName.value = this.currentUser.name;
            if (regEmail) regEmail.value = this.currentUser.email;

        } else {
            this.loginBtn.style.display = 'block';
            this.userSection.style.display = 'none';
        }
    }
};

// === STUDENT DASHBOARD ===
const DashboardManager = {
    init() {
        this.modal = document.getElementById('dashboard-modal');
        this.closeBtn = this.modal ? this.modal.querySelector('.dashboard-close') : null;
        this.certBtn = document.getElementById('view-cert-btn');
        this.winBtn = document.getElementById('sim-win-btn');
        this.loseBtn = document.getElementById('sim-lose-btn');
        this.auth = AuthManager;
        this.bindEvents();
    },
    bindEvents() {
        if (this.closeBtn) this.closeBtn.addEventListener('click', () => this.modal.style.display = 'none');
        window.addEventListener('click', (e) => { if (e.target == this.modal) this.modal.style.display = 'none'; });

        if (this.winBtn) this.winBtn.addEventListener('click', () => this.simulateMatch(50, true));
        if (this.loseBtn) this.loseBtn.addEventListener('click', () => this.simulateMatch(10, false));
        if (this.certBtn) this.certBtn.addEventListener('click', () => this.openCertificate());

        const downBtn = document.getElementById('download-cert-pdf-btn');
        if (downBtn) downBtn.addEventListener('click', () => this.downloadCertificate());
    },
    openCertificate() {
        if (!this.auth.currentUser) return;
        const nameDisplay = document.getElementById('cert-student-name');
        const compDisplay = document.getElementById('cert-competition');
        const dateDisplay = document.getElementById('cert-date');

        if (nameDisplay) nameDisplay.innerText = this.auth.currentUser.name;
        if (compDisplay) compDisplay.innerText = "WE Competition 2025";
        if (dateDisplay) dateDisplay.innerText = new Date().toLocaleDateString();

        // Set a random quote for the preview
        const quotes = [
            "\"Excellence is not a skill. It is an attitude.\"",
            "\"Success is the sum of small efforts, repeated day in and day out.\"",
            "\"Innovation distinguishes between a leader and a follower.\""
        ];
        const quoteEl = document.getElementById('cert-quote');
        if (quoteEl) quoteEl.innerText = quotes[Math.floor(Math.random() * quotes.length)];

        const certModal = document.getElementById('cert-modal');
        if (certModal) certModal.style.display = 'flex';
    },
    downloadCertificate() {
        const element = document.getElementById('certificate-to-print');
        if (!element) return;

        const opt = {
            margin: 1,
            filename: `Certificate_${this.auth.currentUser.name}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { unit: 'in', format: 'letter', orientation: 'landscape' }
        };

        // Visual feedback
        const btn = document.getElementById('download-cert-pdf-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<i class="ph ph-spinner ph-spin"></i> Generating...';
        btn.disabled = true;

        html2pdf().set(opt).from(element).save().then(() => {
            btn.innerHTML = originalText;
            btn.disabled = false;
        });
    },
    open() {
        this.updateStats();

        // Random Motivational Quote
        const quotes = [
            "\"The secret of getting ahead is getting started.\"",
            "\"Excellence is not a skill. It is an attitude.\"",
            "\"Your hard work and dedication have led to this moment.\"",
            "\"Success is the sum of small efforts, repeated day in and day out.\"",
            "\"Believe in yourself and all that you are.\""
        ];
        const quoteEl = document.getElementById('dash-quote');
        if (quoteEl) quoteEl.innerText = quotes[Math.floor(Math.random() * quotes.length)];

        this.modal.style.display = 'flex';
    },
    async updateStats() {
        try {
            if (!this.auth.currentUser) return;

            const ptsEl = document.getElementById('dash-points');
            const rnkEl = document.getElementById('dash-rank');

            // Show loading state
            if (ptsEl) ptsEl.innerHTML = '<i class="ph ph-spinner ph-spin" style="font-size: 1.5rem;"></i>';
            if (rnkEl) rnkEl.innerText = "...";

            // Fetch from API (Google Sheet)
            const response = await API.getDashboardStats(this.auth.currentUser.email);

            if (response.success && response.data && response.data.user) {
                const user = response.data.user;
                const points = user.points || 0;
                const rank = user.rank || "-";

                if (ptsEl) ptsEl.innerText = points + " XP";
                if (rnkEl) rnkEl.innerText = "#" + rank;
            } else {
                console.warn('Stats fetch failed or empty', response);
                if (ptsEl) ptsEl.innerText = "0 XP";
                if (rnkEl) rnkEl.innerText = "-";
            }
        } catch (err) {
            console.error('UpdateStats Error:', err);
            const ptsEl = document.getElementById('dash-points');
            if (ptsEl) ptsEl.innerText = "Error";
        }
    },
    simulateMatch(pointsInfo, isWin) {
        if (!this.auth.currentUser) return;
        const userIndex = this.auth.users.findIndex(u => u.email === this.auth.currentUser.email);
        if (userIndex !== -1) {
            this.auth.users[userIndex].points = (this.auth.users[userIndex].points || 0) + pointsInfo;
            this.auth.currentUser.points = this.auth.users[userIndex].points;
            this.auth.saveUsers();
            localStorage.setItem('we_session', JSON.stringify(this.auth.currentUser));
            this.updateStats();
            alert(isWin ? translations[currentLang].dash.alert_win : translations[currentLang].dash.alert_lose);
        }
    }
};

// === ADMIN CONTROL PANEL ===
const AdminManager = {
    init() {
        this.modal = document.getElementById('admin-modal');
        this.closeBtn = this.modal ? this.modal.querySelector('.admin-close') : null;
        this.exportBtn = document.getElementById('export-btn');
        this.tableBody = document.getElementById('admin-table-body');
        this.tableHead = document.getElementById('admin-table-head');

        this.tabUsers = document.getElementById('admin-tab-users');
        this.tabRegs = document.getElementById('admin-tab-regs');
        this.filterContainer = document.getElementById('admin-filter-container');
        this.filterSelect = document.getElementById('admin-comp-filter');

        this.currentView = 'users';
        this.bindEvents();
    },

    bindEvents() {
        if (this.closeBtn) this.closeBtn.addEventListener('click', () => this.modal.style.display = 'none');
        if (this.exportBtn) this.exportBtn.addEventListener('click', () => this.exportCurrentData());
        window.addEventListener('click', (e) => { if (e.target == this.modal) this.modal.style.display = 'none'; });

        if (this.tabUsers) this.tabUsers.addEventListener('click', () => this.switchView('users'));
        if (this.tabRegs) this.tabRegs.addEventListener('click', () => this.switchView('registrations'));

        // Filter Change Event
        if (this.filterSelect) {
            this.filterSelect.addEventListener('change', () => {
                this.renderRegistrations();
            });
        }

        // Event Delegation for Data Editing
        if (this.tableBody) {
            this.tableBody.addEventListener('change', (e) => {
                const email = e.target.getAttribute('data-email');
                if (!email) return;

                if (e.target.classList.contains('admin-points-input')) {
                    const newPoints = parseInt(e.target.value);
                    this.updateUserField(email, 'points', newPoints);
                }

                if (e.target.classList.contains('admin-medals-input')) {
                    const newMedals = e.target.value;
                    this.updateUserField(email, 'medals', newMedals);
                }
            });
        }
    },

    updateUserField(email, field, value) {
        const users = JSON.parse(localStorage.getItem('we_users')) || [];
        const userIndex = users.findIndex(u => u.email === email);

        if (userIndex > -1) {
            users[userIndex][field] = value;
            localStorage.setItem('we_users', JSON.stringify(users));

            // Update current session if applicable
            const currentUser = JSON.parse(localStorage.getItem('we_session'));
            if (currentUser && currentUser.email === email) {
                currentUser[field] = value;
                localStorage.setItem('we_session', JSON.stringify(currentUser));
                DashboardManager.updateStats(); // Update dashboard if open
            }

            renderLeaderboard(); // Update main leaderboard
        }
    },

    switchView(view) {
        this.currentView = view;
        if (view === 'users') {
            this.tabUsers.classList.add('active');
            this.tabRegs.classList.remove('active');
            if (this.filterContainer) this.filterContainer.style.display = 'none';
        } else {
            this.tabUsers.classList.remove('active');
            this.tabRegs.classList.add('active');
            if (this.filterContainer) this.filterContainer.style.display = 'block';
        }
        this.renderTable();
    },

    open() {
        this.switchView(this.currentView);
        this.modal.style.display = 'flex';
    },

    renderTable() {
        if (!this.tableBody) return;
        this.tableBody.innerHTML = '';
        this.tableHead.innerHTML = '';

        if (this.currentView === 'users') {
            this.renderUsers();
        } else {
            this.renderRegistrations();
        }
    },

    renderUsers() {
        this.tableHead.innerHTML = `
            <tr>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.1);">Name</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.1);">Email</th>
                <th style="padding: 10px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.1);">Points</th>
                <th style="padding: 10px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.1);">Medals (Copy Emojis)</th>
            </tr>
        `;
        const users = JSON.parse(localStorage.getItem('we_users')) || [];
        this.tableBody.innerHTML = users.map(user => `
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05);">${user.name}</td>
                <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05);">${user.email}</td>
                <td style="padding: 10px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.05);">
                    <input type="number" 
                           class="admin-points-input"
                           data-email="${user.email}" 
                           value="${user.points || 0}"
                           style="width: 70px; padding: 5px; text-align:center; border-radius: 5px; border: 1px solid var(--glass-border); background: var(--bg-glass); color: var(--text-main);">
                </td>
                <td style="padding: 10px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.05);">
                     <input type="text" 
                           class="admin-medals-input"
                           data-email="${user.email}" 
                           value="${user.medals || ''}"
                           placeholder="🥇🥈🥉"
                           style="width: 100px; padding: 5px; text-align:center; border-radius: 5px; border: 1px solid var(--glass-border); background: var(--bg-glass); color: var(--text-main);">
                </td>
            </tr>
        `).join('');
    },

    async renderRegistrations() {
        this.tableHead.innerHTML = `
            <tr>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.1);">Name</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.1);">Team / School</th>
                <th style="padding: 10px; text-align: left; border-bottom: 1px solid rgba(255,255,255,0.1);">Competition</th>
                <th style="padding: 10px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.1);">Type</th>
                <th style="padding: 10px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.1);">Date</th>
            </tr>
        `;

        try {
            const response = await API.getRegistrations();
            if (response.success) {
                let regs = response.data;

                // Apply Filter
                const filterVal = this.filterSelect ? this.filterSelect.value : 'All';
                if (filterVal !== 'All') {
                    // Normalize: Filter value is like "Football League", data might be ID or Title.
                    // The API.js mocks return "Football League" title or ID. 
                    // Let's match loosely or by title/id. App logic uses IDs for some, Titles for others.
                    // registrations.competition usually stores the ID or Title depending on how it was saved.
                    // In modal logic: "competition: compId || compName". 
                    // Let's assume strict match or substring if needed, but strict is safer if IDs align.
                    regs = regs.filter(r => r.competition === filterVal || r.competition.includes(filterVal));
                }

                if (regs.length === 0) {
                    this.tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 20px;">No registrations found for ${filterVal === 'All' ? 'any competition' : filterVal}</td></tr>`;
                    return;
                }

                this.tableBody.innerHTML = regs.map(r => `
                    <tr>
                        <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05);">
                            <strong>${r.name}</strong><br>
                            <span style="font-size: 0.8rem; color: #aaa;">${r.email}</span>
                        </td>
                        <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05);">
                            ${r.team_name ? `Team: ${r.team_name}<br>` : ''}
                            <span style="font-size: 0.8rem; color: #aaa;">${r.school || '-'}</span>
                        </td>
                        <td style="padding: 10px; border-bottom: 1px solid rgba(255,255,255,0.05);">${r.competition}</td>
                        <td style="padding: 10px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.05);">${r.type || '-'}</td>
                        <td style="padding: 10px; text-align: center; border-bottom: 1px solid rgba(255,255,255,0.05);">${new Date(r.created_at || r.date).toLocaleDateString()}</td>
                    </tr>
                `).join('');
            }
        } catch (error) {
            console.error('Admin Fetch Error:', error);
            this.tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding: 20px; color: #ff5252;">Error loading data from server.</td></tr>`;
        }
    },

    exportCurrentData() {
        let data = [];
        let filename = "export.csv";

        if (this.currentView === 'users') {
            const users = JSON.parse(localStorage.getItem('we_users')) || [];
            if (users.length === 0) return alert(translations[currentLang].admin.no_users);

            // Better CSV headers localized
            const h = translations[currentLang].admin;
            data = [
                currentLang === 'ar' ? ["الاسم", "البريد", "النقاط", "الميداليات", "الدور"] : ["Name", "Email", "Points", "Medals", "Role"],
                ...users.map(u => [
                    u.name,
                    u.email,
                    u.points || 0,
                    u.medals || '-',
                    u.role || 'student'
                ])
            ];

            // Filename with timestamp
            const timestamp = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
            filename = `WE_Users_${timestamp}.csv`;
        } else {
            // Updated Export Logic with Filter
            const regsData = JSON.parse(localStorage.getItem('we_registrations')) || [];

            // Apply filtering if specific competition selected
            const filterVal = this.filterSelect ? this.filterSelect.value : 'All';
            const filteredRegs = filterVal === 'All'
                ? regsData
                : regsData.filter(r => r.competition === filterVal || r.competition.includes(filterVal));

            if (filteredRegs.length === 0) return alert(translations[currentLang].admin.no_regs + (filterVal !== 'All' ? ` for ${filterVal}` : ''));

            // Better CSV headers localized
            data = [
                currentLang === 'ar' ? ["الاسم", "البريد", "المسابقة", "الصف", "النوع", "التاريخ"] : ["Name", "Email", "Competition", "Grade", "Type", "Date"],
                ...filteredRegs.map(r => [
                    r.name,
                    r.email,
                    r.competition,
                    r.grade,
                    r.type || '-',
                    r.date
                ])
            ];

            // Filename with timestamp and competition name
            const timestamp = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
            const compSlug = filterVal === 'All' ? 'All' : filterVal.replace(/\s+/g, '_');
            filename = `WE_Registrations_${compSlug}_${timestamp}.csv`;
        }

        // Create CSV with UTF-8 BOM for proper Arabic display
        const BOM = '\uFEFF';
        let csvContent = BOM + data.map(row => {
            return row.map(cell => {
                // Escape quotes and wrap in quotes if contains comma
                const cellStr = String(cell).replace(/"/g, '""');
                return cellStr.includes(',') ? `"${cellStr}"` : cellStr;
            }).join(',');
        }).join('\n');

        // Create and download file
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        link.setAttribute("href", url);
        link.setAttribute("download", filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Show success message
        alert(translations[currentLang].admin.export_success);
    }
};


// === DYNAMIC COMPONENT RENDERING ===
function renderCompetitions() {
    const container = document.getElementById('upcoming-list');
    if (!container) return;

    // Data for competitions (Can be moved to a JSON/Database later)
    const competitionsData = [
        {
            id: "Football League",
            title: currentLang === 'en' ? "Football League" : "دوري كرة القدم",
            date: { day: "25", month: currentLang === 'en' ? "Dec" : "ديسمبر" },
            category: currentLang === 'en' ? "Sports" : "رياضة",
            status: currentLang === 'en' ? "Coming Soon" : "قريباً",
            image: "assets/images/comp-football.png"
        },
        {
            id: "Volleyball Cup",
            title: currentLang === 'en' ? "Volleyball Cup" : "كأس الكرة الطائرة",
            date: { day: "28", month: currentLang === 'en' ? "Dec" : "ديسمبر" },
            category: currentLang === 'en' ? "Sports" : "رياضة",
            status: currentLang === 'en' ? "Coming Soon" : "قريباً",
            image: "assets/images/comp-volleyball.png"
        },
        {
            id: "Arm Wrestling",
            title: currentLang === 'en' ? "Arm Wrestling" : "مصارعة الذراعين (ريست)",
            date: { day: "05", month: currentLang === 'en' ? "Jan" : "يناير" },
            category: currentLang === 'en' ? "Strength" : "قوة",
            status: currentLang === 'en' ? "Coming Soon" : "قريباً",
            image: "assets/images/comp-armwrestling.png"
        },
        {
            id: "Chess Masters",
            title: currentLang === 'en' ? "Chess Masters" : "أسياد الشطرنج",
            date: { day: "20", month: currentLang === 'en' ? "Jan" : "يناير" },
            category: currentLang === 'en' ? "Strategy" : "استراتيجية",
            status: currentLang === 'en' ? "Open" : "مفتوح",
            image: "assets/images/comp-chess.png"
        }
    ];

    container.innerHTML = competitionsData.map(comp => `
        <div class="glass competition-card" style="background-image: url('${comp.image}');">
            <div class="comp-overlay"></div>
            <div class="comp-date">
                <span class="day">${comp.date.day}</span>
                <span class="month">${comp.date.month}</span>
            </div>
            <div class="comp-info">
                <div class="tilt-inner">
                    <h4>${comp.title}</h4>
                    <div class="comp-tags">
                        <span>${comp.category}</span>
                        <span>${comp.status}</span>
                    </div>
                </div>
            </div>
            <button class="btn btn-primary reg-btn" data-comp="${comp.title}" data-comp-id="${comp.id}" style="padding: 8px 20px; font-size: 0.9rem;">
                ${translations[currentLang].comp.register}
            </button>
        </div>
    `).join('');

    // Removed initTiltEffect() from here to keep competition cards static as requested
}


async function renderLeaderboard(competitionFilter = null) {
    const container = document.getElementById('leaderboard-list');
    const filterSelect = document.getElementById('leaderboard-filter');

    if (!container) return;

    // Attach event listener once
    if (filterSelect && !filterSelect.dataset.listenerAttached) {
        filterSelect.addEventListener('change', (e) => {
            renderLeaderboard(e.target.value);
        });
        filterSelect.dataset.listenerAttached = "true";
    }

    const selectedComp = competitionFilter || (filterSelect ? filterSelect.value : "All");

    container.innerHTML = `<div style="text-align:center; padding: 20px;"><i class="ph ph-spinner ph-spin" style="font-size: 2rem; color: var(--accent);"></i> <p>${translations[currentLang].judge.loading}</p></div>`;

    try {
        const result = await API.getRankings(selectedComp);
        let users = [];

        if (result.success && result.data) {
            // Handle both object with user_rankings or direct array
            users = Array.isArray(result.data) ? result.data : (result.data.user_rankings || []);
        } else {
            // Fallback (Only use local mock if API fails completely, but API usually returns empty array if no matches)
            console.warn("Using fallback data or empty list due to API failure/empty response");
            users = [];
        }

        // Sort if not sorted (though API should sort)
        users.sort((a, b) => (b.points || 0) - (a.points || 0));

        if (users.length === 0) {
            container.innerHTML = `<p style="text-align: center; color: #aaa; padding: 20px;">No participants found for ${selectedComp}.</p>`;
            return;
        }

        container.innerHTML = users.slice(0, 10).map((user, index) => {
            const rank = index + 1;
            const medals = user.medals || "-";
            const isTop3 = rank <= 3;
            const rankBadge = rank === 1 ? '🥇' : rank === 2 ? '🥈' : rank === 3 ? '🥉' : `#${rank}`;

            return `
            <div class="glass leaderboard-item" style="display:flex; justify-content:space-between; align-items:center; padding:15px; margin-bottom:10px; border-radius:10px; transition: transform 0.2s;">
                <div style="display:flex; align-items:center; gap:15px;">
                    <span style="font-size:1.5rem; font-weight:bold; width:40px; text-align:center; color:${isTop3 ? '#ffd700' : 'var(--text-muted)'};">${rankBadge}</span>
                    <span class="name" style="font-weight:bold; font-size:1.1rem;">${user.name}</span>
                </div>
                <div style="display:flex; align-items:center; gap:20px;">
                    <span class="points" style="color:var(--accent); font-weight:bold;">${user.points || 0} XP</span>
                    <span class="medals" style="font-size:1.2rem;">${medals}</span>
                </div>
            </div>
            `;
        }).join('');

    } catch (error) {
        console.error('Leaderboard error:', error);
        container.innerHTML = '<p style="text-align: center; color: #aaa;">Failed to load live rankings.</p>';
    }
}

// === REGISTRATION MODAL LOGIC ===
function initModalLogic() {
    const modal = document.getElementById('reg-modal');
    if (!modal) return;

    const closeBtn = document.querySelector('.close-modal');
    const compNameTitle = document.getElementById('modal-comp-name');
    const form = document.querySelector('#reg-form');

    // Event Delegation for dynamically created buttons
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.reg-btn');
        if (btn) {
            // === CHECK IF USER IS LOGGED IN ===
            const currentUser = JSON.parse(localStorage.getItem('we_session'));

            if (!currentUser) {
                // Not logged in - show login modal instead
                const authModal = document.getElementById('auth-modal');
                if (authModal) {
                    authModal.style.display = 'flex';
                    // Show message to user
                    alert(currentLang === 'ar'
                        ? '⚠️ يجب تسجيل الدخول أولاً للتسجيل في المسابقة'
                        : '⚠️ Please login first to register for competition');
                }
                return; // Stop here
            }

            // User is logged in - proceed with registration
            const compName = btn.getAttribute('data-comp');
            const compId = btn.getAttribute('data-comp-id');
            if (compNameTitle) {
                compNameTitle.innerText = compName;
                compNameTitle.dataset.compId = compId;
            }

            // RESET & REFILL LOGIC
            if (form) {
                form.reset();
                const regName = document.getElementById('input-name');
                const regEmail = document.getElementById('input-email');
                if (regName) regName.value = currentUser.name;
                if (regEmail) regEmail.value = currentUser.email;
            }

            modal.style.display = 'flex';
        }
    });

    if (closeBtn) closeBtn.addEventListener('click', () => { modal.style.display = 'none'; });
    window.addEventListener('click', (e) => { if (e.target == modal) modal.style.display = 'none'; });

    // Toggle Team Details based on participation type
    const typeRadios = form.querySelectorAll('input[name="type"]');
    const teamDetails = document.getElementById('team-details');

    typeRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            if (e.target.value === 'team') {
                teamDetails.style.display = 'block';
                document.getElementById('input-team-name').required = true;
                document.getElementById('input-members').required = true;
            } else {
                teamDetails.style.display = 'none';
                document.getElementById('input-team-name').required = false;
                document.getElementById('input-members').required = false;
            }
        });
    });

    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = form.querySelector('button[type="submit"]');
            const originalHTML = btn.innerHTML;

            // Gather Data
            const compName = document.getElementById('modal-comp-name').innerText;
            const compId = document.getElementById('modal-comp-name').dataset.compId; // Use ID
            const name = document.getElementById('input-name').value;
            const email = document.getElementById('input-email').value;
            const gradeSelect = form.querySelector('select');
            const grade = gradeSelect ? gradeSelect.options[gradeSelect.selectedIndex].text : "-";

            // Capture Type
            const activeType = form.querySelector('input[name="type"]:checked');
            const typeText = activeType ? activeType.nextElementSibling.innerText.trim() : "Individual";

            const registrationData = {
                name,
                email,
                competition: compId || compName, // Prefer ID, fallback to name
                grade,
                type: typeText,
                team_name: document.getElementById('input-team-name').value,
                team_members: document.getElementById('input-members').value,
                school: document.getElementById('input-school').value,
                supervisor: document.getElementById('input-supervisor').value
            };

            // Show loading state
            btn.disabled = true;
            btn.innerHTML = '<i class="ph ph-spinner"></i> <span>' + translations[currentLang].modal.sending + '</span>';

            try {
                // Try API first
                const response = await API.submitRegistration(registrationData);

                if (response.success) {
                    // Success!
                    alert(translations[currentLang].modal.success);
                    modal.style.display = 'none';
                    form.reset();

                    // Also save to localStorage as backup
                    const registrations = JSON.parse(localStorage.getItem('we_registrations')) || [];
                    registrations.unshift({
                        ...registrationData,
                        date: new Date().toLocaleDateString()
                    });
                    localStorage.setItem('we_registrations', JSON.stringify(registrations));
                } else {
                    throw new Error(response.message || 'Registration failed');
                }
            } catch (error) {
                console.error('API Error:', error);

                // Fallback to localStorage
                alert('⚠️ Server not available. Saving locally...');

                const registrations = JSON.parse(localStorage.getItem('we_registrations')) || [];
                registrations.unshift({
                    ...registrationData,
                    date: new Date().toLocaleDateString()
                });
                localStorage.setItem('we_registrations', JSON.stringify(registrations));

                alert('✅ Saved locally!');
                modal.style.display = 'none';
                form.reset();
            } finally {
                // Reset button
                btn.disabled = false;
                btn.innerHTML = originalHTML;
            }
        });
    }
}

// Certificate Modal Close Support
document.addEventListener('DOMContentLoaded', () => {
    const certModal = document.getElementById('cert-modal');
    const certClose = document.querySelector('.cert-close');
    if (certClose && certModal) {
        certClose.onclick = () => certModal.style.display = 'none';
        window.addEventListener('click', (e) => { if (e.target == certModal) certModal.style.display = 'none'; });
    }
    const leaderboardLink = document.querySelector('a[href="#leaderboard"]');
    if (leaderboardLink) {
        leaderboardLink.addEventListener('click', () => {
            renderLeaderboard();
        });
    }
});
