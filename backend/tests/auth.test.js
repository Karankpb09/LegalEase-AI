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

  test('Google OAuth endpoints report availability, handle unconfigured state, and issue JWT on callback', async () => {
    const env = require('../config/env');
    const axios = require('axios');
    const User = require('../models/User');

    const providersOff = await request(app).get('/api/auth/oauth/providers');
    expect(providersOff.statusCode).toBe(200);
    expect(providersOff.body.data.googleEnabled).toBe(false);

    const unconfiguredJson = await request(app).get('/api/auth/google?format=json');
    expect(unconfiguredJson.statusCode).toBe(503);
    expect(unconfiguredJson.body.code).toBe('OAUTH_NOT_CONFIGURED');

    const origId = env.googleClientId;
    const origSecret = env.googleClientSecret;
    const origCallback = env.googleCallbackUrl;
    env.googleClientId = 'test-google-client-id';
    env.googleClientSecret = 'test-google-secret';
    env.googleCallbackUrl = 'http://localhost:5000/api/auth/google/callback';

    try {
      const providersOn = await request(app).get('/api/auth/oauth/providers');
      expect(providersOn.body.data.googleEnabled).toBe(true);

      const startRes = await request(app).get('/api/auth/google');
      expect(startRes.statusCode).toBe(302);
      const locationUrl = new URL(startRes.headers.location);
      expect(locationUrl.origin).toBe('https://accounts.google.com');
      const state = locationUrl.searchParams.get('state');
      expect(state).toBeTruthy();

      const postSpy = jest.spyOn(axios, 'post').mockResolvedValueOnce({
        data: { access_token: 'google-access-token' }
      });
      const getSpy = jest.spyOn(axios, 'get').mockResolvedValueOnce({
        data: {
          sub: 'google-uid-123',
          email: 'oauth.user@example.com',
          email_verified: true,
          name: 'OAuth Legal User',
          picture: 'https://example.com/avatar.png'
        }
      });

      const cbRes = await request(app).get(`/api/auth/google/callback?code=auth-code-123&state=${encodeURIComponent(state)}`);
      expect(cbRes.statusCode).toBe(302);
      expect(cbRes.headers.location).toContain('/oauth/callback#token=');

      const issuedToken = decodeURIComponent(cbRes.headers.location.split('#token=')[1]);
      const meRes = await request(app).get('/api/auth/me').set('Authorization', `Bearer ${issuedToken}`);
      expect(meRes.statusCode).toBe(200);
      expect(meRes.body.data.user.email).toBe('oauth.user@example.com');
      expect(meRes.body.data.user.authProvider).toBe('google');

      // Local password login on Google-only account returns a helpful 400 message
      const localAttempt = await request(app)
        .post('/api/auth/login')
        .send({ email: 'oauth.user@example.com', password: 'SomePassword1' });
      expect(localAttempt.statusCode).toBe(400);
      expect(localAttempt.body.code).toBe('OAUTH_ACCOUNT_ONLY');

      const dbUser = await User.findOne({ email: 'oauth.user@example.com' });
      expect(dbUser.googleId).toBe('google-uid-123');

      postSpy.mockRestore();
      getSpy.mockRestore();
    } finally {
      env.googleClientId = origId;
      env.googleClientSecret = origSecret;
      env.googleCallbackUrl = origCallback;
    }
  });
});
