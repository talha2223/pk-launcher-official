// Main application JavaScript
class PKLauncherWebsite {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkAuthState();
        this.setupSmoothScrolling();
        this.setupDownloadButtons();
        this.setupLauncherStatus();
        this.launcherIntegration = new PKLauncherIntegration();
    }

    setupEventListeners() {
        // Login modal
        const loginBtn = document.getElementById('login-btn');
        const loginModal = document.getElementById('login-modal');
        const closeBtn = document.querySelector('.close');
        const loginForm = document.getElementById('login-form');
        const googleLoginBtn = document.getElementById('google-login');
        const githubLoginBtn = document.getElementById('github-login');
        const logoutBtn = document.getElementById('logout-btn');

        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.showLoginModal());
        }

        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.hideLoginModal());
        }

        if (loginModal) {
            loginModal.addEventListener('click', (e) => {
                if (e.target === loginModal) {
                    this.hideLoginModal();
                }
            });
        }

        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleEmailLogin(e));
        }

        if (googleLoginBtn) {
            googleLoginBtn.addEventListener('click', () => this.handleGoogleLogin());
        }

        if (githubLoginBtn) {
            githubLoginBtn.addEventListener('click', () => this.handleGithubLogin());
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }

        // Navigation buttons
        const docsBtn = document.getElementById('docs-btn');
        if (docsBtn) {
            docsBtn.addEventListener('click', () => {
                window.location.href = '#docs';
            });
        }

        const downloadBtn = document.getElementById('download-btn');
        if (downloadBtn) {
            downloadBtn.addEventListener('click', () => {
                window.location.href = '#download';
            });
        }
    }

    setupSmoothScrolling() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    setupDownloadButtons() {
        const downloadButtons = document.querySelectorAll('.download-btn');
        downloadButtons.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const platform = btn.classList.contains('windows') ? 'windows' :
                               btn.classList.contains('macos') ? 'macos' : 'linux';
                this.handleDownload(platform);
            });
        });
    }

    setupLauncherStatus() {
        const checkBtn = document.getElementById('check-launcher');
        const syncBtn = document.getElementById('sync-instances');

        if (checkBtn) {
            checkBtn.addEventListener('click', () => this.checkLauncherStatus());
        }

        if (syncBtn) {
            syncBtn.addEventListener('click', () => this.syncInstances());
        }

        // Auto-check launcher status on load
        this.checkLauncherStatus();
    }

    async checkLauncherStatus() {
        const statusIndicator = document.getElementById('launcher-status');
        const statusText = statusIndicator.querySelector('.status-text');
        const statusDot = statusIndicator.querySelector('.status-dot');
        const statusDetails = document.getElementById('status-details');
        const syncBtn = document.getElementById('sync-instances');

        // Set checking status
        statusDot.className = 'status-dot checking';
        statusText.textContent = 'Checking launcher status...';

        try {
            const status = await this.launcherIntegration.checkLauncherStatus();
            
            if (status) {
                // Launcher is online
                statusDot.className = 'status-dot online';
                statusText.textContent = 'PK Launcher is running';
                statusDetails.textContent = `Version ${status.version} - Connected and ready`;
                if (syncBtn) syncBtn.disabled = false;
            } else {
                // Launcher is offline
                statusDot.className = 'status-dot offline';
                statusText.textContent = 'PK Launcher is not running';
                statusDetails.textContent = 'Start PK Launcher to enable web integration features';
                if (syncBtn) syncBtn.disabled = true;
            }
        } catch (error) {
            // Error checking status
            statusDot.className = 'status-dot offline';
            statusText.textContent = 'Unable to connect to launcher';
            statusDetails.textContent = 'Make sure PK Launcher is running and web integration is enabled';
            if (syncBtn) syncBtn.disabled = true;
        }
    }

    async syncInstances() {
        const syncBtn = document.getElementById('sync-instances');
        const originalText = syncBtn.textContent;
        
        try {
            syncBtn.textContent = 'Syncing...';
            syncBtn.disabled = true;
            
            const instances = await this.launcherIntegration.syncInstancesWithFirebase();
            
            // Show success message
            this.showSuccess(`Successfully synced ${instances.length} instances`);
            
        } catch (error) {
            this.showError(`Failed to sync instances: ${error.message}`);
        } finally {
            syncBtn.textContent = originalText;
            syncBtn.disabled = false;
            
            // Re-check launcher status
            this.checkLauncherStatus();
        }
    }

    showLoginModal() {
        const modal = document.getElementById('login-modal');
        if (modal) {
            modal.style.display = 'block';
        }
    }

    hideLoginModal() {
        const modal = document.getElementById('login-modal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    async handleEmailLogin(e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        try {
            const result = await window.firebaseAuth.auth.signInWithEmailAndPassword(email, password);
            this.handleAuthSuccess(result.user);
            this.hideLoginModal();
        } catch (error) {
            console.error('Email login error:', error);
            this.showError(error.message);
        }
    }

    async handleGoogleLogin() {
        try {
            const result = await window.firebaseAuth.auth.signInWithPopup(window.firebaseAuth.googleProvider);
            this.handleAuthSuccess(result.user);
            this.hideLoginModal();
        } catch (error) {
            console.error('Google login error:', error);
            this.showError(error.message);
        }
    }

    async handleGithubLogin() {
        try {
            const result = await window.firebaseAuth.auth.signInWithPopup(window.firebaseAuth.githubProvider);
            this.handleAuthSuccess(result.user);
            this.hideLoginModal();
        } catch (error) {
            console.error('GitHub login error:', error);
            this.showError(error.message);
        }
    }

    async handleLogout() {
        try {
            await window.firebaseAuth.auth.signOut();
            this.handleAuthLogout();
        } catch (error) {
            console.error('Logout error:', error);
        }
    }

    handleAuthSuccess(user) {
        this.currentUser = user;
        this.updateUIForLoggedInUser();
        this.saveUserToDatabase(user);
    }

    handleAuthLogout() {
        this.currentUser = null;
        this.updateUIForLoggedOutUser();
    }

    updateUIForLoggedInUser() {
        const loginBtn = document.getElementById('login-btn');
        const userMenu = document.getElementById('user-menu');
        const userName = document.getElementById('user-name');
        const userAvatar = document.getElementById('user-avatar');

        if (loginBtn) loginBtn.style.display = 'none';
        if (userMenu) userMenu.style.display = 'block';
        if (userName && this.currentUser) {
            userName.textContent = this.currentUser.displayName || this.currentUser.email;
        }
        if (userAvatar && this.currentUser) {
            userAvatar.src = this.currentUser.photoURL || 'https://via.placeholder.com/40';
        }
    }

    updateUIForLoggedOutUser() {
        const loginBtn = document.getElementById('login-btn');
        const userMenu = document.getElementById('user-menu');

        if (loginBtn) loginBtn.style.display = 'block';
        if (userMenu) userMenu.style.display = 'none';
    }

    async saveUserToDatabase(user) {
        try {
            const userRef = window.firebaseAuth.db.collection('users').doc(user.uid);
            await userRef.set({
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                photoURL: user.photoURL,
                lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
                launcherInstances: []
            }, { merge: true });
        } catch (error) {
            console.error('Error saving user to database:', error);
        }
    }

    async checkAuthState() {
        window.firebaseAuth.auth.onAuthStateChanged(user => {
            if (user) {
                this.currentUser = user;
                this.updateUIForLoggedInUser();
            } else {
                this.currentUser = null;
                this.updateUIForLoggedOutUser();
            }
        });
    }

    handleDownload(platform) {
        // Simulate download - in real implementation, this would link to actual files
        const downloadUrls = {
            windows: 'https://github.com/your-repo/pk-launcher/releases/latest/download/PK-Launcher-Windows.exe',
            macos: 'https://github.com/your-repo/pk-launcher/releases/latest/download/PK-Launcher-macOS.dmg',
            linux: 'https://github.com/your-repo/pk-launcher/releases/latest/download/PK-Launcher-Linux.AppImage'
        };

        const url = downloadUrls[platform];
        if (url) {
            // Create a temporary link to trigger download
            const link = document.createElement('a');
            link.href = url;
            link.download = `PK-Launcher-${platform}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Track download in analytics if user is logged in
            if (this.currentUser) {
                this.trackDownload(platform);
            }
        }
    }

    async trackDownload(platform) {
        try {
            await window.firebaseAuth.db.collection('downloads').add({
                userId: this.currentUser.uid,
                platform: platform,
                timestamp: firebase.firestore.FieldValue.serverTimestamp()
            });
        } catch (error) {
            console.error('Error tracking download:', error);
        }
    }

    showError(message) {
        this.showNotification(message, '#ff4444');
    }

    showSuccess(message) {
        this.showNotification(message, '#44ff44');
    }

    showNotification(message, backgroundColor) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${backgroundColor};
            color: white;
            padding: 1rem;
            border-radius: 8px;
            z-index: 3000;
            max-width: 300px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            animation: slideIn 0.3s ease-out;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-in';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }

    // Connect to PK Launcher data
    async getLauncherData() {
        if (!this.currentUser) return null;

        try {
            const userDoc = await window.firebaseAuth.db.collection('users').doc(this.currentUser.uid).get();
            return userDoc.data();
        } catch (error) {
            console.error('Error getting launcher data:', error);
            return null;
        }
    }

    async syncLauncherData(launcherData) {
        if (!this.currentUser) return;

        try {
            await window.firebaseAuth.db.collection('users').doc(this.currentUser.uid).update({
                launcherInstances: launcherData.instances || [],
                settings: launcherData.settings || {},
                lastSync: firebase.firestore.FieldValue.serverTimestamp()
            });
        } catch (error) {
            console.error('Error syncing launcher data:', error);
        }
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PKLauncherWebsite();
});

// Expose the app instance for potential external use
window.PKLauncherWebsite = PKLauncherWebsite;
