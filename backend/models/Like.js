const mongoose = require('mongoose');

const likeSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  postId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
    index: true
  }
}, {
  timestamps: true
});

// Compound unique index to prevent duplicate likes
likeSchema.index({ userId: 1, postId: 1 }, { unique: true });

// Index for post likes
likeSchema.index({ postId: 1 });

module.exports = mongoose.model('Like', likeSchema);
