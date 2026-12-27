const express = require('express');
const {
  compareDocuments,
  getComparisons,
  getComparisonById,
  compareSchema
} = require('../controllers/comparisonController');
const { protect } = require('../middleware/authMiddleware');
const { validateBody, validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', validateBody(compareSchema), compareDocuments);
router.get('/', getComparisons);
router.get('/:id', validateObjectId('id'), getComparisonById);

module.exports = router;
