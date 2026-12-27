const express = require('express');
const {
  uploadDocument,
  getDocuments,
  getDocumentById,
  processDocument,
  deleteDocument
} = require('../controllers/documentController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');
const { validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post('/upload', upload.single('file'), uploadDocument);
router.get('/', getDocuments);
router.get('/:id', validateObjectId('id'), getDocumentById);
router.post('/:id/process', validateObjectId('id'), processDocument);
router.delete('/:id', validateObjectId('id'), deleteDocument);

module.exports = router;
