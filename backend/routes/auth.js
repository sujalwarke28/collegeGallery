const express = require('express');
const User = require('../models/User');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Register or update user after Firebase authentication
router.post('/login', authenticateToken, async (req, res) => {
  try {
    const { uid, email, name, picture } = req.user;
    
    // Check if user exists
    let user = await User.findOne({ firebaseUid: uid });
    
    if (user) {
      // Update existing user
      user.email = email;
      user.displayName = name;
      user.photoURL = picture;
      user.updatedAt = new Date();
      await user.save();
    } else {
      // Create new user
      user = new User({
        firebaseUid: uid,
        email: email,
        displayName: name,
        photoURL: picture,
        college: 'Unknown College', // Default values, can be updated later
        major: 'Unknown Major',
        graduationYear: new Date().getFullYear() + 2
      });
      await user.save();
    }
    
    res.json({
      success: true,
      user: {
        id: user._id,
        firebaseUid: user.firebaseUid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        bio: user.bio,
        college: user.college,
        major: user.major,
        graduationYear: user.graduationYear,
        portfolio: user.portfolio
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to authenticate user' });
  }
});

// Get current user profile
router.get('/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findOne({ firebaseUid: req.user.uid });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
      success: true,
      user: {
        id: user._id,
        firebaseUid: user.firebaseUid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        bio: user.bio,
        college: user.college,
        major: user.major,
        graduationYear: user.graduationYear,
        portfolio: user.portfolio,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user profile' });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { bio, college, major, graduationYear, portfolio } = req.body;
    
    const user = await User.findOne({ firebaseUid: req.user.uid });
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Update fields if provided
    if (bio !== undefined) user.bio = bio;
    if (college !== undefined) user.college = college;
    if (major !== undefined) user.major = major;
    if (graduationYear !== undefined) user.graduationYear = graduationYear;
    if (portfolio !== undefined) user.portfolio = { ...user.portfolio, ...portfolio };
    
    await user.save();
    
    res.json({
      success: true,
      user: {
        id: user._id,
        firebaseUid: user.firebaseUid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        bio: user.bio,
        college: user.college,
        major: user.major,
        graduationYear: user.graduationYear,
        portfolio: user.portfolio
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

module.exports = router;
