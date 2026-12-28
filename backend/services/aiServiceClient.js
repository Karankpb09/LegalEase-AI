const fs = require('fs');
const axios = require('axios');
const env = require('../config/env');
const AppError = require('../utils/AppError');

const aiClient = axios.create({
  baseURL: env.aiServiceUrl,
  timeout: 120000,
  maxBodyLength: Infinity,
  maxContentLength: Infinity
});

function getHeaders() {
  return {
    'X-Internal-API-Key': env.aiServiceApiKey,
    'Content-Type': 'application/json'
  };
}

function handleAiError(error) {
  if (error.response) {
    const status = error.response.status || 502;
    const data = error.response.data || {};
    const detail = data.detail || data.message || 'AI service returned an error.';
    const code =
      data.code ||
      (typeof detail === 'object' && detail.code) ||
      (status === 503 ? 'AI_PROVIDER_NOT_CONFIGURED' : 'AI_SERVICE_ERROR');
    const message = typeof detail === 'object' ? detail.message || JSON.stringify(detail) : detail;
    throw new AppError(message, status, code);
  }

  if (error.code === 'ECONNABORTED') {
    throw new AppError('AI processing timed out. Please retry with a smaller document or section.', 504, 'AI_TIMEOUT');
  }

  throw new AppError(
    'Unable to reach the Python AI service. Ensure the AI service is running on the configured URL.',
    503,
    'AI_SERVICE_UNAVAILABLE'
  );
}

async function getHealth() {
  try {
    const res = await aiClient.get('/health', { timeout: 5000 });
    return res.data;
  } catch {
    return {
      status: 'unreachable',
      llm_configured: false,
      active_provider: null,
      message: 'Python AI service is not reachable.'
    };
  }
}

async function extractAndIndexDocument({ documentId, filePath, fileType, title, category, pages }) {
  try {
    let fileContentBase64;
    if (filePath && fs.existsSync(filePath)) {
      const buffer = await fs.promises.readFile(filePath);
      fileContentBase64 = buffer.toString('base64');
    }

    const res = await aiClient.post(
      '/api/v1/documents/extract-and-index',
      {
        document_id: String(documentId),
        file_path: filePath,
        file_content_base64: fileContentBase64,
        file_type: fileType,
        pages: !fileContentBase64 && pages?.length ? pages : undefined,
        title,
        category
      },
      { headers: getHeaders() }
    );
    return res.data;
  } catch (error) {
    handleAiError(error);
  }
}

async function deleteDocumentIndex(documentId) {
  try {
    const res = await aiClient.delete(`/api/v1/documents/${String(documentId)}/index`, {
      headers: getHeaders(),
      timeout: 10000
    });
    return res.data;
  } catch {
    return { deleted: false };
  }
}

async function simplifyDocument({ documentId, title, category, pages, clauses, language, explanationLevel }) {
  try {
    const res = await aiClient.post(
      '/api/v1/analysis/simplify',
      {
        document_id: String(documentId),
        title,
        category,
        pages,
        clauses,
        language,
        explanation_level: explanationLevel
      },
      { headers: getHeaders() }
    );
    return res.data;
  } catch (error) {
    handleAiError(error);
  }
}

async function analyzeRisks({ documentId, title, category, pages, clauses, language }) {
  try {
    const res = await aiClient.post(
      '/api/v1/analysis/risks',
      {
        document_id: String(documentId),
        title,
        category,
        pages,
        clauses,
        language
      },
      { headers: getHeaders() }
    );
    return res.data;
  } catch (error) {
    handleAiError(error);
  }
}

async function chatWithDocument({ documentId, title, question, history, language, pages }) {
  try {
    const res = await aiClient.post(
      '/api/v1/rag/chat',
      {
        document_id: String(documentId),
        title,
        question,
        history,
        language,
        pages: pages?.length ? pages : undefined
      },
      { headers: getHeaders() }
    );
    return res.data;
  } catch (error) {
    handleAiError(error);
  }
}

async function compareDocuments({ docA, docB, language }) {
  try {
    const res = await aiClient.post(
      '/api/v1/comparison/compare',
      {
        doc_a: docA,
        doc_b: docB,
        language
      },
      { headers: getHeaders() }
    );
    return res.data;
  } catch (error) {
    handleAiError(error);
  }
}

module.exports = {
  getHealth,
  extractAndIndexDocument,
  deleteDocumentIndex,
  simplifyDocument,
  analyzeRisks,
  chatWithDocument,
  compareDocuments
};
