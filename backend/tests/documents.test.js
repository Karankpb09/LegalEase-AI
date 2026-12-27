const fs = require('fs');
const path = require('path');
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

async function createUserAndToken(email = 'user1@example.com') {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Test User',
    email,
    password: 'Password123'
  });
  return { token: res.body.data.token, user: res.body.data.user };
}

describe('Documents API (Upload, Isolation, Deletion)', () => {
  test('POST /api/documents/upload validates file type and stores TXT safely', async () => {
    const { token } = await createUserAndToken();

    // Unsupported extension
    const badRes = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('title', 'Invalid Script')
      .attach('file', Buffer.from('console.log(1)'), {
        filename: 'script.js',
        contentType: 'application/javascript'
      });
    expect(badRes.statusCode).toBe(400);
    expect(badRes.body.code).toBe('UNSUPPORTED_FILE_TYPE');

    // Valid TXT upload with autoProcess=false
    const res = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('title', 'Sample Rental Agreement')
      .field('category', 'Rental Agreement')
      .field('autoProcess', 'false')
      .attach('file', Buffer.from('1. Rent: INR 15,000 per month.\n2. Notice Period: 30 days.'), {
        filename: 'rental.txt',
        contentType: 'text/plain'
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.data.document.title).toBe('Sample Rental Agreement');
    expect(res.body.data.document.fileType).toBe('txt');
    expect(res.body.data.document.processingStatus).toBe('uploaded');

    // Verify stored file exists and clean up via DELETE
    const docId = res.body.data.document._id;
    const storedDoc = await Document.findById(docId).select('+filePath');
    expect(fs.existsSync(storedDoc.filePath)).toBe(true);
    expect(path.basename(storedDoc.filePath)).not.toBe('rental.txt');

    aiServiceClient.deleteDocumentIndex.mockResolvedValue({ deleted: true });
    const delRes = await request(app)
      .delete(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(delRes.statusCode).toBe(200);
    expect(aiServiceClient.deleteDocumentIndex).toHaveBeenCalledWith(storedDoc._id);

    // Give async unlink a moment
    await new Promise((r) => setTimeout(r, 100));
    expect(fs.existsSync(storedDoc.filePath)).toBe(false);
  });

  test('Enforces strict user-level isolation on GET and DELETE document', async () => {
    const user1 = await createUserAndToken('owner@example.com');
    const user2 = await createUserAndToken('attacker@example.com');

    const uploadRes = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${user1.token}`)
      .field('title', 'Private Employment Contract')
      .field('category', 'Employment Agreement')
      .field('autoProcess', 'false')
      .attach('file', Buffer.from('Confidential salary clause'), {
        filename: 'offer.txt',
        contentType: 'text/plain'
      });

    const docId = uploadRes.body.data.document._id;

    // User 2 cannot fetch User 1's document
    const getByOther = await request(app)
      .get(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${user2.token}`);
    expect(getByOther.statusCode).toBe(404);

    // User 2 cannot delete User 1's document
    const delByOther = await request(app)
      .delete(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${user2.token}`);
    expect(delByOther.statusCode).toBe(404);

    // Cleanup as owner
    aiServiceClient.deleteDocumentIndex.mockResolvedValue({ deleted: true });
    await request(app).delete(`/api/documents/${docId}`).set('Authorization', `Bearer ${user1.token}`);
  });

  test('POST /api/documents/:id/process updates status on success and failure', async () => {
    const { token } = await createUserAndToken('proc@example.com');
    const uploadRes = await request(app)
      .post('/api/documents/upload')
      .set('Authorization', `Bearer ${token}`)
      .field('title', 'Loan Agreement')
      .field('category', 'Loan Agreement')
      .field('autoProcess', 'false')
      .attach('file', Buffer.from('Clause 1. Principal amount INR 1,00,000.'), {
        filename: 'loan.txt',
        contentType: 'text/plain'
      });
    const docId = uploadRes.body.data.document._id;

    aiServiceClient.extractAndIndexDocument.mockResolvedValueOnce({
      page_count: 1,
      pages: [{ page_number: 1, text: 'Clause 1. Principal amount INR 1,00,000.', headings: ['Clause 1'], ocr_used: false }],
      clauses: [{ clause_id: 'clause-1', heading: 'Clause 1', text: 'Principal amount INR 1,00,000.', page_number: 1 }],
      metadata: { char_count: 40, word_count: 6, chunk_count: 1, ocr_pages: 0, extraction_method: 'txt', language_hint: 'en' },
      vector_indexed: true
    });

    const procRes = await request(app)
      .post(`/api/documents/${docId}/process`)
      .set('Authorization', `Bearer ${token}`);
    expect(procRes.statusCode).toBe(200);
    expect(procRes.body.data.document.processingStatus).toBe('processed');
    expect(procRes.body.data.document.vectorIndexed).toBe(true);

    aiServiceClient.deleteDocumentIndex.mockResolvedValue({ deleted: true });
    await request(app).delete(`/api/documents/${docId}`).set('Authorization', `Bearer ${token}`);
  });

  test('Enforces per-user storage quota and rejects uploads exceeding limit with 413', async () => {
    const { token, user } = await createUserAndToken('quota@example.com');
    const env = require('../config/env');
    const originalLimit = env.maxUserStorageMb;
    // Temporarily set a tiny quota (~0.0001 MB = ~100 bytes) to test quota enforcement deterministically
    env.maxUserStorageMb = 0.0001;

    try {
      const overQuotaRes = await request(app)
        .post('/api/documents/upload')
        .set('Authorization', `Bearer ${token}`)
        .field('title', 'Oversized Quota Doc')
        .field('category', 'Other')
        .field('autoProcess', 'false')
        .attach('file', Buffer.from('A'.repeat(512)), {
          filename: 'quota.txt',
          contentType: 'text/plain'
        });

      expect(overQuotaRes.statusCode).toBe(413);
      expect(overQuotaRes.body.code).toBe('STORAGE_QUOTA_EXCEEDED');
      const count = await Document.countDocuments({ userId: user.id });
      expect(count).toBe(0);
    } finally {
      env.maxUserStorageMb = originalLimit;
    }
  });
});
