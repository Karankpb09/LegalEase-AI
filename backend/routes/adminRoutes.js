const express = require('express');
const {
  getAdminOverview,
  getAdminUsers,
  updateUserRole,
  getAdminDocuments,
  updateRoleSchema
} = require('../controllers/adminController');
const { protect, requireAdmin } = require('../middleware/authMiddleware');
const { validateBody, validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect, requireAdmin);

router.get('/overview', getAdminOverview);
router.get('/users', getAdminUsers);
router.patch('/users/:id/role', validateObjectId('id'), validateBody(updateRoleSchema), updateUserRole);
router.get('/documents', getAdminDocuments);

module.exports = router;
