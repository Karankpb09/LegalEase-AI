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

describe('Admin Role & Monitoring API', () => {
  test('Rejects standard users with 403 FORBIDDEN and allows configured admin emails', async () => {
    const env = require('../config/env');
    const origAdmins = env.adminEmails;
    env.adminEmails = ['admin@example.com'];

    try {
      const userReg = await request(app).post('/api/auth/register').send({
        name: 'Normal User',
        email: 'user@example.com',
        password: 'Password123'
      });
      expect(userReg.body.data.user.role).toBe('user');

      const forbiddenRes = await request(app)
        .get('/api/admin/overview')
        .set('Authorization', `Bearer ${userReg.body.data.token}`);
      expect(forbiddenRes.statusCode).toBe(403);
      expect(forbiddenRes.body.code).toBe('FORBIDDEN');

      const adminReg = await request(app).post('/api/auth/register').send({
        name: 'Platform Admin',
        email: 'admin@example.com',
        password: 'Password123'
      });
      expect(adminReg.body.data.user.role).toBe('admin');

      await Document.create({
        userId: userReg.body.data.user.id,
        title: 'Monitored Contract',
        originalFilename: 'contract.pdf',
        storedFilename: 'uuid-contract.pdf',
        filePath: '/tmp/uuid-contract.pdf',
        fileType: 'pdf',
        mimeType: 'application/pdf',
        fileSize: 4096,
        category: 'Business Contract',
        processingStatus: 'failed',
        processingError: 'Sample error'
      });

      aiServiceClient.getHealth.mockResolvedValueOnce({ status: 'ok', llm_configured: true, active_provider: 'gemini' });

      const overviewRes = await request(app)
        .get('/api/admin/overview')
        .set('Authorization', `Bearer ${adminReg.body.data.token}`);
      expect(overviewRes.statusCode).toBe(200);
      expect(overviewRes.body.data.users.total).toBe(2);
      expect(overviewRes.body.data.documents.statusCounts.failed).toBe(1);
      expect(overviewRes.body.data.storage.totalUsedBytes).toBe(4096);

      const usersRes = await request(app)
        .get('/api/admin/users')
        .set('Authorization', `Bearer ${adminReg.body.data.token}`);
      expect(usersRes.statusCode).toBe(200);
      expect(usersRes.body.data.users).toHaveLength(2);

      const docsRes = await request(app)
        .get('/api/admin/documents?status=failed')
        .set('Authorization', `Bearer ${adminReg.body.data.token}`);
      expect(docsRes.statusCode).toBe(200);
      expect(docsRes.body.data.documents).toHaveLength(1);
      expect(docsRes.body.data.documents[0].pages).toBeUndefined();

      // Admin cannot demote themselves
      const selfDemote = await request(app)
        .patch(`/api/admin/users/${adminReg.body.data.user.id}/role`)
        .set('Authorization', `Bearer ${adminReg.body.data.token}`)
        .send({ role: 'user' });
      expect(selfDemote.statusCode).toBe(400);
    } finally {
      env.adminEmails = origAdmins;
    }
  });
});
