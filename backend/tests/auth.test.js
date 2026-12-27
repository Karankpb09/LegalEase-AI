const request = require('supertest');
const app = require('../app');
const { setupTestDB, clearTestDB, teardownTestDB } = require('./setup');

beforeAll(async () => {
  await setupTestDB();
});

afterEach(async () => {
  await clearTestDB();
});

afterAll(async () => {
  await teardownTestDB();
});

describe('Auth & Authorization API', () => {
  const sampleUser = {
    name: 'Aarav Sharma',
    email: 'aarav@example.com',
    password: 'Password123',
    preferredLanguage: 'Hindi'
  };

  test('POST /api/auth/register creates a user and returns JWT without passwordHash', async () => {
    const res = await request(app).post('/api/auth/register').send(sampleUser);

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe('aarav@example.com');
    expect(res.body.data.user.preferredLanguage).toBe('Hindi');
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('POST /api/auth/register rejects duplicate email and weak passwords', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);

    const dup = await request(app).post('/api/auth/register').send(sampleUser);
    expect(dup.statusCode).toBe(409);

    const weak = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'weak@example.com', password: 'short' });
    expect(weak.statusCode).toBe(400);
  });

  test('POST /api/auth/login validates credentials and GET /api/auth/me requires token', async () => {
    await request(app).post('/api/auth/register').send(sampleUser);

    const badLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: sampleUser.email, password: 'WrongPassword1' });
    expect(badLogin.statusCode).toBe(401);

    const goodLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: sampleUser.email, password: sampleUser.password });
    expect(goodLogin.statusCode).toBe(200);
    const token = goodLogin.body.data.token;

    const unauthMe = await request(app).get('/api/auth/me');
    expect(unauthMe.statusCode).toBe(401);

    const authMe = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${token}`);
    expect(authMe.statusCode).toBe(200);
    expect(authMe.body.data.user.email).toBe('aarav@example.com');
  });
});
