const { z } = require('zod');
const Document = require('../models/Document');
const Analysis = require('../models/Analysis');
const aiServiceClient = require('../services/aiServiceClient');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');
const { LANGUAGES, EXPLANATION_LEVELS, LEGAL_DISCLAIMER } = require('../utils/constants');

const simplifySchema = z.object({
  language: z.enum(LANGUAGES).optional().default('English'),
  explanationLevel: z.enum(EXPLANATION_LEVELS).optional().default('Beginner'),
  forceRefresh: z.boolean().optional().default(false)
});

const riskSchema = z.object({
  language: z.enum(LANGUAGES).optional().default('English'),
  forceRefresh: z.boolean().optional().default(false)
});

async function ensureProcessedDocument(userId, documentId) {
  const doc = await Document.findOne({ _id: documentId, userId });
  if (!doc) {
    throw new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND');
  }
  if (doc.processingStatus !== 'processed') {
    throw new AppError(
      `Document is currently "${doc.processingStatus}". Please process the document before running analysis.`,
      400,
      'DOCUMENT_NOT_PROCESSED'
    );
  }
  if (!doc.pages || doc.pages.length === 0) {
    throw new AppError('Document has no extracted text available for analysis.', 400, 'EMPTY_EXTRACTED_TEXT');
  }
  return doc;
}

async function simplifyDocument(req, res, next) {
  try {
    const { language, explanationLevel, forceRefresh } = req.body;
    const doc = await ensureProcessedDocument(req.user._id, req.params.documentId);

    if (!forceRefresh) {
      const existing = await Analysis.findOne({
        userId: req.user._id,
        documentId: doc._id,
        language,
        explanationLevel,
        'simplifiedClauses.0': { $exists: true }
      }).sort({ createdAt: -1 });

      if (existing) {
        return sendSuccess(res, {
          statusCode: 200,
          message: 'Loaded existing document simplification.',
          data: { analysis: existing, cached: true }
        });
      }
    }

    const aiResult = await aiServiceClient.simplifyDocument({
      documentId: doc._id,
      title: doc.title,
      category: doc.category,
      pages: doc.pages.map((p) => ({
        page_number: p.pageNumber,
        text: p.text,
        headings: p.headings || []
      })),
      clauses: doc.clauses.map((c) => ({
        clause_id: c.clauseId,
        heading: c.heading,
        text: c.text,
        page_number: c.pageNumber
      })),
      language,
      explanationLevel
    });

    // Reuse latest analysis record for same doc/lang/level if it only had risks, else create new
    let analysis = await Analysis.findOne({
      userId: req.user._id,
      documentId: doc._id,
      language,
      explanationLevel
    }).sort({ createdAt: -1 });

    const payload = {
      userId: req.user._id,
      documentId: doc._id,
      language,
      explanationLevel,
      summary: {
        overview: aiResult.summary?.overview || '',
        documentTypeDetected: aiResult.summary?.document_type_detected || doc.category,
        keyParties: aiResult.summary?.key_parties || [],
        effectiveDates: aiResult.summary?.effective_dates || [],
        keyTakeaways: aiResult.summary?.key_takeaways || [],
        uncertaintyNotes: aiResult.summary?.uncertainty_notes || []
      },
      simplifiedClauses: (aiResult.simplified_clauses || []).map((c) => ({
        clauseId: c.clause_id,
        heading: c.heading || '',
        originalClause: c.original_clause,
        simplifiedExplanation: c.simplified_explanation,
        keyTakeaway: c.key_takeaway || '',
        importantTerms: c.important_terms || [],
        possibleObligations: c.possible_obligations || [],
        financialImplications: c.financial_implications || '',
        relevantConditions: c.relevant_conditions || [],
        recommendations: c.recommendations || [],
        sourcePage: c.source_page || 1,
        sourceSection: c.source_section || '',
        uncertaintyNote: c.uncertainty_note || ''
      })),
      detectedObligations: (aiResult.detected_obligations || []).map((o) => ({
        party: o.party || 'Party',
        obligation: o.obligation,
        condition: o.condition || '',
        sourcePage: o.source_page || 1,
        sourceSection: o.source_section || ''
      })),
      legalReferences: (aiResult.legal_references || []).map((r) => ({
        sourceName: r.source_name,
        sourceUrl: r.source_url,
        relevantSection: r.relevant_section || '',
        publicationDate: r.publication_date || '',
        retrievalDate: r.retrieval_date || '',
        note: r.note || ''
      })),
      disclaimer: LEGAL_DISCLAIMER
    };

    if (analysis && !forceRefresh) {
      Object.assign(analysis, payload);
      await analysis.save();
    } else {
      analysis = await Analysis.create(payload);
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Document simplification completed.',
      data: { analysis, cached: false }
    });
  } catch (error) {
    next(error);
  }
}

async function analyzeRisks(req, res, next) {
  try {
    const { language, forceRefresh } = req.body;
    const doc = await ensureProcessedDocument(req.user._id, req.params.documentId);

    if (!forceRefresh) {
      const existing = await Analysis.findOne({
        userId: req.user._id,
        documentId: doc._id,
        language,
        'riskFindings.0': { $exists: true }
      }).sort({ createdAt: -1 });

      if (existing) {
        return sendSuccess(res, {
          statusCode: 200,
          message: 'Loaded existing risk and obligation analysis.',
          data: { analysis: existing, cached: true }
        });
      }
    }

    const aiResult = await aiServiceClient.analyzeRisks({
      documentId: doc._id,
      title: doc.title,
      category: doc.category,
      pages: doc.pages.map((p) => ({
        page_number: p.pageNumber,
        text: p.text,
        headings: p.headings || []
      })),
      clauses: doc.clauses.map((c) => ({
        clause_id: c.clauseId,
        heading: c.heading,
        text: c.text,
        page_number: c.pageNumber
      })),
      language
    });

    const mappedRisks = (aiResult.risk_findings || []).map((r) => ({
      category: r.category,
      originalText: r.original_text,
      simplifiedExplanation: r.simplified_explanation,
      sourcePage: r.source_page || 1,
      sourceSection: r.source_section || '',
      reasonForFlagging: r.reason_for_flagging,
      potentialImplications: r.potential_implications || '',
      suggestedReviewQuestion: r.suggested_review_question || '',
      severityLabel: r.severity_label || 'Informational',
      confidenceLevel: r.confidence_level || 'Medium'
    }));

    const mappedObligations = (aiResult.detected_obligations || []).map((o) => ({
      party: o.party || 'Party',
      obligation: o.obligation,
      condition: o.condition || '',
      sourcePage: o.source_page || 1,
      sourceSection: o.source_section || ''
    }));

    let analysis = await Analysis.findOne({
      userId: req.user._id,
      documentId: doc._id,
      language
    }).sort({ createdAt: -1 });

    if (analysis && !forceRefresh) {
      analysis.riskFindings = mappedRisks;
      if (mappedObligations.length > 0) {
        analysis.detectedObligations = mappedObligations;
      }
      analysis.disclaimer = LEGAL_DISCLAIMER;
      await analysis.save();
    } else {
      analysis = await Analysis.create({
        userId: req.user._id,
        documentId: doc._id,
        language,
        explanationLevel: req.user.preferredExplanationLevel || 'Beginner',
        summary: {
          overview: aiResult.overview || '',
          documentTypeDetected: doc.category
        },
        riskFindings: mappedRisks,
        detectedObligations: mappedObligations,
        disclaimer: LEGAL_DISCLAIMER
      });
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Risk and obligation detection completed.',
      data: { analysis, cached: false }
    });
  } catch (error) {
    next(error);
  }
}

async function getAnalysisByDocument(req, res, next) {
  try {
    const doc = await Document.findOne({ _id: req.params.documentId, userId: req.user._id });
    if (!doc) {
      return next(new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND'));
    }

    const filter = { userId: req.user._id, documentId: doc._id };
    if (req.query.language) filter.language = req.query.language;
    if (req.query.explanationLevel) filter.explanationLevel = req.query.explanationLevel;

    const analyses = await Analysis.find(filter).sort({ createdAt: -1 });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Analyses retrieved successfully.',
      data: {
        analyses,
        latest: analyses[0] || null
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getAnalysisHistory(req, res, next) {
  try {
    const analyses = await Analysis.find({ userId: req.user._id })
      .populate('documentId', 'title category fileType pageCount processingStatus createdAt')
      .select('-simplifiedClauses')
      .sort({ createdAt: -1 })
      .limit(50);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Analysis history retrieved.',
      data: { analyses }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  simplifyDocument,
  analyzeRisks,
  getAnalysisByDocument,
  getAnalysisHistory,
  simplifySchema,
  riskSchema
};
