const express = require('express');
const { getSettings, updateSettings, updateSettingsSchema } = require('../controllers/settingsController');
const { protect } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getSettings);
router.put('/', validateBody(updateSettingsSchema), updateSettings);

module.exports = router;
