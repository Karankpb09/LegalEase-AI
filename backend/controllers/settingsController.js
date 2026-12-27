const { z } = require('zod');
const User = require('../models/User');
const aiServiceClient = require('../services/aiServiceClient');
const { sendSuccess } = require('../utils/response');
const { LANGUAGES, EXPLANATION_LEVELS } = require('../utils/constants');

const updateSettingsSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  preferredLanguage: z.enum(LANGUAGES).optional(),
  preferredExplanationLevel: z.enum(EXPLANATION_LEVELS).optional()
});

async function getSettings(req, res, next) {
  try {
    const aiStatus = await aiServiceClient.getHealth();
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Settings retrieved successfully.',
      data: {
        user: req.user.toSafeJSON(),
        aiServiceStatus: aiStatus
      }
    });
  } catch (error) {
    next(error);
  }
}

async function updateSettings(req, res, next) {
  try {
    const { name, preferredLanguage, preferredExplanationLevel } = req.body;
    const updates = {};
    if (name !== undefined) updates.name = name;
    if (preferredLanguage !== undefined) updates.preferredLanguage = preferredLanguage;
    if (preferredExplanationLevel !== undefined) updates.preferredExplanationLevel = preferredExplanationLevel;

    const updatedUser = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true
    });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Preferences updated successfully.',
      data: {
        user: updatedUser.toSafeJSON()
      }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getSettings, updateSettings, updateSettingsSchema };
