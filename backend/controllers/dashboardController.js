const Document = require('../models/Document');
const Analysis = require('../models/Analysis');
const Conversation = require('../models/Conversation');
const Comparison = require('../models/Comparison');
const env = require('../config/env');
const { sendSuccess } = require('../utils/response');

async function getStats(req, res, next) {
  try {
    const userId = req.user._id;

    const [
      totalDocuments,
      processedDocuments,
      failedDocuments,
      analyzedDocIds,
      totalConversations,
      totalComparisons,
      categoryBreakdown,
      storageAgg,
      analysesWithRisks
    ] = await Promise.all([
      Document.countDocuments({ userId }),
      Document.countDocuments({ userId, processingStatus: 'processed' }),
      Document.countDocuments({ userId, processingStatus: 'failed' }),
      Analysis.distinct('documentId', { userId }),
      Conversation.countDocuments({ userId }),
      Comparison.countDocuments({ userId }),
      Document.aggregate([
        { $match: { userId } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Document.aggregate([
        { $match: { userId } },
        { $group: { _id: null, totalBytes: { $sum: '$fileSize' } } }
      ]),
      Analysis.find({ userId }).select('riskFindings.severityLabel').lean()
    ]);

    const storageUsedBytes = storageAgg[0]?.totalBytes || 0;

    let totalRiskFindings = 0;
    let concerningCount = 0;
    for (const analysis of analysesWithRisks) {
      const findings = analysis.riskFindings || [];
      totalRiskFindings += findings.length;
      concerningCount += findings.filter(
        (f) => f.severityLabel === 'Potentially concerning' || f.severityLabel === 'Important'
      ).length;
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Dashboard statistics retrieved.',
      data: {
        totalDocuments,
        processedDocuments,
        failedDocuments,
        totalAnalyzedDocuments: analyzedDocIds.length,
        totalConversations,
        totalComparisons,
        totalRiskFindings,
        importantOrConcerningFindings: concerningCount,
        storageUsedBytes,
        storageLimitBytes: env.maxUserStorageMb * 1024 * 1024,
        maxFileSizeMb: env.maxFileSizeMb,
        categoryDistribution: categoryBreakdown.map((item) => ({
          category: item._id || 'Other',
          count: item.count
        }))
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getRecentActivity(req, res, next) {
  try {
    const userId = req.user._id;

    const [recentDocuments, recentAnalyses, recentConversations, recentComparisons] = await Promise.all([
      Document.find({ userId })
        .select('title category fileType pageCount processingStatus createdAt updatedAt')
        .sort({ createdAt: -1 })
        .limit(5),
      Analysis.find({ userId })
        .populate('documentId', 'title category')
        .select('documentId language explanationLevel riskFindings createdAt')
        .sort({ createdAt: -1 })
        .limit(5),
      Conversation.find({ userId })
        .populate('documentId', 'title category')
        .select('documentId title messages updatedAt')
        .sort({ updatedAt: -1 })
        .limit(5),
      Comparison.find({ userId })
        .populate('documentAId', 'title')
        .populate('documentBId', 'title')
        .select('documentAId documentBId differences.stats createdAt')
        .sort({ createdAt: -1 })
        .limit(5)
    ]);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Recent activity retrieved.',
      data: {
        recentDocuments,
        recentAnalyses: recentAnalyses.map((a) => ({
          _id: a._id,
          document: a.documentId,
          language: a.language,
          explanationLevel: a.explanationLevel,
          riskCount: (a.riskFindings || []).length,
          createdAt: a.createdAt
        })),
        recentConversations: recentConversations.map((c) => ({
          _id: c._id,
          document: c.documentId,
          title: c.title,
          messageCount: (c.messages || []).length,
          updatedAt: c.updatedAt
        })),
        recentComparisons
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getStats, getRecentActivity };
