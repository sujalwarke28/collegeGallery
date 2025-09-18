// Main application initialization
document.addEventListener('DOMContentLoaded', function() {
    // Initialize modals
    initializeModals();
    
    // Initialize profile management
    initializeProfile();
    
    // Initialize post interactions
    initializePostInteractions();
    
    // Initialize responsive features
    initializeResponsiveFeatures();
    
    // Initialize explore button
    initializeExploreButton();
});

function initializeModals() {
    // Close modals when clicking outside
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.classList.remove('show');
        }
    });

    // Close modals with escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            const openModal = document.querySelector('.modal.show');
            if (openModal) {
                openModal.classList.remove('show');
            }
        }
    });

    // Post modal close
    const closePostModal = document.getElementById('closePostModal');
    if (closePostModal) {
        closePostModal.addEventListener('click', () => {
            document.getElementById('postModal').classList.remove('show');
        });
    }

    // Profile modal close
    const closeProfileModal = document.getElementById('closeProfileModal');
    if (closeProfileModal) {
        closeProfileModal.addEventListener('click', () => {
            document.getElementById('profileModal').classList.remove('show');
        });
    }
}

function initializeProfile() {
    const profileLink = document.getElementById('profileLink');
    const portfolioLink = document.getElementById('portfolioLink');
    const settingsLink = document.getElementById('settingsLink');
    const profileForm = document.getElementById('profileForm');
    const cancelProfile = document.getElementById('cancelProfile');

    // Profile link
    if (profileLink) {
        profileLink.addEventListener('click', (e) => {
            e.preventDefault();
            openProfileModal();
        });
    }

    // Portfolio link
    if (portfolioLink) {
        portfolioLink.addEventListener('click', (e) => {
            e.preventDefault();
            // TODO: Implement portfolio view
            showToast('Portfolio feature coming soon!', 'info');
        });
    }

    // Settings link
    if (settingsLink) {
        settingsLink.addEventListener('click', (e) => {
            e.preventDefault();
            openProfileModal();
        });
    }

    // Profile form
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileSubmit);
    }

    // Cancel profile
    if (cancelProfile) {
        cancelProfile.addEventListener('click', () => {
            document.getElementById('profileModal').classList.remove('show');
        });
    }
}

async function openProfileModal() {
    if (!window.authManager.currentUser) {
        showToast('Please sign in to view profile', 'error');
        return;
    }

    try {
        const user = await window.authManager.getProfile();
        populateProfileForm(user);
        document.getElementById('profileModal').classList.add('show');
    } catch (error) {
        console.error('Error loading profile:', error);
        showToast('Failed to load profile', 'error');
    }
}

function populateProfileForm(user) {
    document.getElementById('profileBio').value = user.bio || '';
    document.getElementById('profileCollege').value = user.college || '';
    document.getElementById('profileMajor').value = user.major || '';
    document.getElementById('profileGraduationYear').value = user.graduationYear || '';
}

async function handleProfileSubmit(e) {
    e.preventDefault();

    const profileData = {
        bio: document.getElementById('profileBio').value,
        college: document.getElementById('profileCollege').value,
        major: document.getElementById('profileMajor').value,
        graduationYear: parseInt(document.getElementById('profileGraduationYear').value)
    };

    try {
        await window.authManager.updateProfile(profileData);
        document.getElementById('profileModal').classList.remove('show');
    } catch (error) {
        console.error('Profile update error:', error);
    }
}

function initializePostInteractions() {
    // Like button functionality
    document.addEventListener('click', async function(e) {
        if (e.target.closest('.like-btn')) {
            e.stopPropagation();
            const button = e.target.closest('.like-btn');
            const postId = button.dataset.postId;
            await toggleLike(postId, button);
        }
    });

    // Comment functionality (placeholder)
    document.addEventListener('click', function(e) {
        if (e.target.closest('.comment-btn')) {
            e.stopPropagation();
            // TODO: Implement comment functionality
            showToast('Comment feature coming soon!', 'info');
        }
    });
}

async function toggleLike(postId, button) {
    if (!window.authManager.currentUser) {
        showToast('Please sign in to like posts', 'error');
        return;
    }

    try {
        const token = await window.authManager.getAuthToken();
        const base = window.authManager.apiBaseUrl;
        const response = await fetch(`${base}/likes/post/${postId}`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (response.ok) {
            const data = await response.json();
            const heartIcon = button.querySelector('i');
            const countSpan = button.querySelector('span');
            
            if (data.liked) {
                button.classList.add('liked');
                heartIcon.classList.add('fas');
                heartIcon.classList.remove('far');
            } else {
                button.classList.remove('liked');
                heartIcon.classList.remove('fas');
                heartIcon.classList.add('far');
            }
            
            countSpan.textContent = data.likeCount;
        } else {
            throw new Error('Failed to toggle like');
        }
    } catch (error) {
        console.error('Like toggle error:', error);
        showToast('Failed to update like', 'error');
    }
}

function initializeResponsiveFeatures() {
    // Mobile menu toggle (if needed)
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');
    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => {
            const navMenu = document.getElementById('navMenu');
            if (navMenu) {
                navMenu.classList.toggle('active');
            }
        });
    }

    // Handle window resize
    window.addEventListener('resize', debounce(() => {
        // Adjust layout for mobile/desktop
        adjustLayoutForScreenSize();
    }, 250));
}

function adjustLayoutForScreenSize() {
    const isMobile = window.innerWidth <= 768;
    
    // Adjust gallery grid for mobile
    const galleryGrid = document.getElementById('galleryGrid');
    if (galleryGrid) {
        if (isMobile) {
            galleryGrid.style.gridTemplateColumns = '1fr';
        } else {
            galleryGrid.style.gridTemplateColumns = 'repeat(auto-fill, minmax(300px, 1fr))';
        }
    }
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

function showToast(message, type = 'info') {
    if (window.authManager) {
        window.authManager.showToast(message, type);
    } else {
        console.log(`Toast: ${message} (${type})`);
    }
}

// Error handling
window.addEventListener('error', function(e) {
    console.error('Global error:', e.error);
    showToast('An unexpected error occurred', 'error');
});

window.addEventListener('unhandledrejection', function(e) {
    console.error('Unhandled promise rejection:', e.reason);
    showToast('An unexpected error occurred', 'error');
});

// Service Worker registration (for future PWA features)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        // navigator.serviceWorker.register('/sw.js')
        //     .then(registration => console.log('SW registered'))
        //     .catch(error => console.log('SW registration failed'));
    });
}

function initializeExploreButton() {
    const exploreBtn = document.getElementById('exploreBtn');
    if (exploreBtn) {
        exploreBtn.addEventListener('click', () => {
            // Hide hero section and show gallery
            const heroSection = document.getElementById('heroSection');
            const filterSection = document.getElementById('filterSection');
            const gallerySection = document.getElementById('gallerySection');
            
            if (heroSection) heroSection.style.display = 'none';
            if (filterSection) filterSection.style.display = 'block';
            if (gallerySection) gallerySection.style.display = 'block';
            
            // Load posts if gallery manager exists
            if (window.galleryManager) {
                window.galleryManager.resetAndLoadPosts();
            }
            
            // Scroll to gallery
            if (gallerySection) {
                gallerySection.scrollIntoView({ behavior: 'smooth' });
            }
        });
    }
}
