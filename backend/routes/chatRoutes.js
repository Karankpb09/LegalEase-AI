const express = require('express');
const {
  sendChatMessage,
  getChatHistory,
  createNewConversation,
  sendMessageSchema,
  newConversationSchema
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');
const { validateBody, validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.use(protect);

router.post('/:documentId/message', validateObjectId('documentId'), validateBody(sendMessageSchema), sendChatMessage);
router.get('/:documentId/history', validateObjectId('documentId'), getChatHistory);
router.post('/:documentId/new', validateObjectId('documentId'), validateBody(newConversationSchema), createNewConversation);

module.exports = router;
