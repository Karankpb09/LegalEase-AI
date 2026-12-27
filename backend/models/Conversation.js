const mongoose = require('mongoose');

const citationSchema = new mongoose.Schema(
  {
    pageNumber: { type: Number, default: 1 },
    section: { type: String, default: '' },
    excerpt: { type: String, default: '' },
    score: { type: Number, default: null }
  },
  { _id: false }
);

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true
    },
    content: {
      type: String,
      required: true
    },
    citations: [citationSchema],
    distinctionNote: {
      type: String,
      default: ''
    },
    notFoundInDocument: {
      type: Boolean,
      default: false
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  },
  { _id: false }
);

const conversationSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    documentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true,
      index: true
    },
    title: {
      type: String,
      trim: true,
      maxlength: 160,
      default: 'New Document Conversation'
    },
    messages: [messageSchema],
    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

conversationSchema.index({ userId: 1, documentId: 1, updatedAt: -1 });

module.exports = mongoose.model('Conversation', conversationSchema);
