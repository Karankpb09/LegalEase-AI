const { z } = require('zod');
const mongoose = require('mongoose');
const Document = require('../models/Document');
const Comparison = require('../models/Comparison');
const aiServiceClient = require('../services/aiServiceClient');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');
const { LANGUAGES, LEGAL_DISCLAIMER } = require('../utils/constants');

const compareSchema = z.object({
  documentAId: z.string().refine((v) => mongoose.Types.ObjectId.isValid(v), 'Invalid documentAId'),
  documentBId: z.string().refine((v) => mongoose.Types.ObjectId.isValid(v), 'Invalid documentBId'),
  language: z.enum(LANGUAGES).optional().default('English')
});

async function compareDocuments(req, res, next) {
  try {
    const { documentAId, documentBId, language } = req.body;
    if (documentAId === documentBId) {
      return next(new AppError('Please select two different documents to compare.', 400, 'SAME_DOCUMENT'));
    }

    const [docA, docB] = await Promise.all([
      Document.findOne({ _id: documentAId, userId: req.user._id }),
      Document.findOne({ _id: documentBId, userId: req.user._id })
    ]);

    if (!docA || !docB) {
      return next(new AppError('One or both documents were not found.', 404, 'DOCUMENT_NOT_FOUND'));
    }

    if (docA.processingStatus !== 'processed' || docB.processingStatus !== 'processed') {
      return next(
        new AppError('Both documents must be processed before comparing.', 400, 'DOCUMENTS_NOT_PROCESSED')
      );
    }

    const aiResult = await aiServiceClient.compareDocuments({
      docA: {
        document_id: String(docA._id),
        title: docA.title,
        pages: docA.pages.map((p) => ({ page_number: p.pageNumber, text: p.text })),
        clauses: docA.clauses.map((c) => ({
          clause_id: c.clauseId,
          heading: c.heading,
          text: c.text,
          page_number: c.pageNumber
        }))
      },
      docB: {
        document_id: String(docB._id),
        title: docB.title,
        pages: docB.pages.map((p) => ({ page_number: p.pageNumber, text: p.text })),
        clauses: docB.clauses.map((c) => ({
          clause_id: c.clauseId,
          heading: c.heading,
          text: c.text,
          page_number: c.pageNumber
        }))
      },
      language
    });

    const comparison = await Comparison.create({
      userId: req.user._id,
      documentAId: docA._id,
      documentBId: docB._id,
      language,
      differences: {
        addedClauses: aiResult.differences?.added_clauses || [],
        removedClauses: aiResult.differences?.removed_clauses || [],
        modifiedClauses: aiResult.differences?.modified_clauses || [],
        financialChanges: aiResult.differences?.financial_changes || [],
        dateChanges: aiResult.differences?.date_changes || [],
        noticePeriodChanges: aiResult.differences?.notice_period_changes || [],
        terminationChanges: aiResult.differences?.termination_changes || [],
        obligationChanges: aiResult.differences?.obligation_changes || [],
        stats: {
          addedCount: aiResult.differences?.stats?.added_count || 0,
          removedCount: aiResult.differences?.stats?.removed_count || 0,
          modifiedCount: aiResult.differences?.stats?.modified_count || 0,
          similarityScore: aiResult.differences?.stats?.similarity_score || 0
        }
      },
      explanation: {
        summary: aiResult.explanation?.summary || '',
        importantChanges: aiResult.explanation?.important_changes || [],
        recommendations: aiResult.explanation?.recommendations || [],
        aiProviderUsed: aiResult.explanation?.ai_provider_used || '',
        aiNote: aiResult.explanation?.ai_note || '',
        disclaimer: LEGAL_DISCLAIMER
      }
    });

    const populated = await Comparison.findById(comparison._id)
      .populate('documentAId', 'title category pageCount')
      .populate('documentBId', 'title category pageCount');

    return sendSuccess(res, {
      statusCode: 201,
      message: 'Document comparison completed.',
      data: { comparison: populated }
    });
  } catch (error) {
    next(error);
  }
}

async function getComparisons(req, res, next) {
  try {
    const comparisons = await Comparison.find({ userId: req.user._id })
      .populate('documentAId', 'title category pageCount')
      .populate('documentBId', 'title category pageCount')
      .sort({ createdAt: -1 })
      .limit(30);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Comparisons fetched successfully.',
      data: { comparisons }
    });
  } catch (error) {
    next(error);
  }
}

async function getComparisonById(req, res, next) {
  try {
    const comparison = await Comparison.findOne({ _id: req.params.id, userId: req.user._id })
      .populate('documentAId', 'title category pageCount')
      .populate('documentBId', 'title category pageCount');

    if (!comparison) {
      return next(new AppError('Comparison record not found.', 404, 'COMPARISON_NOT_FOUND'));
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Comparison retrieved.',
      data: { comparison }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  compareDocuments,
  getComparisons,
  getComparisonById,
  compareSchema
};
