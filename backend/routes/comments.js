const express = require('express');
const Comment = require('../models/Comment');
const Post = require('../models/Post');
const User = require('../models/User');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get comments for a post
router.get('/post/:postId', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;
    
    const comments = await Comment.find({ postId: req.params.postId })
      .populate('authorId', 'displayName photoURL')
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Comment.countDocuments({ postId: req.params.postId });
    
    res.json({
      success: true,
      comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({ error: 'Failed to fetch comments' });
  }
});

// Create new comment
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { postId, content, parentCommentId } = req.body;
    
    if (!postId || !content) {
      return res.status(400).json({ error: 'Post ID and content are required' });
    }
    
    // Check if post exists
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ error: 'Post not found' });
    }
    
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
    
    const comment = new Comment({
      postId,
      authorId: user._id,
      content: content.trim(),
      parentCommentId: parentCommentId || null
    });
    
    await comment.save();
    await comment.populate('authorId', 'displayName photoURL');
    
    // Update post comment count
    post.comments += 1;
    await post.save();
    
    res.status(201).json({ success: true, comment });
  } catch (error) {
    console.error('Create comment error:', error);
    res.status(500).json({ error: 'Failed to create comment' });
  }
});

// Update comment
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { content } = req.body;
    
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    // Check if user owns the comment
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (comment.authorId.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to update this comment' });
    }
    
    comment.content = content.trim();
    comment.isEdited = true;
    await comment.save();
    await comment.populate('authorId', 'displayName photoURL');
    
    res.json({ success: true, comment });
  } catch (error) {
    console.error('Update comment error:', error);
    res.status(500).json({ error: 'Failed to update comment' });
  }
});

// Delete comment
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ error: 'Comment not found' });
    }
    
    // Check if user owns the comment
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (comment.authorId.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this comment' });
    }
    
    // Update post comment count
    const post = await Post.findById(comment.postId);
    if (post) {
      post.comments = Math.max(0, post.comments - 1);
      await post.save();
    }
    
    await Comment.findByIdAndDelete(req.params.id);
    
    res.json({ success: true, message: 'Comment deleted successfully' });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({ error: 'Failed to delete comment' });
  }
});

// Get user's comments
router.get('/user/:userId', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const comments = await Comment.find({ authorId: req.params.userId })
      .populate('postId', 'title mediaType mediaUrl')
      .populate('authorId', 'displayName photoURL')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Comment.countDocuments({ authorId: req.params.userId });
    
    res.json({
      success: true,
      comments,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user comments error:', error);
    res.status(500).json({ error: 'Failed to fetch user comments' });
  }
});

module.exports = router;
