// Gallery management module
class GalleryManager {
    constructor() {
        this.apiOrigin = this.resolveApiOrigin();
        this.apiBaseUrl = `${this.apiOrigin}/api`;
        this.currentPage = 1;
        this.currentFilter = 'all';
        this.currentSearch = '';
        this.isLoading = false;
        this.hasMorePosts = true;
        this.posts = [];
        
        this.init();
    }

    resolveApiOrigin() {
        try {
            if (window.API_BASE_URL) {
                // If provided as full base, strip trailing /api if present
                const base = window.API_BASE_URL.replace(/\/$/, '');
                return base.endsWith('/api') ? base.slice(0, -4) : base;
            }
            const stored = localStorage.getItem('apiBaseUrl');
            if (stored) {
                const base = stored.replace(/\/$/, '');
                return base.endsWith('/api') ? base.slice(0, -4) : base;
            }
            const { protocol, hostname } = window.location;
            const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
            if (isLocal) return `${protocol}//localhost:3000`;
            return `${protocol}//${window.location.host}`;
        } catch (_) {
            return 'http://localhost:3000';
        }
    }

    async deletePost(postId, triggerEl) {
        if (!postId) return;
        const confirmDelete = window.confirm('Delete this post? This cannot be undone.');
        if (!confirmDelete) return;

        try {
            const token = await window.authManager.getAuthToken();
            const response = await fetch(`${this.apiBaseUrl}/posts/${postId}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (response.ok) {
                // Remove from DOM
                const container = triggerEl.closest('.gallery-item');
                if (container && container.parentNode) {
                    container.parentNode.removeChild(container);
                }
                this.showToast('Post deleted', 'success');
            } else {
                let msg = `Delete failed (${response.status})`;
                try {
                    const err = await response.json();
                    if (err?.error) msg = err.error;
                } catch (_) {}
                throw new Error(msg);
            }
        } catch (error) {
            console.error('Delete post error:', error);
            this.showToast(error.message || 'Failed to delete post', 'error');
        }
    }

    init() {
        this.bindEventListeners();
        this.setupInfiniteScroll();
    }

    bindEventListeners() {
        // Filter tabs
        const filterTabs = document.querySelectorAll('.filter-tab');
        filterTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                // Use the button element's dataset to avoid picking child icon/span
                const filter = tab.dataset.filter;
                if (filter) this.setActiveFilter(filter);
            });
        });

        // Search
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            let searchTimeout;
            searchInput.addEventListener('input', (e) => {
                clearTimeout(searchTimeout);
                searchTimeout = setTimeout(() => {
                    this.currentSearch = e.target.value;
                    this.resetAndLoadPosts();
                }, 500);
            });
        }

        // Upload modal
        const uploadBtn = document.getElementById('uploadBtn');
        const uploadModal = document.getElementById('uploadModal');
        const closeUploadModal = document.getElementById('closeUploadModal');
        const cancelUpload = document.getElementById('cancelUpload');
        const uploadForm = document.getElementById('uploadForm');

        if (uploadBtn) {
            uploadBtn.addEventListener('click', () => this.openUploadModal(true));
        }

        if (closeUploadModal) {
            closeUploadModal.addEventListener('click', () => this.closeUploadModal());
        }

        if (cancelUpload) {
            cancelUpload.addEventListener('click', () => this.closeUploadModal());
        }

        if (uploadForm) {
            // Prevent any default submit behavior and bubbling that could cause reload
            uploadForm.addEventListener('submit', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.handleUpload(e);
            });
        }

        // File upload area
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');

        if (uploadArea && fileInput) {
            this.setupFileUpload(uploadArea, fileInput);
        }

        // Load more button
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', () => this.loadMorePosts());
        }

        // Clear filters
        const clearFiltersBtn = document.getElementById('clearFiltersBtn');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => this.clearFilters());
        }

        // Delegated delete action (works for grid and modal content)
        document.addEventListener('click', async (e) => {
            const target = e.target.closest('[data-action="delete"]');
            if (!target) return;
            e.preventDefault();
            e.stopPropagation();
            const postId = target.getAttribute('data-post-id');
            await this.deletePost(postId, target);
        });
    }

    setupInfiniteScroll() {
        window.addEventListener('scroll', () => {
            if (this.isLoading || !this.hasMorePosts) return;

            const { scrollTop, scrollHeight, clientHeight } = document.documentElement;
            if (scrollTop + clientHeight >= scrollHeight - 1000) {
                this.loadMorePosts();
            }
        });
    }

    setupFileUpload(uploadArea, fileInput) {
        // Drag and drop
        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.classList.remove('dragover');
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                fileInput.files = files;
                this.handleFileSelect(files[0]);
            }
        });

        // Click to upload
        uploadArea.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            fileInput.click();
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files && e.target.files.length > 0) {
                this.handleFileSelect(e.target.files[0]);
            }
        });
    }

    handleFileSelect(file) {
        const fileInfo = document.getElementById('fileInfo');
        const fileName = document.getElementById('fileName');
        const fileSize = document.getElementById('fileSize');
        const filePreview = document.getElementById('filePreview');

        if (fileInfo && fileName && fileSize) {
            fileName.textContent = file.name;
            fileSize.textContent = this.formatFileSize(file.size);
            fileInfo.style.display = 'flex';
        }

        // Generate preview for images/videos
        if (filePreview) {
            filePreview.innerHTML = '';
            const url = URL.createObjectURL(file);
            if (file.type.startsWith('image/')) {
                const img = document.createElement('img');
                img.src = url;
                img.alt = file.name;
                img.style.maxWidth = '100%';
                img.style.maxHeight = '240px';
                img.onload = () => URL.revokeObjectURL(url);
                filePreview.appendChild(img);
                filePreview.style.display = 'block';
            } else if (file.type.startsWith('video/')) {
                const video = document.createElement('video');
                video.src = url;
                video.controls = true;
                video.style.maxWidth = '100%';
                video.style.maxHeight = '240px';
                video.onloadeddata = () => URL.revokeObjectURL(url);
                filePreview.appendChild(video);
                filePreview.style.display = 'block';
            } else {
                filePreview.style.display = 'none';
            }
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    setActiveFilter(filter) {
        // Update active tab
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');

        this.currentFilter = filter;
        this.resetAndLoadPosts();
    }

    resetAndLoadPosts() {
        this.currentPage = 1;
        this.posts = [];
        this.hasMorePosts = true;
        // Clear existing rendered posts to prevent duplicates
        const galleryGrid = document.getElementById('galleryGrid');
        if (galleryGrid) {
            galleryGrid.innerHTML = '';
        }
        this.loadPosts();
    }

    async loadPosts() {
        if (this.isLoading || !this.hasMorePosts) return;

        this.isLoading = true;
        this.showLoading(true);

        try {
            const params = new URLSearchParams({
                page: this.currentPage,
                limit: 20,
                sortBy: 'createdAt',
                sortOrder: 'desc'
            });

            if (this.currentFilter !== 'all') {
                params.append('mediaType', this.currentFilter);
            }

            if (this.currentSearch) {
                params.append('search', this.currentSearch);
            }

            const response = await fetch(`${this.apiBaseUrl}/posts?${params}`);
            
            if (response.ok) {
                const data = await response.json();
                
                if (data.posts.length === 0 && this.currentPage === 1) {
                    this.showEmptyState(true);
                } else {
                    this.showEmptyState(false);
                    this.posts = [...this.posts, ...data.posts];
                    this.renderPosts(data.posts);
                    this.hasMorePosts = data.pagination.page < data.pagination.pages;
                }
            } else {
                throw new Error('Failed to load posts');
            }
        } catch (error) {
            console.error('Load posts error:', error);
            this.showToast('Failed to load posts', 'error');
        } finally {
            this.isLoading = false;
            this.showLoading(false);
        }
    }

    async loadMorePosts() {
        this.currentPage++;
        await this.loadPosts();
    }

    renderPosts(posts) {
        const galleryGrid = document.getElementById('galleryGrid');
        if (!galleryGrid) return;

        posts.forEach(post => {
            const postElement = this.createPostElement(post);
            galleryGrid.appendChild(postElement);
        });

        this.updateLoadMoreButton();
    }

    createPostElement(post) {
        const postDiv = document.createElement('div');
        postDiv.className = 'gallery-item';
        postDiv.dataset.postId = post._id;
        postDiv.dataset.mediaType = post.mediaType;

        const mediaHtml = this.createMediaHtml(post);
        const contentHtml = this.createContentHtml(post);
        const isOwner = window.authManager?.currentUser && 
                       post.authorId?.firebaseUid === window.authManager.currentUser.uid;

        postDiv.innerHTML = `
            <div class="gallery-item-media">
                ${mediaHtml}
                <div class="gallery-item-overlay">
                    <div class="gallery-item-type">
                        <i class="fas fa-${this.getMediaIcon(post.mediaType)}"></i>
                        ${post.mediaType}
                    </div>
                </div>
            </div>
            <div class="gallery-item-content">
                <div class="gallery-item-header">
                    <h3>${this.escapeHtml(post.title)}</h3>
                    ${isOwner ? `
                        <div class="gallery-item-actions">
                            <button class="gallery-item-action" data-action="edit" data-post-id="${post._id}">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="gallery-item-action delete" data-action="delete" data-post-id="${post._id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    ` : ''}
                </div>
                <p>${this.escapeHtml(post.description)}</p>
                ${post.tags && post.tags.length > 0 ? `
                    <div class="gallery-item-tags">
                        ${post.tags.slice(0, 3).map(tag => `
                            <span class="gallery-item-tag">#${this.escapeHtml(tag)}</span>
                        `).join('')}
                    </div>
                ` : ''}
                <div class="gallery-item-meta">
                    <div class="gallery-item-author">
                        <img src="${post.authorId?.photoURL || '/default-avatar.png'}" alt="${post.authorId?.displayName || 'User'}" onerror="this.src='/default-avatar.png'">
                        <span>${this.escapeHtml(post.authorId?.displayName || 'Unknown User')}</span>
                    </div>
                    <div class="gallery-item-stats">
                        <div class="gallery-item-stat">
                            <i class="fas fa-heart"></i>
                            <span>${post.likes || 0}</span>
                        </div>
                        <div class="gallery-item-stat">
                            <i class="fas fa-comment"></i>
                            <span>${post.comments || 0}</span>
                        </div>
                        <div class="gallery-item-stat">
                            <i class="fas fa-eye"></i>
                            <span>${post.views || 0}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Add click handler (but not for action buttons)
        postDiv.addEventListener('click', (e) => {
            if (!e.target.closest('.gallery-item-actions')) {
                this.openPostModal(post);
            }
        });

        return postDiv;
    }

    createMediaHtml(post) {
        const mediaUrl = `${this.apiOrigin}${post.mediaUrl}`;
        
        switch (post.mediaType) {
            case 'image':
                return `<img src="${mediaUrl}" alt="${this.escapeHtml(post.title)}" loading="lazy">`;
            case 'video':
                return `<video src="${mediaUrl}" poster="${post.thumbnailUrl ? this.apiOrigin + post.thumbnailUrl : ''}" preload="metadata"></video>`;
            case 'audio':
                return `
                    <div class="audio-placeholder">
                        <i class="fas fa-music"></i>
                    </div>
                `;
            default:
                return `<div class="audio-placeholder"><i class="fas fa-file"></i></div>`;
        }
    }

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    createContentHtml(post) {
        const author = post.authorId;
        const tagsHtml = post.tags.map(tag => `<span class="tag">${tag}</span>`).join('');

        return `
            <h3 class="gallery-item-title">${post.title}</h3>
            <p class="gallery-item-description">${post.description}</p>
            <div class="gallery-item-meta">
                <div class="gallery-item-author">
                    <img src="${author.photoURL || '/default-avatar.png'}" alt="${author.displayName}">
                    <span>${author.displayName}</span>
                </div>
                <div class="gallery-item-stats">
                    <span><i class="fas fa-heart"></i> ${post.likes}</span>
                    <span><i class="fas fa-comment"></i> ${post.comments}</span>
                    <span><i class="fas fa-eye"></i> ${post.views}</span>
                    ${this.renderDeleteButton(post)}
                </div>
            </div>
            <div class="gallery-item-tags">
                ${tagsHtml}
            </div>
        `;
    }

    renderDeleteButton(post) {
        try {
            const currentUser = window.auth?.currentUser;
            // Show delete button only if current user is the author (by firebaseUid)
            if (currentUser && post.authorId?.firebaseUid === currentUser.uid) {
                return `<button class="btn btn-xs btn-danger" data-action="delete" data-post-id="${post._id}" title="Delete"><i class="fas fa-trash"></i></button>`;
            }
        } catch (_) {}
        return '';
    }

    getMediaIcon(mediaType) {
        const icons = {
            image: 'image',
            video: 'video',
            audio: 'music'
        };
        return icons[mediaType] || 'file';
    }

    async openPostModal(post) {
        const modal = document.getElementById('postModal');
        const postDetail = document.getElementById('postDetail');
        const postModalTitle = document.getElementById('postModalTitle');

        if (!modal || !postDetail || !postModalTitle) return;

        postModalTitle.textContent = post.title;
        
        // Load full post details
        try {
            const response = await fetch(`${this.apiBaseUrl}/posts/${post._id}`);
            if (response.ok) {
                const data = await response.json();
                const fullPost = data.post;
                postDetail.innerHTML = this.createPostDetailHtml(fullPost);
                this.bindComments(fullPost._id);
                this.loadComments(fullPost._id);
            }
        } catch (error) {
            console.error('Error loading post details:', error);
            postDetail.innerHTML = this.createPostDetailHtml(post);
        }

        modal.classList.add('show');
    }

    bindComments(postId) {
        const container = document.getElementById(`comments-${postId}`);
        if (!container) return;
        container.addEventListener('click', async (e) => {
            const button = e.target.closest('[data-action="submit-comment"]');
            if (!button) return;
            const input = container.querySelector('input[data-post-id="' + postId + '"]');
            const content = input?.value?.trim();
            if (!content) return;
            try {
                const token = await window.authManager.getAuthToken();
                const resp = await fetch(`${this.apiBaseUrl}/comments`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ postId, content })
                });
                if (resp.ok) {
                    input.value = '';
                    await this.loadComments(postId);
                }
            } catch (err) {
                console.error('Add comment error:', err);
            }
        });
    }

    async loadComments(postId) {
        try {
            const list = document.querySelector(`.comment-list[data-post-id="${postId}"]`);
            if (!list) return;
            const resp = await fetch(`${this.apiBaseUrl}/comments/post/${postId}?limit=50`);
            if (resp.ok) {
                const data = await resp.json();
                list.innerHTML = data.comments.map(c => `
                    <div class="comment">
                        <img src="${c.authorId.photoURL || '/default-avatar.png'}" class="comment-avatar" />
                        <div>
                            <div class="comment-author">${c.authorId.displayName}</div>
                            <div class="comment-text">${c.content}</div>
                        </div>
                    </div>
                `).join('');
            }
        } catch (e) {
            console.error('Load comments error:', e);
        }
    }

    createPostDetailHtml(post) {
        const author = post.authorId;
        const mediaUrl = `${this.apiOrigin}${post.mediaUrl}`;
        const tagsHtml = post.tags.map(tag => `<span class="tag">${tag}</span>`).join('');

        let mediaHtml = '';
        if (post.mediaType === 'image') {
            mediaHtml = `<img src="${mediaUrl}" alt="${post.title}">`;
        } else if (post.mediaType === 'video') {
            mediaHtml = `<video src="${mediaUrl}" controls></video>`;
        } else if (post.mediaType === 'audio') {
            mediaHtml = `<audio src="${mediaUrl}" controls style="width: 100%;"></audio>`;
        }

        return `
            <div class="post-media">
                ${mediaHtml}
            </div>
            <div class="post-info">
                <h2>${post.title}</h2>
                <p>${post.description}</p>
            <div class="post-actions">
                <button class="like-btn" data-post-id="${post._id}">
                    <i class="fas fa-heart"></i>
                    <span>${post.likes}</span>
                </button>
                <button class="comment-btn" data-post-id="${post._id}">
                    <i class="fas fa-comment"></i>
                    <span>${post.comments}</span>
                </button>
                ${this.renderDeleteButton(post)}
            </div>
                <div class="post-tags">
                    ${tagsHtml}
                </div>
                <div class="post-author no-avatar">
                    <div>
                        <div class="comment-author">${author.displayName}</div>
                        <div class="comment-text">${author.college} • ${author.major}</div>
                    </div>
                </div>
            </div>
            <div class="comments" id="comments-${post._id}">
                <div class="comment-input">
                    <input type="text" placeholder="Write a comment..." data-post-id="${post._id}" />
                    <button class="btn btn-primary" data-action="submit-comment" data-post-id="${post._id}">Post</button>
                </div>
                <div class="comment-list" data-post-id="${post._id}"></div>
            </div>
        `;
    }

    async openUploadModal(allowWithoutAuth = false) {
        if (!window.authManager.currentUser && !allowWithoutAuth) {
            this.showToast('Please sign in to upload posts', 'error');
            return;
        }
        const modal = document.getElementById('uploadModal');
        if (modal) modal.classList.add('show');
    }

    closeUploadModal() {
        const modal = document.getElementById('uploadModal');
        const form = document.getElementById('uploadForm');
        
        if (modal) {
            modal.classList.remove('show');
        }
        
        if (form) {
            form.reset();
            const fileInfoEl = document.getElementById('fileInfo');
            if (fileInfoEl) fileInfoEl.style.display = 'none';
        }
    }

    async handleUpload(e) {
        e.preventDefault();

        if (!window.authManager.currentUser) {
            this.showToast('Please sign in to upload posts', 'error');
            return;
        }

        const formData = new FormData();
        const fileInput = document.getElementById('fileInput');
        const title = document.getElementById('postTitle').value;
        const description = document.getElementById('postDescription').value;
        const tags = document.getElementById('postTags').value;
        const isPublic = document.getElementById('postPublic').checked;

        if (!fileInput.files[0]) {
            this.showToast('Please select a file to upload', 'error');
            return;
        }

        formData.append('media', fileInput.files[0]);
        formData.append('title', title);
        formData.append('description', description);
        formData.append('tags', tags);
        formData.append('isPublic', isPublic);

        try {
            const token = await window.authManager.getAuthToken();
            const headers = {};
            if (token) headers['Authorization'] = `Bearer ${token}`;
            const response = await fetch(`${this.apiBaseUrl}/posts`, {
                method: 'POST',
                headers,
                body: formData
            });

            if (response.ok) {
                const data = await response.json();
                // Optimistically prepend the new post to the grid without full page reset
                if (data?.post) {
                    const galleryGrid = document.getElementById('galleryGrid');
                    if (galleryGrid) {
                        const postElement = this.createPostElement(data.post);
                        galleryGrid.insertBefore(postElement, galleryGrid.firstChild);
                    }
                }
                this.showToast('Post uploaded successfully!', 'success');
                this.resetUploadForm();
                this.closeUploadModal();
                // Reset pagination and load more from server lazily
                this.currentPage = 1;
                this.hasMorePosts = true;
            } else {
                let msg = `Upload failed (${response.status})`;
                try {
                    const error = await response.json();
                    if (error?.error) msg = error.error;
                    if (error?.details) msg += `: ${error.details}`;
                } catch (_) {}
                throw new Error(msg);
            }
        } catch (error) {
            console.error('Upload error:', error);
            this.showToast(error.message || 'Failed to upload post', 'error');
        }
    }

    showLoading(show) {
        const loading = document.getElementById('loadingIndicator');
        if (loading) {
            loading.style.display = show ? 'flex' : 'none';
        }
    }

    showEmptyState(show) {
        const emptyState = document.getElementById('emptyState');
        const gallerySection = document.getElementById('gallerySection');
        
        if (emptyState) {
            emptyState.style.display = show ? 'block' : 'none';
        }
        
        if (gallerySection) {
            gallerySection.style.display = show ? 'none' : 'block';
        }
    }

    updateLoadMoreButton() {
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        if (loadMoreBtn) {
            loadMoreBtn.style.display = this.hasMorePosts ? 'block' : 'none';
        }
    }

    clearFilters() {
        this.currentSearch = '';
        this.currentFilter = 'all';
        
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.value = '';
        }
        
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector('[data-filter="all"]').classList.add('active');
        
        this.resetAndLoadPosts();
    }

    showToast(message, type = 'info') {
        if (window.authManager) {
            window.authManager.showToast(message, type);
        }
    }
}

// Initialize gallery manager
window.galleryManager = new GalleryManager();
