const express = require('express');
const Portfolio = require('../models/Portfolio');
const Post = require('../models/Post');
const User = require('../models/User');
const { authenticateToken, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get user's portfolios
router.get('/user/:userId', optionalAuth, async (req, res) => {
  try {
    const portfolios = await Portfolio.find({ 
      userId: req.params.userId,
      isPublic: true 
    })
    .populate('postIds', 'title mediaType mediaUrl thumbnailUrl createdAt')
    .sort({ createdAt: -1 });
    
    res.json({ success: true, portfolios });
  } catch (error) {
    console.error('Get portfolios error:', error);
    res.status(500).json({ error: 'Failed to fetch portfolios' });
  }
});

// Get single portfolio
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id)
      .populate('userId', 'displayName photoURL college major')
      .populate('postIds');
    
    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }
    
    if (!portfolio.isPublic) {
      // Check if user owns the portfolio
      const user = await User.findOne({ firebaseUid: req.user?.uid });
      if (!user || portfolio.userId._id.toString() !== user._id.toString()) {
        return res.status(403).json({ error: 'Portfolio is private' });
      }
    }
    
    res.json({ success: true, portfolio });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
});

// Create portfolio
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { title, description, postIds, isPublic } = req.body;
    
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Verify all posts belong to the user
    if (postIds && postIds.length > 0) {
      const posts = await Post.find({ 
        _id: { $in: postIds }, 
        authorId: user._id 
      });
      
      if (posts.length !== postIds.length) {
        return res.status(400).json({ error: 'Some posts do not belong to you' });
      }
    }
    
    const portfolio = new Portfolio({
      userId: user._id,
      title,
      description: description || '',
      postIds: postIds || [],
      isPublic: isPublic !== false
    });
    
    await portfolio.save();
    await portfolio.populate('postIds', 'title mediaType mediaUrl thumbnailUrl createdAt');
    
    res.status(201).json({ success: true, portfolio });
  } catch (error) {
    console.error('Create portfolio error:', error);
    res.status(500).json({ error: 'Failed to create portfolio' });
  }
});

// Update portfolio
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { title, description, postIds, isPublic } = req.body;
    
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }
    
    // Check if user owns the portfolio
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (portfolio.userId.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to update this portfolio' });
    }
    
    // Verify all posts belong to the user
    if (postIds && postIds.length > 0) {
      const posts = await Post.find({ 
        _id: { $in: postIds }, 
        authorId: user._id 
      });
      
      if (posts.length !== postIds.length) {
        return res.status(400).json({ error: 'Some posts do not belong to you' });
      }
    }
    
    // Update fields
    if (title !== undefined) portfolio.title = title;
    if (description !== undefined) portfolio.description = description;
    if (postIds !== undefined) portfolio.postIds = postIds;
    if (isPublic !== undefined) portfolio.isPublic = isPublic;
    
    await portfolio.save();
    await portfolio.populate('postIds', 'title mediaType mediaUrl thumbnailUrl createdAt');
    
    res.json({ success: true, portfolio });
  } catch (error) {
    console.error('Update portfolio error:', error);
    res.status(500).json({ error: 'Failed to update portfolio' });
  }
});

// Delete portfolio
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }
    
    // Check if user owns the portfolio
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (portfolio.userId.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to delete this portfolio' });
    }
    
    await Portfolio.findByIdAndDelete(req.params.id);
    
    res.json({ success: true, message: 'Portfolio deleted successfully' });
  } catch (error) {
    console.error('Delete portfolio error:', error);
    res.status(500).json({ error: 'Failed to delete portfolio' });
  }
});

// Add post to portfolio
router.post('/:id/posts', authenticateToken, async (req, res) => {
  try {
    const { postId } = req.body;
    
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }
    
    // Check if user owns the portfolio
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (portfolio.userId.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to modify this portfolio' });
    }
    
    // Check if post belongs to user
    const post = await Post.findOne({ _id: postId, authorId: user._id });
    if (!post) {
      return res.status(400).json({ error: 'Post not found or does not belong to you' });
    }
    
    // Add post if not already in portfolio
    if (!portfolio.postIds.includes(postId)) {
      portfolio.postIds.push(postId);
      await portfolio.save();
    }
    
    await portfolio.populate('postIds', 'title mediaType mediaUrl thumbnailUrl createdAt');
    
    res.json({ success: true, portfolio });
  } catch (error) {
    console.error('Add post to portfolio error:', error);
    res.status(500).json({ error: 'Failed to add post to portfolio' });
  }
});

// Remove post from portfolio
router.delete('/:id/posts/:postId', authenticateToken, async (req, res) => {
  try {
    const portfolio = await Portfolio.findById(req.params.id);
    if (!portfolio) {
      return res.status(404).json({ error: 'Portfolio not found' });
    }
    
    // Check if user owns the portfolio
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (portfolio.userId.toString() !== user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized to modify this portfolio' });
    }
    
    // Remove post from portfolio
    portfolio.postIds = portfolio.postIds.filter(
      id => id.toString() !== req.params.postId
    );
    
    await portfolio.save();
    await portfolio.populate('postIds', 'title mediaType mediaUrl thumbnailUrl createdAt');
    
    res.json({ success: true, portfolio });
  } catch (error) {
    console.error('Remove post from portfolio error:', error);
    res.status(500).json({ error: 'Failed to remove post from portfolio' });
  }
});

module.exports = router;
