const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firebaseUid: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  displayName: {
    type: String,
    required: true,
    trim: true
  },
  photoURL: {
    type: String,
    default: null
  },
  bio: {
    type: String,
    maxlength: 500,
    default: ''
  },
  college: {
    type: String,
    required: true,
    trim: true
  },
  major: {
    type: String,
    required: true,
    trim: true
  },
  graduationYear: {
    type: Number,
    required: true,
    min: 2020,
    max: 2030
  },
  portfolio: {
    title: {
      type: String,
      default: 'My Portfolio'
    },
    description: {
      type: String,
      default: 'A showcase of my creative work'
    },
    isPublic: {
      type: Boolean,
      default: true
    }
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
userSchema.index({ firebaseUid: 1 });
userSchema.index({ email: 1 });
userSchema.index({ college: 1 });
userSchema.index({ major: 1 });

// Virtual for post count
userSchema.virtual('postCount', {
  ref: 'Post',
  localField: '_id',
  foreignField: 'authorId',
  count: true
});

// Virtual for follower count (for future implementation)
userSchema.virtual('followerCount', {
  ref: 'Follow',
  localField: '_id',
  foreignField: 'followingId',
  count: true
});

// Ensure virtual fields are serialized
userSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('User', userSchema);
