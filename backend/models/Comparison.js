const mongoose = require('mongoose');
const { LANGUAGES, LEGAL_DISCLAIMER } = require('../utils/constants');

const comparisonSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true
    },
    documentAId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true
    },
    documentBId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Document',
      required: true
    },
    language: {
      type: String,
      enum: LANGUAGES,
      default: 'English'
    },
    differences: {
      addedClauses: [{ type: mongoose.Schema.Types.Mixed }],
      removedClauses: [{ type: mongoose.Schema.Types.Mixed }],
      modifiedClauses: [{ type: mongoose.Schema.Types.Mixed }],
      financialChanges: [{ type: mongoose.Schema.Types.Mixed }],
      dateChanges: [{ type: mongoose.Schema.Types.Mixed }],
      noticePeriodChanges: [{ type: mongoose.Schema.Types.Mixed }],
      terminationChanges: [{ type: mongoose.Schema.Types.Mixed }],
      obligationChanges: [{ type: mongoose.Schema.Types.Mixed }],
      stats: {
        addedCount: { type: Number, default: 0 },
        removedCount: { type: Number, default: 0 },
        modifiedCount: { type: Number, default: 0 },
        similarityScore: { type: Number, default: 0 }
      }
    },
    explanation: {
      summary: { type: String, default: '' },
      importantChanges: [{ type: String }],
      recommendations: [{ type: String }],
      aiProviderUsed: { type: String, default: '' },
      aiNote: { type: String, default: '' },
      disclaimer: { type: String, default: LEGAL_DISCLAIMER }
    }
  },
  {
    timestamps: true
  }
);

comparisonSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Comparison', comparisonSchema);
