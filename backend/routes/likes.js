const express = require('express');
const Like = require('../models/Like');
const Post = require('../models/Post');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Toggle like on a post
router.post('/post/:postId', authenticateToken, async (req, res) => {
  try {
    const postId = req.params.postId;
    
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
    
    // Check if user already liked the post
    const existingLike = await Like.findOne({ userId: user._id, postId: postId });
    
    if (existingLike) {
      // Unlike the post
      await Like.findByIdAndDelete(existingLike._id);
      post.likes = Math.max(0, post.likes - 1);
      await post.save();
      
      res.json({ 
        success: true, 
        liked: false, 
        likeCount: post.likes,
        message: 'Post unliked' 
      });
    } else {
      // Like the post
      const like = new Like({
        userId: user._id,
        postId: postId
      });
      
      await like.save();
      post.likes += 1;
      await post.save();
      
      res.json({ 
        success: true, 
        liked: true, 
        likeCount: post.likes,
        message: 'Post liked' 
      });
    }
  } catch (error) {
    console.error('Toggle like error:', error);
    res.status(500).json({ error: 'Failed to toggle like' });
  }
});

// Check if user liked a post
router.get('/post/:postId/status', authenticateToken, async (req, res) => {
  try {
    const postId = req.params.postId;
    
    const user = await User.findOne({ firebaseUid: req.user.uid });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const like = await Like.findOne({ userId: user._id, postId: postId });
    
    res.json({ 
      success: true, 
      liked: !!like 
    });
  } catch (error) {
    console.error('Check like status error:', error);
    res.status(500).json({ error: 'Failed to check like status' });
  }
});

// Get likes for a post
router.get('/post/:postId', async (req, res) => {
  try {
    const postId = req.params.postId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const likes = await Like.find({ postId: postId })
      .populate('userId', 'displayName photoURL')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Like.countDocuments({ postId: postId });
    
    res.json({
      success: true,
      likes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get likes error:', error);
    res.status(500).json({ error: 'Failed to fetch likes' });
  }
});

// Get user's liked posts
router.get('/user/:userId', async (req, res) => {
  try {
    const userId = req.params.userId;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    
    const likes = await Like.find({ userId: userId })
      .populate('postId')
      .populate('userId', 'displayName photoURL')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await Like.countDocuments({ userId: userId });
    
    res.json({
      success: true,
      likes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get user likes error:', error);
    res.status(500).json({ error: 'Failed to fetch user likes' });
  }
});

module.exports = router;
