const mongoose = require('mongoose');
const { LANGUAGES, EXPLANATION_LEVELS, LEGAL_DISCLAIMER } = require('../utils/constants');

const simplifiedClauseSchema = new mongoose.Schema(
  {
    clauseId: { type: String, required: true },
    heading: { type: String, default: '' },
    originalClause: { type: String, required: true },
    simplifiedExplanation: { type: String, required: true },
    keyTakeaway: { type: String, default: '' },
    importantTerms: [{ type: String }],
    possibleObligations: [{ type: String }],
    financialImplications: { type: String, default: '' },
    relevantConditions: [{ type: String }],
    recommendations: [{ type: String }],
    sourcePage: { type: Number, default: 1 },
    sourceSection: { type: String, default: '' },
    uncertaintyNote: { type: String, default: '' }
  },
  { _id: false }
);

const obligationSchema = new mongoose.Schema(
  {
    party: { type: String, default: 'Party' },
    obligation: { type: String, required: true },
    condition: { type: String, default: '' },
    sourcePage: { type: Number, default: 1 },
    sourceSection: { type: String, default: '' }
  },
  { _id: false }
);

const riskFindingSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    originalText: { type: String, required: true },
    simplifiedExplanation: { type: String, required: true },
    sourcePage: { type: Number, default: 1 },
    sourceSection: { type: String, default: '' },
    reasonForFlagging: { type: String, required: true },
    potentialImplications: { type: String, default: '' },
    suggestedReviewQuestion: { type: String, default: '' },
    severityLabel: {
      type: String,
      enum: ['Informational', 'Review recommended', 'Important', 'Potentially concerning'],
      default: 'Informational'
    },
    confidenceLevel: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium'
    }
  },
  { _id: false }
);

const legalReferenceSchema = new mongoose.Schema(
  {
    sourceName: { type: String, required: true },
    sourceUrl: { type: String, required: true },
    relevantSection: { type: String, default: '' },
    publicationDate: { type: String, default: '' },
    retrievalDate: { type: String, default: '' },
    note: { type: String, default: '' }
  },
  { _id: false }
);

const analysisSchema = new mongoose.Schema(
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
    language: {
      type: String,
      enum: LANGUAGES,
      default: 'English'
    },
    explanationLevel: {
      type: String,
      enum: EXPLANATION_LEVELS,
      default: 'Beginner'
    },
    summary: {
      overview: { type: String, default: '' },
      documentTypeDetected: { type: String, default: '' },
      keyParties: [{ type: String }],
      effectiveDates: [{ type: String }],
      keyTakeaways: [{ type: String }],
      uncertaintyNotes: [{ type: String }]
    },
    simplifiedClauses: [simplifiedClauseSchema],
    detectedObligations: [obligationSchema],
    riskFindings: [riskFindingSchema],
    legalReferences: [legalReferenceSchema],
    disclaimer: {
      type: String,
      default: LEGAL_DISCLAIMER
    }
  },
  {
    timestamps: true
  }
);

analysisSchema.index({ userId: 1, documentId: 1, language: 1, explanationLevel: 1 });
analysisSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Analysis', analysisSchema);
