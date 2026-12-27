const express = require('express');
const {
  simplifyDocument,
  analyzeRisks,
  getAnalysisByDocument,
  getAnalysisHistory,
  simplifySchema,
  riskSchema
} = require('../controllers/analysisController');
const { protect } = require('../middleware/authMiddleware');
const { validateBody, validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.get('/', getAnalysisHistory);
router.post('/:documentId/simplify', validateObjectId('documentId'), validateBody(simplifySchema), simplifyDocument);
router.post('/:documentId/risks', validateObjectId('documentId'), validateBody(riskSchema), analyzeRisks);
router.get('/:documentId', validateObjectId('documentId'), getAnalysisByDocument);

module.exports = router;
