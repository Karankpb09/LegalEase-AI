const mongoose = require('mongoose');
const { DOCUMENT_CATEGORIES, PROCESSING_STATUSES } = require('../utils/constants');

const pageSchema = new mongoose.Schema(
  {
    pageNumber: { type: Number, required: true },
    text: { type: String, default: '' },
    headings: [{ type: String }],
    ocrUsed: { type: Boolean, default: false }
  },
  { _id: false }
);

const clauseSchema = new mongoose.Schema(
  {
    clauseId: { type: String, required: true },
    heading: { type: String, default: 'General Provision' },
    text: { type: String, required: true },
    pageNumber: { type: Number, default: 1 }
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    title: {
      type: String,
      required: [true, 'Document title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters']
    },
    originalFilename: {
      type: String,
      required: true
    },
    storedFilename: {
      type: String,
      required: true
    },
    filePath: {
      type: String,
      required: true,
      select: false
    },
    fileType: {
      type: String,
      enum: ['pdf', 'docx', 'txt'],
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    fileSize: {
      type: Number,
      required: true
    },
    category: {
      type: String,
      enum: DOCUMENT_CATEGORIES,
      default: 'Other'
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: ''
    },
    pageCount: {
      type: Number,
      default: 0
    },
    pages: [pageSchema],
    clauses: [clauseSchema],
    extractedTextMetadata: {
      charCount: { type: Number, default: 0 },
      wordCount: { type: Number, default: 0 },
      chunkCount: { type: Number, default: 0 },
      ocrPages: { type: Number, default: 0 },
      extractionMethod: { type: String, default: '' },
      languageHint: { type: String, default: 'en' }
    },
    processingStatus: {
      type: String,
      enum: PROCESSING_STATUSES,
      default: 'uploaded'
    },
    processingError: {
      type: String,
      default: ''
    },
    vectorIndexed: {
      type: Boolean,
      default: false
    },
    processedAt: {
      type: Date,
      default: null
    }
  },
  {
    timestamps: true
  }
);

documentSchema.index({ userId: 1, createdAt: -1 });
documentSchema.index({ userId: 1, category: 1 });
documentSchema.index({ userId: 1, processingStatus: 1 });

module.exports = mongoose.model('Document', documentSchema);
