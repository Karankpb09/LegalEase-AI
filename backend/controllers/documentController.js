const fs = require('fs');
const path = require('path');
const { z } = require('zod');
const Document = require('../models/Document');
const Analysis = require('../models/Analysis');
const Conversation = require('../models/Conversation');
const Comparison = require('../models/Comparison');
const aiServiceClient = require('../services/aiServiceClient');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');
const { DOCUMENT_CATEGORIES } = require('../utils/constants');

const uploadMetadataSchema = z.object({
  title: z.string().trim().min(1, 'Document title is required').max(200),
  category: z.enum(DOCUMENT_CATEGORIES).optional().default('Other'),
  description: z.string().trim().max(1000).optional().default('')
});

async function runExtractionPipeline(docId) {
  const doc = await Document.findById(docId).select('+filePath');
  if (!doc) return null;

  doc.processingStatus = 'processing';
  doc.processingError = '';
  await doc.save();

  try {
    const result = await aiServiceClient.extractAndIndexDocument({
      documentId: doc._id,
      filePath: doc.filePath,
      fileType: doc.fileType,
      title: doc.title,
      category: doc.category,
      pages: (doc.pages || []).map((p) => ({
        page_number: p.pageNumber,
        text: p.text,
        headings: p.headings || []
      }))
    });

    doc.pageCount = result.page_count || 0;
    doc.pages = (result.pages || []).map((p) => ({
      pageNumber: p.page_number,
      text: p.text,
      headings: p.headings || [],
      ocrUsed: Boolean(p.ocr_used)
    }));
    doc.clauses = (result.clauses || []).map((c) => ({
      clauseId: c.clause_id,
      heading: c.heading || 'General Provision',
      text: c.text,
      pageNumber: c.page_number || 1
    }));
    doc.extractedTextMetadata = {
      charCount: result.metadata?.char_count || 0,
      wordCount: result.metadata?.word_count || 0,
      chunkCount: result.metadata?.chunk_count || 0,
      ocrPages: result.metadata?.ocr_pages || 0,
      extractionMethod: result.metadata?.extraction_method || '',
      languageHint: result.metadata?.language_hint || 'en'
    };
    doc.vectorIndexed = Boolean(result.vector_indexed);
    doc.processingStatus = 'processed';
    doc.processingError = '';
    doc.processedAt = new Date();
    await doc.save();
    return doc;
  } catch (error) {
    doc.processingStatus = 'failed';
    doc.processingError = error.message || 'Document extraction failed.';
    doc.vectorIndexed = false;
    await doc.save();
    throw error;
  }
}

async function uploadDocument(req, res, next) {
  try {
    if (!req.file) {
      return next(new AppError('Please attach a PDF, DOCX, or TXT file.', 400, 'FILE_REQUIRED'));
    }

    const parsed = uploadMetadataSchema.safeParse({
      title: req.body.title || path.parse(req.file.originalname).name,
      category: req.body.category || 'Other',
      description: req.body.description || ''
    });

    if (!parsed.success) {
      fs.promises.unlink(req.file.path).catch(() => {});
      return next(
        new AppError(parsed.error.issues[0]?.message || 'Invalid document metadata', 400, 'VALIDATION_ERROR')
      );
    }

    // Enforce per-user total storage quota (default 100 MB) to stay within free-tier DB/memory bounds
    const maxUserStorageBytes = env.maxUserStorageMb * 1024 * 1024;
    const usageAgg = await Document.aggregate([
      { $match: { userId: req.user._id } },
      { $group: { _id: null, totalBytes: { $sum: '$fileSize' } } }
    ]);
    const usedBytes = usageAgg[0]?.totalBytes || 0;
    if (usedBytes + req.file.size > maxUserStorageBytes) {
      fs.promises.unlink(req.file.path).catch(() => {});
      const usedMb = (usedBytes / (1024 * 1024)).toFixed(2);
      return next(
        new AppError(
          `Account storage limit reached (${usedMb} MB of ${env.maxUserStorageMb} MB used). Delete older documents before uploading more.`,
          413,
          'STORAGE_QUOTA_EXCEEDED'
        )
      );
    }

    const ext = path.extname(req.file.originalname).toLowerCase().replace('.', '');
    const doc = await Document.create({
      userId: req.user._id,
      title: parsed.data.title,
      originalFilename: path.basename(req.file.originalname),
      storedFilename: req.file.filename,
      filePath: req.file.path,
      fileType: ext,
      mimeType: req.file.mimetype,
      fileSize: req.file.size,
      category: parsed.data.category,
      description: parsed.data.description,
      processingStatus: 'uploaded'
    });

    const autoProcess = req.body.autoProcess !== 'false' && req.body.autoProcess !== false;
    if (autoProcess) {
      // Background non-blocking processing unless client explicitly asks for sync
      if (req.body.syncProcess === 'true' || req.body.syncProcess === true) {
        try {
          const processedDoc = await runExtractionPipeline(doc._id);
          return sendSuccess(res, {
            statusCode: 201,
            message: 'Document uploaded and processed successfully.',
            data: { document: processedDoc }
          });
        } catch (err) {
          return sendSuccess(res, {
            statusCode: 201,
            message: `Document uploaded, but processing failed: ${err.message}`,
            data: { document: await Document.findById(doc._id) }
          });
        }
      } else {
        doc.processingStatus = 'processing';
        await doc.save();
        setImmediate(() => {
          runExtractionPipeline(doc._id).catch(() => {});
        });
      }
    }

    return sendSuccess(res, {
      statusCode: 201,
      message: autoProcess
        ? 'Document uploaded. Processing started in the background.'
        : 'Document uploaded successfully.',
      data: { document: doc }
    });
  } catch (error) {
    if (req.file?.path) {
      fs.promises.unlink(req.file.path).catch(() => {});
    }
    next(error);
  }
}

async function getDocuments(req, res, next) {
  try {
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '10', 10)));
    const skip = (page - 1) * limit;

    const filter = { userId: req.user._id };
    if (req.query.category && req.query.category !== 'All') {
      filter.category = req.query.category;
    }
    if (req.query.status && req.query.status !== 'All') {
      filter.processingStatus = req.query.status;
    }
    if (req.query.search && req.query.search.trim()) {
      const regex = new RegExp(req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ title: regex }, { originalFilename: regex }, { description: regex }];
    }

    const [documents, total] = await Promise.all([
      Document.find(filter)
        .select('-pages -clauses')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Document.countDocuments(filter)
    ]);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Documents fetched successfully.',
      data: { documents },
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getDocumentById(req, res, next) {
  try {
    const doc = await Document.findOne({ _id: req.params.id, userId: req.user._id });
    if (!doc) {
      return next(new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND'));
    }

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Document retrieved successfully.',
      data: { document: doc }
    });
  } catch (error) {
    next(error);
  }
}

async function processDocument(req, res, next) {
  try {
    const doc = await Document.findOne({ _id: req.params.id, userId: req.user._id });
    if (!doc) {
      return next(new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND'));
    }

    const processedDoc = await runExtractionPipeline(doc._id);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Document processed and indexed successfully.',
      data: { document: processedDoc }
    });
  } catch (error) {
    next(error);
  }
}

async function deleteDocument(req, res, next) {
  try {
    const doc = await Document.findOne({ _id: req.params.id, userId: req.user._id }).select('+filePath');
    if (!doc) {
      return next(new AppError('Document not found.', 404, 'DOCUMENT_NOT_FOUND'));
    }

    const filePathToDelete = doc.filePath;
    const docId = doc._id;

    await Promise.all([
      Analysis.deleteMany({ documentId: docId, userId: req.user._id }),
      Conversation.deleteMany({ documentId: docId, userId: req.user._id }),
      Comparison.deleteMany({
        userId: req.user._id,
        $or: [{ documentAId: docId }, { documentBId: docId }]
      }),
      Document.deleteOne({ _id: docId, userId: req.user._id })
    ]);

    if (filePathToDelete) {
      fs.promises.unlink(filePathToDelete).catch(() => {});
    }

    await aiServiceClient.deleteDocumentIndex(docId);

    return sendSuccess(res, {
      statusCode: 200,
      message: 'Document, stored file, vector index, and related records deleted successfully.',
      data: { deletedId: docId }
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  uploadDocument,
  getDocuments,
  getDocumentById,
  processDocument,
  deleteDocument,
  runExtractionPipeline
};
