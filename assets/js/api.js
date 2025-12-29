/**
 * API Helper Functions
 * Handles communication with Google Sheets (via Apps Script)
 */

// API Configuration
const API_CONFIG = {
    // Paste your Google Apps Script Web App URL here
    googleScriptURL: 'https://script.google.com/macros/s/AKfycbzckFUb2Bd6yvk4A_F0uu9Xo2O9Y4bHas2KAShaqjdx6uX5iXaPctMtDLvp_HNt-4I2/exec',

    // API Endpoints (as parameters for Google Script)
    actions: {
        submitRegistration: 'submitRegistration',
        getRegistrations: 'getRegistrations',
        getRankings: 'getRankings',
        getJudgingProjects: 'getJudgingProjects',
        submitScore: 'submitScore',
        registerUser: 'registerUser'
    },

    isConfigured: true // Set to true once URL is provided
};

// API Helper Class
class API {
    /**
     * Check if API is configured
     */
    static async checkConfiguration() {
        return API_CONFIG.googleScriptURL !== 'YOUR_GOOGLE_SCRIPT_URL_HERE';
    }

    /**
     * Make API request to Google Sheets via Apps Script
     */
    static async request(action, data = null, method = 'POST') {
        if (!await this.checkConfiguration()) {
            console.error('API Error: Google Script URL not configured.');
            return { success: false, message: 'API not configured' };
        }

        let url = API_CONFIG.googleScriptURL;

        try {
            const options = {
                method: method,
                redirect: 'follow', // Required for Apps Script redirects
                headers: {
                    'Content-Type': 'text/plain;charset=utf-8', // Bypass CORS preflight
                }
            };

            if (method === 'POST') {
                const bodyData = { action: action, ...data };
                options.body = JSON.stringify(bodyData);
            } else if (method === 'GET') {
                url += (url.includes('?') ? '&' : '?') + `action=${action}`;
                if (data) {
                    for (let key in data) {
                        url += `&${key}=${encodeURIComponent(data[key])}`;
                    }
                }
            }

            const response = await fetch(url, options);
            if (!response.ok) throw new Error(`HTTP Error ${response.status}`);

            const result = await response.json();
            return result;

        } catch (error) {
            console.error('API Error:', error);
            return {
                success: false,
                message: 'Failed to connect to Google Sheets'
            };
        }
    }

    static async submitRegistration(registrationData) {
        return await this.request(API_CONFIG.actions.submitRegistration, registrationData, 'POST');
    }

    static async registerUser(userData) {
        return await this.request(API_CONFIG.actions.registerUser, userData, 'POST');
    }

    static async getRegistrations() {
        return await this.request(API_CONFIG.actions.getRegistrations, null, 'GET');
    }

    static async getRankings(competition = "All") {
        const data = competition && competition !== "All" ? { competition: competition } : null;
        return await this.request(API_CONFIG.actions.getRankings, data, 'GET');
    }

    static async getJudgingProjects() {
        return await this.request(API_CONFIG.actions.getJudgingProjects, null, 'GET');
    }

    static async submitScore(scoreData) {
        return await this.request(API_CONFIG.actions.submitScore, scoreData, 'POST');
    }



    static async getUsers() {
        return { success: true, data: [] }; // Not strictly needed for public view
    }

    static async getDashboardStats(email) {
        return await this.request('getDashboardStats', { email: email }, 'GET');
    }

    static async uploadProject(formData) {
        return { success: false, message: 'File upload not supported in Google Sheets version' };
    }
}

// Export for use in app.js
window.API = API;
