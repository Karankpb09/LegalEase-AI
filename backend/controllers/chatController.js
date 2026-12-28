const { z } = require('zod');
const Document = require('../models/Document');
const Conversation = require('../models/Conversation');
const aiServiceClient = require('../services/aiServiceClient');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');
const { LANGUAGES } = require('../utils/constants');

const sendMessageSchema = z.object({
  message: z.string().trim().min(1, 'Question cannot be empty').max(2000),
  conversationId: z.string().optional(),
  language: z.enum(LANGUAGES).optional().default('English')
});

const newConversationSchema = z.object({
  title: z.string().trim().max(160).optional()
});

async function sendChatMessage(req, res, next) {
  try {
    const { message, conversationId, language } = req.body;
    const doc = await Document.findOne({ _id: req.params.documentId, userId: req.user._id });
    if (!doc) {
      return next(new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND'));
    }

    if (doc.processingStatus !== 'processed' || !doc.vectorIndexed) {
      return next(
        new AppError(
          'Document must be processed and vector-indexed before chatting. Please process the document first.',
          400,
          'DOCUMENT_NOT_INDEXED'
        )
      );
    }

    let conversation;
    if (conversationId) {
      conversation = await Conversation.findOne({
        _id: conversationId,
        userId: req.user._id,
        documentId: doc._id
      });
      if (!conversation) {
        return next(new AppError('Conversation not found for this document.', 404, 'CONVERSATION_NOT_FOUND'));
      }
    } else {
      conversation = await Conversation.create({
        userId: req.user._id,
        documentId: doc._id,
        title: message.slice(0, 75) + (message.length > 75 ? '...' : ''),
        messages: []
      });
    }

    const recentHistory = conversation.messages.slice(-8).map((m) => ({
      role: m.role,
      content: m.content
    }));

    let aiResponse;
    try {
      aiResponse = await aiServiceClient.chatWithDocument({
        documentId: doc._id,
        title: doc.title,
        question: message,
        history: recentHistory,
        language
      });
    } catch (err) {
      // Self-heal ephemeral vector store (e.g. after free-tier container restart) using MongoDB-persisted pages
      if (err.code === 'VECTOR_INDEX_MISSING' && doc.pages?.length > 0) {
        aiResponse = await aiServiceClient.chatWithDocument({
          documentId: doc._id,
          title: doc.title,
          question: message,
          history: recentHistory,
          language,
          pages: doc.pages.map((p) => ({
            page_number: p.pageNumber,
            text: p.text,
            headings: p.headings || []
          }))
        });
      } else {
        throw err;
      }
    }

    const userMsg = {
      role: 'user',
      content: message,
      citations: [],
      timestamp: new Date()
    };

    const assistantMsg = {
      role: 'assistant',
      content: aiResponse.answer,
      citations: (aiResponse.citations || []).map((c) => ({
        pageNumber: c.page_number || 1,
        section: c.section || '',
        excerpt: c.excerpt || '',
        score: typeof c.score === 'number' ? c.score : null
      })),
      distinctionNote: aiResponse.distinction_note || '',
      notFoundInDocument: Boolean(aiResponse.not_found_in_document),
      timestamp: new Date()
    };

    conversation.messages.push(userMsg, assistantMsg);
    if (conversation.title === 'New Document Conversation') {
      conversation.title = message.slice(0, 75) + (message.length > 75 ? '...' : '');
    }
    await conversation.save();

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Response generated successfully.',
      data: {
        conversation,
        reply: assistantMsg
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getChatHistory(req, res, next) {
  try {
    const doc = await Document.findOne({ _id: req.params.documentId, userId: req.user._id });
    if (!doc) {
      return next(new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND'));
    }

    const conversations = await Conversation.find({
      userId: req.user._id,
      documentId: doc._id
    }).sort({ updatedAt: -1 });

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Chat history retrieved.',
      data: { conversations }
    });
  } catch (error) {
    next(error);
  }
}

async function createNewConversation(req, res, next) {
  try {
    const doc = await Document.findOne({ _id: req.params.documentId, userId: req.user._id });
    if (!doc) {
      return next(new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND'));
    }

    const conversation = await Conversation.create({
      userId: req.user._id,
      documentId: doc._id,
      title: req.body?.title || 'New Document Conversation',
      messages: []
    });

    return sendSuccess(res, {
      statusCode: 201,
      message: 'New conversation started.',
      data: { conversation }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  sendChatMessage,
  getChatHistory,
  createNewConversation,
  sendMessageSchema,
  newConversationSchema
};
