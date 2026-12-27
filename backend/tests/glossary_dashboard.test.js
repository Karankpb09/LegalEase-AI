const request = require('supertest');
const app = require('../app');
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

describe('Glossary, Dashboard & Settings APIs', () => {
  test('Glossary endpoints return curated terms with multilingual support', async () => {
    const res = await request(app).get('/api/glossary?language=Hindi');
    expect(res.statusCode).toBe(200);
    expect(res.body.data.terms.length).toBeGreaterThanOrEqual(12);
    expect(res.body.data.terms[0].language).toBe('Hindi');

    const search = await request(app).get('/api/glossary/search?q=Indemnity');
    expect(search.statusCode).toBe(200);
    expect(search.body.data.terms.some((t) => t.term === 'Indemnity')).toBe(true);
  });

  test('Dashboard stats return real zeroed metrics for new users and update settings', async () => {
    const reg = await request(app).post('/api/auth/register').send({
      name: 'Priya Kulkarni',
      email: 'priya@example.com',
      password: 'Password123'
    });
    const token = reg.body.data.token;

    const stats = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${token}`);
    expect(stats.statusCode).toBe(200);
    expect(stats.body.data.totalDocuments).toBe(0);
    expect(stats.body.data.totalAnalyzedDocuments).toBe(0);

    aiServiceClient.getHealth.mockResolvedValue({ status: 'ok', llm_configured: false });
    const settingsRes = await request(app)
      .put('/api/settings')
      .set('Authorization', `Bearer ${token}`)
      .send({ preferredLanguage: 'Marathi', preferredExplanationLevel: 'Intermediate' });
    expect(settingsRes.statusCode).toBe(200);
    expect(settingsRes.body.data.user.preferredLanguage).toBe('Marathi');
    expect(settingsRes.body.data.user.preferredExplanationLevel).toBe('Intermediate');
  });
});
