const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  authorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000
  },
  mediaType: {
    type: String,
    required: true,
    enum: ['image', 'video', 'audio']
  },
  mediaUrl: {
    type: String,
    required: true
  },
  thumbnailUrl: {
    type: String,
    default: null
  },
  fileSize: {
    type: Number,
    required: true
  },
  duration: {
    type: Number,
    default: null // in seconds for video/audio
  },
  dimensions: {
    width: {
      type: Number,
      default: null
    },
    height: {
      type: Number,
      default: null
    }
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  likes: {
    type: Number,
    default: 0
  },
  comments: {
    type: Number,
    default: 0
  },
  views: {
    type: Number,
    default: 0
  },
  isPublic: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
postSchema.index({ authorId: 1, createdAt: -1 });
postSchema.index({ tags: 1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ likes: -1 });
postSchema.index({ views: -1 });
postSchema.index({ mediaType: 1 });
postSchema.index({ isPublic: 1 });

// Virtual for comment count
postSchema.virtual('commentCount', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'postId',
  count: true
});

// Virtual for like count
postSchema.virtual('likeCount', {
  ref: 'Like',
  localField: '_id',
  foreignField: 'postId',
  count: true
});

// Ensure virtual fields are serialized
postSchema.set('toJSON', { virtuals: true });

// Pre-save middleware to update counters
postSchema.pre('save', async function(next) {
  if (this.isModified('likes') || this.isModified('comments')) {
    // Update counters from related collections
    const Like = mongoose.model('Like');
    const Comment = mongoose.model('Comment');
    
    this.likes = await Like.countDocuments({ postId: this._id });
    this.comments = await Comment.countDocuments({ postId: this._id });
  }
  next();
});

module.exports = mongoose.model('Post', postSchema);
