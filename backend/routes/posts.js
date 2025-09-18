const express = require('express');
const Post = require('../models/Post');
const User = require('../models/User');
const Like = require('../models/Like');
const Comment = require('../models/Comment');
const { authenticateToken, optionalAuth } = require('../middleware/auth');
const { upload, generateThumbnail, getFileDimensions } = require('../middleware/upload');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Get all posts with pagination and filtering
router.get('/', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy || 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;
    const mediaType = req.query.mediaType;
    const tags = req.query.tags ? req.query.tags.split(',') : [];
    const search = req.query.search;
    
    // Build query
    let query = { isPublic: true };
    
    if (mediaType) {
      query.mediaType = mediaType;
    }
    
    if (tags.length > 0) {
      query.tags = { $in: tags };
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Build sort object
    const sort = {};
    sort[sortBy] = sortOrder;
    
    const posts = await Post.find(query)
      .populate('authorId', 'displayName photoURL college major firebaseUid')
      .sort(sort)
      .skip(skip)
      .limit(limit);
    
    const total = await Post.countDocuments(query);
    
    res.json({
      success: true,
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({ error: 'Failed to fetch posts' });
  }
});

// Get single post
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('authorId', 'displayName photoURL college major bio firebaseUid');
    
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Increment view count
    post.views += 1;
    await post.save();
    
    res.json({ success: true, post });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({ error: 'Failed to fetch post' });
  }
});

// Create new post
router.post('/', authenticateToken, upload.single('media'), generateThumbnail, getFileDimensions, async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Media file is required' });
    }
    
    const { title, description, tags, isPublic } = req.body;
    
    // Get or create user for authenticated Firebase account
    let user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      const fallbackEmail = req.user.email || `${req.user.uid}@local.dev`;
      user = new User({
        firebaseUid: req.user.uid,
        email: fallbackEmail,
        displayName: req.user.name || 'New User',
        photoURL: req.user.picture || null,
        college: 'Unknown College',
        major: 'Unknown Major',
        graduationYear: new Date().getFullYear() + 2
      });
      await user.save();
    }
    
    // Determine media type
    let mediaType = 'image';
    if (req.file.mimetype.startsWith('video/')) {
      mediaType = 'video';
    } else if (req.file.mimetype.startsWith('audio/')) {
      mediaType = 'audio';
    }
    
    // Parse tags
    const tagArray = tags ? tags.split(',').map(tag => tag.trim().toLowerCase()) : [];
    
    const post = new Post({
      authorId: user._id,
      title,
      description,
      mediaType,
      mediaUrl: `/uploads/${mediaType}s/${req.file.filename}`,
      thumbnailUrl: req.thumbnailUrl || null,
      fileSize: req.file.size,
      dimensions: req.fileDimensions || null,
      tags: tagArray,
      isPublic: isPublic !== 'false'
    });
    
    await post.save();
    await post.populate('authorId', 'displayName photoURL college major firebaseUid');
    
    res.status(201).json({ success: true, post });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post', details: error.message });
  }
});

// Update post
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { title, description, tags, isPublic } = req.body;
    
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Check if user owns the post
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (post.authorId.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to update this post' });
    }
    
    // Update fields
    if (title !== undefined) post.title = title;
    if (description !== undefined) post.description = description;
    if (tags !== undefined) {
      post.tags = tags.split(',').map(tag => tag.trim().toLowerCase());
    }
    if (isPublic !== undefined) post.isPublic = isPublic === 'true';
    
    await post.save();
    await post.populate('authorId', 'displayName photoURL college major');
    
    res.json({ success: true, post });
  } catch (error) {
    console.error('Update post error:', error);
    res.status(500).json({ error: 'Failed to update post' });
  }
});

// Delete post
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
    // Check if user owns the post
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (post.authorId.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this post' });
    }
    
    // Delete associated files from filesystem (media and thumbnail if present)
    const deleteFileIfExists = async (relativeUrl) => {
      if (!relativeUrl) return;
      try {
        const rel = relativeUrl.replace(/^\//, '');
        const absolutePath = path.join(__dirname, '..', '..', rel);
        await fs.promises.unlink(absolutePath);
      } catch (err) {
        if (err && err.code !== 'ENOENT') {
          console.warn('Failed to delete file:', relativeUrl, err.message);
        }
      }
    };

    await Promise.all([
      deleteFileIfExists(post.mediaUrl),
      deleteFileIfExists(post.thumbnailUrl)
    ]);

    // Delete associated comments and likes
    await Promise.all([
      Comment.deleteMany({ postId: post._id }),
      Like.deleteMany({ postId: post._id })
    ]);

    await Post.findByIdAndDelete(req.params.id);
    
    res.json({ success: true, message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ error: 'Failed to delete post' });
  }
});

// Get user's posts
router.get('/user/:userId', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const posts = await Post.find({ authorId: req.params.userId, isPublic: true })
      .populate('authorId', 'displayName photoURL college major firebaseUid')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Post.countDocuments({ authorId: req.params.userId, isPublic: true });
    
    res.json({
      success: true,
      posts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user posts error:', error);
    res.status(500).json({ error: 'Failed to fetch user posts' });
  }
});

module.exports = router;
