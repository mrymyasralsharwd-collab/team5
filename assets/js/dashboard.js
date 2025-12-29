/**
 * Student Dashboard Logic
 * Handles content rendering and project submission
 */

document.addEventListener('DOMContentLoaded', () => {
    DashboardApp.init();
});

const DashboardApp = {
    init() {
        // 1. Session Check
        this.currentUser = JSON.parse(localStorage.getItem('we_session'));

        if (!this.currentUser) {
            // Instead of immediate redirect which can loop, show a message
            document.body.innerHTML = '<div style="background: #0f172a; color: white; height: 100vh; display: flex; align-items: center; justify-content: center; font-family: sans-serif;"><div><h1>Session Expired</h1><p>Please <a href="index.html" style="color: #4776e6;">login again</a> to access your dashboard.</p></div></div>';
            setTimeout(() => { window.location.href = 'index.html'; }, 3000);
            return;
        }

        try {
            this.cacheDOM();
            this.bindEvents();
            this.initLanguageToggle();
            this.updateContent();
            this.loadDashboardData();
        } catch (err) {
            console.error('Initialisation Error:', err);
        }
    },

    cacheDOM() {
        // UI Elements
        this.userDisplay = document.getElementById('user-display');
        this.sidebarName = document.getElementById('sidebar-user-name');
        this.sidebarEmail = document.getElementById('sidebar-user-email');
        this.welcomeName = document.getElementById('welcome-name');

        // Stats
        this.statXP = document.getElementById('stat-xp');
        this.statRank = document.getElementById('stat-rank');
        this.statProjects = document.getElementById('stat-projects');

        // Lists
        this.regList = document.getElementById('registration-list');
        this.projectsList = document.getElementById('projects-list');
        this.certsList = document.getElementById('certificates-list');

        // Tabs
        this.navItems = document.querySelectorAll('.nav-item');
        this.tabPanes = document.querySelectorAll('.tab-pane');

        // Modals
        this.projectModal = document.getElementById('project-modal');
        this.projectForm = document.getElementById('project-submit-form');
        this.newProjectBtn = document.getElementById('new-project-btn');
        this.closeModalBtn = this.projectModal ? this.projectModal.querySelector('.close-modal') : null;

        // File Upload
        this.fileInput = document.getElementById('project-file');
        this.fileTrigger = document.getElementById('file-trigger');
        this.fileName = document.getElementById('file-name');

        // Logout
        this.logoutBtn = document.getElementById('logout-btn');
    },

    bindEvents() {
        // Logout
        if (this.logoutBtn) {
            this.logoutBtn.addEventListener('click', () => {
                localStorage.removeItem('we_session');
                window.location.href = 'index.html';
            });
        }

        // Tab Switching
        this.navItems.forEach(item => {
            item.addEventListener('click', () => {
                const targetTab = item.dataset.tab;
                this.switchTab(targetTab);
            });
        });

        // Project Modal
        if (this.newProjectBtn) {
            this.newProjectBtn.addEventListener('click', () => {
                this.projectModal.style.display = 'flex';
            });
        }

        if (this.closeModalBtn) {
            this.closeModalBtn.addEventListener('click', () => {
                this.projectModal.style.display = 'none';
            });
        }

        // File Trigger
        if (this.fileTrigger) {
            this.fileTrigger.addEventListener('click', () => this.fileInput.click());
        }

        if (this.fileInput) {
            this.fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    this.fileName.innerText = e.target.files[0].name;
                }
            });
        }

        // Form Submit
        if (this.projectForm) {
            this.projectForm.addEventListener('submit', (e) => this.handleProjectSubmit(e));
        }

        // Global click to close modal
        window.addEventListener('click', (e) => {
            if (e.target == this.projectModal) this.projectModal.style.display = 'none';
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
            if (this.data) this.renderDashboard(this.data); // Re-render dynamic content
        });
    },

    updateContent() {
        const elements = document.querySelectorAll('[data-i18n]');
        elements.forEach(el => {
            const key = el.getAttribute('data-i18n');
            const value = key.split('.').reduce((obj, k) => obj && obj[k], translations[this.currentLang]);
            if (value) el.innerHTML = value;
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

    switchTab(tabId) {
        this.navItems.forEach(i => i.classList.remove('active'));
        this.tabPanes.forEach(p => p.classList.remove('active'));

        document.querySelector(`.nav-item[data-tab="${tabId}"]`).classList.add('active');
        document.getElementById(`tab-${tabId}`).classList.add('active');
    },

    async loadDashboardData() {
        try {
            console.log('Fetching dashboard data for:', this.currentUser.email);
            const result = await API.getDashboardStats(this.currentUser.email);
            console.log('Dashboard Data Result:', result);
            if (result.success) {
                this.renderDashboard(result.data);
            } else {
                console.error('Failed to load dashboard data:', result.message);
            }
        } catch (error) {
            console.error('Data error:', error);
        }
    },

    renderDashboard(data) {
        this.data = data; // Store data globally for access
        const { user, registrations, projects, certificates } = data;

        // Update UI Text
        this.userDisplay.innerText = user.name;
        this.sidebarName.innerText = user.name;
        this.sidebarEmail.innerText = user.email;
        this.welcomeName.innerText = user.name.split(' ')[0];

        this.statXP.innerText = (user.points || 0) + " XP";
        this.statRank.innerText = "#" + user.rank;
        this.statProjects.innerText = projects.length;

        // Render Registrations

        if (registrations.length > 0) {
            this.regList.innerHTML = registrations.map(reg => `
                <div class="reg-item">
                    <div class="reg-info">
                        <h4>${reg.competition}</h4>
                        <span>${new Date(reg.created_at).toLocaleDateString(this.currentLang === 'ar' ? 'ar-EG' : 'en-US')} • ${reg.type}</span>
                    </div>
                    <div class="status-badge">${this.t('dash.status_registered')}</div>
                </div>
            `).join('');

            // Fill Project Select
            const regSelect = document.getElementById('project-reg-id');
            if (regSelect) {
                regSelect.innerHTML = `<option value="" disabled selected>${this.t('dash.modal_reg_placeholder')}</option>` +
                    registrations.map(reg => `<option value="${reg.id}">${reg.competition}</option>`).join('');
            }
        } else {
            this.regList.innerHTML = `<p style="color: #aaa; text-align: center; padding: 20px;">${this.t('dash.no_regs')}</p>`;
        }

        // Render Projects
        if (projects.length > 0) {
            this.projectsList.innerHTML = projects.map(proj => `
                <div class="glass card" style="text-align: left; padding: 20px;">
                    <h3 style="margin-bottom: 5px;">${proj.title}</h3>
                    <p style="font-size: 0.8rem; color: var(--accent); margin-bottom: 10px;">${proj.competition}</p>
                    <p style="font-size: 0.9rem; margin-bottom: 15px;">${proj.description || this.t('dash.no_desc')}</p>
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                        <span class="status-badge" style="background: ${this.getStatusColor(proj.status)}">${this.t('dash.status_' + (proj.status || 'pending'))}</span>
                        <div style="display: flex; gap: 10px;">
                            ${proj.file_path ? `<a href="${proj.file_path}" target="_blank" style="color: var(--primary); font-size: 0.9rem;"><i class="ph ph-file-pdf"></i> ${this.t('dash.view_file')}</a>` : ''}
                            ${proj.status === 'approved' ? `<button class="btn btn-outline download-cert-btn" data-id="${proj.id}" style="padding: 2px 10px; font-size: 0.8rem; border-color: var(--accent); color: var(--accent);"><i class="ph ph-certificate"></i> ${this.t('dash.nav_certs')}</button>` : ''}
                        </div>
                    </div>
                </div>
            `).join('');

            // Add listeners for certificates
            document.querySelectorAll('.download-cert-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const projId = e.target.closest('.download-cert-btn').dataset.id;
                    const proj = this.data.projects.find(p => p.id == projId);
                    CertificateGenerator.generate({
                        name: this.data.user.name,
                        team_name: proj.team_name || this.data.user.name,
                        competition: proj.competition
                    });
                });
            });
        }

        // Render Certificates Tab
        const approvedProjects = projects.filter(p => p.status === 'approved');
        if (approvedProjects.length > 0) {
            this.certsList.innerHTML = approvedProjects.map(proj => `
                <div class="glass card" style="display: flex; justify-content: space-between; align-items: center; padding: 20px;">
                    <div>
                        <h4 style="margin: 0;">${proj.competition}</h4>
                        <p style="font-size: 0.8rem; color: #aaa;">${this.currentLang === 'ar' ? 'صدر بتاريخ' : 'Issued on'} ${new Date(proj.created_at).toLocaleDateString(this.currentLang === 'ar' ? 'ar-EG' : 'en-US')}</p>
                    </div>
                    <button class="btn btn-primary download-cert-btn" data-id="${proj.id}">
                        <i class="ph ph-download-simple"></i> ${this.t('dash.download_cert')}
                    </button>
                </div>
            `).join('');

            // Re-bind listeners for the tab view
            this.certsList.querySelectorAll('.download-cert-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const projId = e.target.closest('.download-cert-btn').dataset.id;
                    const proj = this.data.projects.find(p => p.id == projId);
                    CertificateGenerator.generate({
                        name: this.data.user.name,
                        team_name: proj.team_name || this.data.user.name,
                        competition: proj.competition
                    });
                });
            });
        }
    },

    getStatusColor(status) {
        switch (status) {
            case 'approved': return 'rgba(0, 200, 83, 0.2)';
            case 'rejected': return 'rgba(255, 82, 82, 0.2)';
            default: return 'rgba(71, 118, 230, 0.2)';
        }
    },

    async handleProjectSubmit(e) {
        e.preventDefault();
        const submitBtn = this.projectForm.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerText;

        const formData = new FormData();
        formData.append('registration_id', document.getElementById('project-reg-id').value);
        formData.append('title', document.getElementById('project-title').value);
        formData.append('description', document.getElementById('project-desc').value);
        formData.append('category', document.getElementById('project-category').value);
        formData.append('video_url', document.getElementById('project-video').value);

        if (this.fileInput.files[0]) {
            formData.append('project_file', this.fileInput.files[0]);
        }

        submitBtn.disabled = true;
        submitBtn.innerText = this.t('dash.modal_submitting');

        try {
            const result = await API.uploadProject(formData);
            if (result.success) {
                alert(this.t('dash.modal_success'));
                this.projectModal.style.display = 'none';
                this.projectForm.reset();
                this.fileName.innerText = this.t('dash.modal_no_file');
                this.loadDashboardData(); // Refresh
            } else {
                alert('Error: ' + result.message);
            }
        } catch (error) {
            alert(this.t('dash.modal_error'));
            console.error(error);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerText = originalText;
        }
    }
};
