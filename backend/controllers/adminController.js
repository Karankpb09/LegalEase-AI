const { z } = require('zod');
const User = require('../models/User');
const Document = require('../models/Document');
const Analysis = require('../models/Analysis');
const Conversation = require('../models/Conversation');
const Comparison = require('../models/Comparison');
const aiServiceClient = require('../services/aiServiceClient');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');

const updateRoleSchema = z.object({
  role: z.enum(['user', 'admin'])
});

async function getAdminOverview(_req, res, next) {
  try {
    const [
      totalUsers,
      adminUsers,
      googleUsers,
      totalDocuments,
      statusBreakdown,
      categoryBreakdown,
      storageAgg,
      totalAnalyses,
      totalConversations,
      totalComparisons,
      aiHealth
    ] = await Promise.all([
      User.countDocuments({}),
      User.countDocuments({ role: 'admin' }),
      User.countDocuments({ authProvider: 'google' }),
      Document.countDocuments({}),
      Document.aggregate([
        { $group: { _id: '$processingStatus', count: { $sum: 1 } } }
      ]),
      Document.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } }
      ]),
      Document.aggregate([
        { $group: { _id: null, totalBytes: { $sum: '$fileSize' } } }
      ]),
      Analysis.countDocuments({}),
      Conversation.countDocuments({}),
      Comparison.countDocuments({}),
      aiServiceClient.getHealth()
    ]);

    const statusCounts = { uploaded: 0, processing: 0, processed: 0, failed: 0 };
    for (const s of statusBreakdown) {
      if (s._id && Object.prototype.hasOwnProperty.call(statusCounts, s._id)) {
        statusCounts[s._id] = s.count;
      }
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Admin platform overview retrieved.',
      data: {
        users: {
          total: totalUsers,
          admins: adminUsers,
          googleOAuth: googleUsers,
          local: Math.max(0, totalUsers - googleUsers)
        },
        documents: {
          total: totalDocuments,
          statusCounts,
          categoryDistribution: categoryBreakdown.map((c) => ({
            category: c._id || 'Other',
            count: c.count
          }))
        },
        activity: {
          totalAnalyses,
          totalConversations,
          totalComparisons
        },
        storage: {
          totalUsedBytes: storageAgg[0]?.totalBytes || 0,
          atlasLimitMb: 512
        },
        aiServiceStatus: aiHealth
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getAdminUsers(req, res, next) {
  try {
    const search = (req.query.search || '').trim();
    const filter = {};
    if (search) {
      const regex = new RegExp(search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const users = await User.find(filter)
      .select('name email role authProvider preferredLanguage createdAt updatedAt')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const docAgg = await Document.aggregate([
      {
        $group: {
          _id: '$userId',
          documentCount: { $sum: 1 },
          storageBytes: { $sum: '$fileSize' },
          failedCount: {
            $sum: { $cond: [{ $eq: ['$processingStatus', 'failed'] }, 1, 0] }
          }
        }
      }
    ]);

    const statsByUser = new Map(docAgg.map((row) => [String(row._id), row]));
    const enriched = users.map((u) => {
      const st = statsByUser.get(String(u._id));
      return {
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role || 'user',
        authProvider: u.authProvider || 'local',
        preferredLanguage: u.preferredLanguage,
        documentCount: st?.documentCount || 0,
        storageBytes: st?.storageBytes || 0,
        failedCount: st?.failedCount || 0,
        createdAt: u.createdAt
      };
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Admin users list retrieved.',
      data: { users: enriched }
    });
  } catch (error) {
    next(error);
  }
}

async function updateUserRole(req, res, next) {
  try {
    const { role } = req.body;
    if (String(req.params.id) === String(req.user._id) && role !== 'admin') {
      return next(new AppError('You cannot remove your own admin role.', 400, 'CANNOT_DEMOTE_SELF'));
    }

    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return next(new AppError('User not found.', 404, 'USER_NOT_FOUND'));
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: `Updated ${updated.email} role to ${updated.role}.`,
      data: { user: updated.toSafeJSON() }
    });
  } catch (error) {
    next(error);
  }
}

async function getAdminDocuments(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.processingStatus = req.query.status;
    }

    // Return metadata & processing status only (never raw document text) for privacy-aware monitoring
    const documents = await Document.find(filter)
      .populate('userId', 'name email role')
      .select('userId title originalFilename fileType fileSize category pageCount processingStatus processingError vectorIndexed createdAt')
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Admin document processing log retrieved.',
      data: { documents }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAdminOverview,
  getAdminUsers,
  updateUserRole,
  getAdminDocuments,
  updateRoleSchema
};
