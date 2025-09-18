const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100
  },
  description: {
    type: String,
    trim: true,
    maxlength: 500,
    default: ''
  },
  postIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post'
  }],
  isPublic: {
    type: Boolean,
    default: true
  },
  coverImage: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Indexes
portfolioSchema.index({ userId: 1 });
portfolioSchema.index({ isPublic: 1 });
portfolioSchema.index({ createdAt: -1 });

// Virtual for post count
portfolioSchema.virtual('postCount', {
  ref: 'Post',
  localField: 'postIds',
  foreignField: '_id',
  count: true
});

// Ensure virtual fields are serialized
portfolioSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Portfolio', portfolioSchema);
