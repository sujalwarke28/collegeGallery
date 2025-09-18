// Authentication module
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.apiBaseUrl = this.resolveApiBaseUrl();
        this.init();
    }

    resolveApiBaseUrl() {
        try {
            if (window.API_BASE_URL) return window.API_BASE_URL;
            const stored = localStorage.getItem('apiBaseUrl');
            if (stored) return stored;
            const { protocol, hostname } = window.location;
            const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
            if (isLocal) return `${protocol}//localhost:3000/api`;
            // Fallback to same-origin path if using a reverse proxy
            return '/api';
        } catch (_) {
            return 'http://localhost:3000/api';
        }
    }

    init() {
        // Listen for auth state changes
        if (window.onAuthStateChanged) {
            window.onAuthStateChanged(window.auth, (user) => {
                this.handleAuthStateChange(user);
            });
        }

        // Bind event listeners
        this.bindEventListeners();
    }

    bindEventListeners() {
        const loginBtn = document.getElementById('loginBtn');
        const logoutBtn = document.getElementById('logoutBtn');
        const getStartedBtn = document.getElementById('getStartedBtn');

        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.signInWithGoogle());
        }

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.signOut());
        }

        if (getStartedBtn) {
            getStartedBtn.addEventListener('click', () => this.signInWithGoogle());
        }
    }

    async handleAuthStateChange(user) {
        if (user) {
            this.currentUser = user;
            await this.syncUserWithBackend(user);
            this.updateUIForLoggedInUser(user);
        } else {
            this.currentUser = null;
            this.updateUIForLoggedOutUser();
        }
    }

    async syncUserWithBackend(firebaseUser) {
        try {
            // Always use the live Firebase auth user to obtain tokens
            const authUser = window.auth?.currentUser || firebaseUser;
            const idToken = await authUser.getIdToken();
            
            const response = await fetch(`${this.apiBaseUrl}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                // Preserve the Firebase user object (with methods) and store backend profile separately
                this.currentUser = firebaseUser;
                this.profile = data.user;
                return this.profile;
            } else {
                console.error('Failed to sync user with backend');
            }
        } catch (error) {
            console.error('Error syncing user:', error);
        }
    }

    async signInWithGoogle() {
        try {
            // Use the provider that's already available on window
            const result = await window.signInWithPopup(window.auth, window.provider);
            // Immediately set user, sync with backend, and update UI without waiting for the listener
            this.currentUser = result.user;
            await this.syncUserWithBackend(result.user);
            this.updateUIForLoggedInUser(result.user);
            this.showToast('Successfully signed in!', 'success');
        } catch (error) {
            console.error('Sign in error:', error);
            this.showToast('Failed to sign in. Please try again.', 'error');
        }
    }

    async signOut() {
        try {
            await window.signOut(window.auth);
            this.showToast('Successfully signed out!', 'success');
        } catch (error) {
            console.error('Sign out error:', error);
            this.showToast('Failed to sign out. Please try again.', 'error');
        }
    }

    updateUIForLoggedInUser(user) {
        const loginBtn = document.getElementById('loginBtn');
        const userMenu = document.getElementById('userMenu');
        const userAvatar = document.getElementById('userAvatar');
        const heroSection = document.getElementById('heroSection');
        const filterSection = document.getElementById('filterSection');
        const gallerySection = document.getElementById('gallerySection');

        if (loginBtn) loginBtn.style.display = 'none';
        if (userMenu) userMenu.style.display = 'block';
        if (userAvatar) userAvatar.src = user.photoURL || '/default-avatar.png';
        if (heroSection) heroSection.style.display = 'none';
        if (filterSection) filterSection.style.display = 'block';
        if (gallerySection) gallerySection.style.display = 'block';

        // Load gallery
        if (window.galleryManager) {
            window.galleryManager.loadPosts();
        }

        // Smoothly scroll to gallery and set URL hash to simulate redirect
        setTimeout(() => {
            if (filterSection) {
                filterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else if (gallerySection) {
                gallerySection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
            try {
                if (window.location.hash !== '#gallery') {
                    window.history.replaceState(null, '', '#gallery');
                }
            } catch (_) {
                // noop
            }
        }, 100);
    }

    updateUIForLoggedOutUser() {
        const loginBtn = document.getElementById('loginBtn');
        const userMenu = document.getElementById('userMenu');
        const heroSection = document.getElementById('heroSection');
        const filterSection = document.getElementById('filterSection');
        const gallerySection = document.getElementById('gallerySection');

        if (loginBtn) loginBtn.style.display = 'block';
        if (userMenu) userMenu.style.display = 'none';
        if (heroSection) heroSection.style.display = 'flex';
        if (filterSection) filterSection.style.display = 'none';
        if (gallerySection) gallerySection.style.display = 'none';

        try {
            if (window.location.hash) {
                window.history.replaceState(null, '', ' ');
            }
        } catch (_) {
            // noop
        }
    }

    async getCurrentUser() {
        if (!this.currentUser) {
            const user = window.auth.currentUser;
            if (user) {
                await this.syncUserWithBackend(user);
            }
        }
        return this.currentUser;
    }

    async getAuthToken() {
        // Get token from the live Firebase auth user to avoid issues with plain-object copies
        const user = window.auth?.currentUser || (await this.getCurrentUser());
        if (user && typeof user.getIdToken === 'function') {
            // Ensure backend user exists before returning token
            if (!this.profile) {
                try { await this.syncUserWithBackend(user); } catch (_) {}
            }
            return await user.getIdToken();
        }
        return null;
    }

    async makeAuthenticatedRequest(url, options = {}) {
        const token = await this.getAuthToken();
        if (!token) {
            throw new Error('User not authenticated');
        }

        const defaultOptions = {
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                ...options.headers
            }
        };

        return fetch(url, { ...defaultOptions, ...options });
    }

    showToast(message, type = 'info') {
        let toastContainer = document.getElementById('toastContainer');
        if (!toastContainer) {
            toastContainer = document.createElement('div');
            toastContainer.id = 'toastContainer';
            toastContainer.className = 'toast-container';
            document.body.appendChild(toastContainer);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);
        requestAnimationFrame(() => toast.classList.add('show'));
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }

    // Profile management
    async updateProfile(profileData) {
        try {
            const response = await this.makeAuthenticatedRequest(
                `${this.apiBaseUrl}/auth/profile`,
                {
                    method: 'PUT',
                    body: JSON.stringify(profileData)
                }
            );

            if (response.ok) {
                const data = await response.json();
                this.currentUser = { ...this.currentUser, ...data.user };
                this.showToast('Profile updated successfully!', 'success');
                return data.user;
            } else {
                throw new Error('Failed to update profile');
            }
        } catch (error) {
            console.error('Profile update error:', error);
            this.showToast('Failed to update profile', 'error');
            throw error;
        }
    }

    async getProfile() {
        try {
            const response = await this.makeAuthenticatedRequest(
                `${this.apiBaseUrl}/auth/me`
            );

            if (response.ok) {
                const data = await response.json();
                this.currentUser = { ...this.currentUser, ...data.user };
                return data.user;
            } else {
                throw new Error('Failed to get profile');
            }
        } catch (error) {
            console.error('Get profile error:', error);
            throw error;
        }
    }
}

// Initialize auth manager
window.authManager = new AuthManager();
