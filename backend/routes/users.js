const express = require('express');
const User = require('../models/User');
const Post = require('../models/Post');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get user profile by ID
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-firebaseUid');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get user's post count
    const postCount = await Post.countDocuments({ authorId: user._id, isPublic: true });
    
    res.json({
      success: true,
      user: {
        ...user.toObject(),
        postCount
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Search users
router.get('/', optionalAuth, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;
    const search = req.query.search;
    const college = req.query.college;
    const major = req.query.major;
    
    // Build query
    let query = { isActive: true };
    
    if (search) {
      query.$or = [
        { displayName: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
        { college: { $regex: search, $options: 'i' } },
        { major: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (college) {
      query.college = { $regex: college, $options: 'i' };
    }
    
    if (major) {
      query.major = { $regex: major, $options: 'i' };
    }
    
    const users = await User.find(query)
      .select('-firebaseUid')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
    
    const total = await User.countDocuments(query);
    
    res.json({
      success: true,
      users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

// Get user's portfolio
router.get('/:id/portfolio', optionalAuth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('displayName photoURL portfolio');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Get user's public posts
    const posts = await Post.find({ 
      authorId: req.params.id, 
      isPublic: true 
    })
    .populate('authorId', 'displayName photoURL college major')
    .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      user: {
        displayName: user.displayName,
        photoURL: user.photoURL,
        portfolio: user.portfolio
      },
      posts
    });
  } catch (error) {
    console.error('Get portfolio error:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
});

// Get user's stats
router.get('/:id/stats', optionalAuth, async (req, res) => {
  try {
    const userId = req.params.id;
    
    const [
      postCount,
      totalLikes,
      totalComments,
      totalViews
    ] = await Promise.all([
      Post.countDocuments({ authorId: userId, isPublic: true }),
      Post.aggregate([
        { $match: { authorId: mongoose.Types.ObjectId(userId), isPublic: true } },
        { $group: { _id: null, total: { $sum: '$likes' } } }
      ]),
      Post.aggregate([
        { $match: { authorId: mongoose.Types.ObjectId(userId), isPublic: true } },
        { $group: { _id: null, total: { $sum: '$comments' } } }
      ]),
      Post.aggregate([
        { $match: { authorId: mongoose.Types.ObjectId(userId), isPublic: true } },
        { $group: { _id: null, total: { $sum: '$views' } } }
      ])
    ]);
    
    res.json({
      success: true,
      stats: {
        postCount,
        totalLikes: totalLikes[0]?.total || 0,
        totalComments: totalComments[0]?.total || 0,
        totalViews: totalViews[0]?.total || 0
      }
    });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Failed to fetch user stats' });
  }
});

module.exports = router;
