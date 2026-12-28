const request = require('supertest');
const app = require('../app');
const Document = require('../models/Document');
const aiServiceClient = require('../services/aiServiceClient');
const { setupTestDB, clearTestDB, teardownTestDB } = require('./setup');

jest.mock('../services/aiServiceClient');

beforeAll(async () => {
  await setupTestDB();
});

afterEach(async () => {
  await clearTestDB();
  jest.clearAllMocks();
});

afterAll(async () => {
  await teardownTestDB();
});

async function createProcessedDocForUser(email, title = 'Sample Agreement') {
  const reg = await request(app).post('/api/auth/register').send({
    name: 'Test User',
    email,
    password: 'Password123'
  });
  const token = reg.body.data.token;
  const userId = reg.body.data.user.id;

  const doc = await Document.create({
    userId,
    title,
    originalFilename: 'sample.txt',
    storedFilename: 'uuid-sample.txt',
    filePath: '/tmp/uuid-sample.txt',
    fileType: 'txt',
    mimeType: 'text/plain',
    fileSize: 200,
    category: 'Rental Agreement',
    pageCount: 1,
    pages: [{ pageNumber: 1, text: '1. Rent\nMonthly rent is INR 20,000.', headings: ['1. Rent'], ocrUsed: false }],
    clauses: [{ clauseId: 'clause-1', heading: '1. Rent', text: 'Monthly rent is INR 20,000.', pageNumber: 1 }],
    processingStatus: 'processed',
    vectorIndexed: true
  });

  return { token, userId, doc };
}

describe('Analysis, RAG Chat & Comparison APIs', () => {
  test('POST /api/analysis/:documentId/simplify saves analysis and respects user isolation', async () => {
    const owner = await createProcessedDocForUser('owner1@example.com');
    const other = await createProcessedDocForUser('other1@example.com', 'Other Doc');

    aiServiceClient.simplifyDocument.mockResolvedValueOnce({
      summary: {
        overview: 'Monthly rent agreement.',
        document_type_detected: 'Rental Agreement',
        key_parties: ['Licensor', 'Licensee'],
        effective_dates: ['01 April 2026'],
        key_takeaways: ['Monthly rent is INR 20,000'],
        uncertainty_notes: []
      },
      simplified_clauses: [
        {
          clause_id: 'clause-1',
          heading: '1. Rent',
          original_clause: 'Monthly rent is INR 20,000.',
          simplified_explanation: 'You must pay Rs. 20,000 every month.',
          key_takeaway: 'Rs. 20,000 monthly rent.',
          important_terms: ['Rent'],
          possible_obligations: ['Pay monthly rent'],
          financial_implications: 'INR 20,000/month',
          relevant_conditions: [],
          recommendations: ['Confirm due date'],
          source_page: 1,
          source_section: '1. Rent',
          uncertainty_note: ''
        }
      ],
      detected_obligations: [],
      legal_references: []
    });

    const res = await request(app)
      .post(`/api/analysis/${owner.doc._id}/simplify`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ language: 'English', explanationLevel: 'Beginner' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.analysis.simplifiedClauses).toHaveLength(1);

    // Other user cannot access owner's analysis
    const forbidden = await request(app)
      .get(`/api/analysis/${owner.doc._id}`)
      .set('Authorization', `Bearer ${other.token}`);
    expect(forbidden.statusCode).toBe(404);
  });

  test('POST /api/chat/:documentId/message persists grounded reply with citations', async () => {
    const owner = await createProcessedDocForUser('chat@example.com');

    aiServiceClient.chatWithDocument.mockResolvedValueOnce({
      answer: 'The monthly rent is INR 20,000 (Page 1).',
      citations: [{ page_number: 1, section: '1. Rent', excerpt: 'Monthly rent is INR 20,000.', score: 0.91 }],
      distinction_note: 'Direct quote from uploaded document.',
      not_found_in_document: false
    });

    const res = await request(app)
      .post(`/api/chat/${owner.doc._id}/message`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ message: 'What is the monthly rent?', language: 'English' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.reply.citations[0].pageNumber).toBe(1);
    expect(res.body.data.conversation.messages).toHaveLength(2);
  });

  test('POST /api/chat/:documentId/message self-heals VECTOR_INDEX_MISSING using persisted pages', async () => {
    const AppError = require('../utils/AppError');
    const owner = await createProcessedDocForUser('heal@example.com');

    aiServiceClient.chatWithDocument
      .mockRejectedValueOnce(new AppError('Vector index not found', 404, 'VECTOR_INDEX_MISSING'))
      .mockResolvedValueOnce({
        answer: 'Self-healed: Monthly rent is INR 20,000.',
        citations: [{ page_number: 1, section: '1. Rent', excerpt: 'Monthly rent is INR 20,000.', score: 0.9 }],
        distinction_note: 'Rebuilt from stored pages.',
        not_found_in_document: false
      });

    const res = await request(app)
      .post(`/api/chat/${owner.doc._id}/message`)
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ message: 'What is the rent?', language: 'English' });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.reply.content).toContain('Self-healed');
    expect(aiServiceClient.chatWithDocument).toHaveBeenCalledTimes(2);
    expect(aiServiceClient.chatWithDocument.mock.calls[1][0].pages).toHaveLength(1);
  });

  test('POST /api/comparison compares two processed documents and saves record', async () => {
    const owner = await createProcessedDocForUser('comp@example.com', 'Lease v1');
    const docB = await Document.create({
      userId: owner.userId,
      title: 'Lease v2',
      originalFilename: 'v2.txt',
      storedFilename: 'uuid-v2.txt',
      filePath: '/tmp/uuid-v2.txt',
      fileType: 'txt',
      mimeType: 'text/plain',
      fileSize: 220,
      category: 'Rental Agreement',
      pageCount: 1,
      pages: [{ pageNumber: 1, text: '1. Rent\nMonthly rent is INR 24,000.', headings: ['1. Rent'], ocrUsed: false }],
      clauses: [{ clauseId: 'clause-1', heading: '1. Rent', text: 'Monthly rent is INR 24,000.', pageNumber: 1 }],
      processingStatus: 'processed',
      vectorIndexed: true
    });

    aiServiceClient.compareDocuments.mockResolvedValueOnce({
      differences: {
        added_clauses: [],
        removed_clauses: [],
        modified_clauses: [{ heading_a: '1. Rent', heading_b: '1. Rent', before: 'INR 20,000', after: 'INR 24,000', page_a: 1, page_b: 1 }],
        financial_changes: [{ before: ['INR 20,000'], after: ['INR 24,000'], page_a: 1, page_b: 1 }],
        date_changes: [],
        notice_period_changes: [],
        termination_changes: [],
        obligation_changes: [],
        stats: { added_count: 0, removed_count: 0, modified_count: 1, similarity_score: 92.5 }
      },
      explanation: {
        summary: 'Monthly rent increased from INR 20,000 to INR 24,000.',
        important_changes: ['Rent increased by INR 4,000'],
        recommendations: ['Confirm revised deposit calculation'],
        ai_provider_used: 'gemini:mock',
        ai_note: ''
      }
    });

    const res = await request(app)
      .post('/api/comparison')
      .set('Authorization', `Bearer ${owner.token}`)
      .send({ documentAId: String(owner.doc._id), documentBId: String(docB._id), language: 'English' });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.comparison.differences.stats.modifiedCount).toBe(1);
    expect(res.body.data.comparison.differences.financialChanges).toHaveLength(1);
  });
});
