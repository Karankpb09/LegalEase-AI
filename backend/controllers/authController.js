const crypto = require('crypto');
const axios = require('axios');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');
const User = require('../models/User');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const { sendSuccess } = require('../utils/response');
const { LANGUAGES } = require('../utils/constants');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128)
    .regex(/[A-Za-z]/, 'Password must contain at least one letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  preferredLanguage: z.enum(LANGUAGES).optional()
});

const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required').toLowerCase(),
  password: z.string().min(1, 'Password is required')
});

function issueToken(userId) {
  if (!env.jwtSecret) {
    throw new AppError('JWT_SECRET is not configured on the server.', 500, 'SERVER_CONFIG_ERROR');
  }
  return jwt.sign({ userId: String(userId) }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn
  });
}

function isGoogleOAuthConfigured() {
  return Boolean(env.googleClientId && env.googleClientSecret && env.googleCallbackUrl);
}

function isConfiguredAdminEmail(email) {
  return Boolean(email && env.adminEmails && env.adminEmails.includes(String(email).toLowerCase()));
}

function resolveAllowedFrontendUrl(candidateOrigin) {
  const allowed = env.corsOrigin
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  if (candidateOrigin) {
    const clean = String(candidateOrigin).trim().replace(/\/+$/, '');
    if (allowed.includes(clean)) {
      return clean;
    }
  }
  return env.frontendUrl || allowed[0] || 'http://localhost:5173';
}

async function register(req, res, next) {
  try {
    const { name, email, password, preferredLanguage } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return next(new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS'));
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email,
      passwordHash,
      authProvider: 'local',
      role: isConfiguredAdminEmail(email) ? 'admin' : 'user',
      preferredLanguage: preferredLanguage || 'English'
    });

    const token = issueToken(user._id);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Account created successfully.',
      data: {
        token,
        user: user.toSafeJSON()
      }
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user) {
      return next(new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS'));
    }

    if (!user.passwordHash) {
      return next(
        new AppError(
          'This account uses Google Sign-In. Please click "Continue with Google".',
          400,
          'OAUTH_ACCOUNT_ONLY'
        )
      );
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS'));
    }

    if (isConfiguredAdminEmail(user.email) && user.role !== 'admin') {
      user.role = 'admin';
      await user.save();
    }

    const token = issueToken(user._id);
    return sendSuccess(res, {
      statusCode: 200,
      message: 'Login successful.',
      data: {
        token,
        user: user.toSafeJSON()
      }
    });
  } catch (error) {
    next(error);
  }
}

async function getMe(req, res) {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'User profile retrieved.',
    data: {
      user: req.user.toSafeJSON()
    }
  });
}

function getOAuthProviders(_req, res) {
  return sendSuccess(res, {
    statusCode: 200,
    message: 'OAuth provider availability retrieved.',
    data: {
      googleEnabled: isGoogleOAuthConfigured()
    }
  });
}

function startGoogleOAuth(req, res, next) {
  const frontendBase = resolveAllowedFrontendUrl(req.query.origin);

  if (!isGoogleOAuthConfigured()) {
    if (req.query.format === 'json') {
      return next(
        new AppError(
          'Google OAuth is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_CALLBACK_URL on the backend.',
          503,
          'OAUTH_NOT_CONFIGURED'
        )
      );
    }
    return res.redirect(
      `${frontendBase}/login?oauthError=${encodeURIComponent(
        'Google Sign-In is not configured yet on the server (missing GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET).'
      )}`
    );
  }

  if (!env.jwtSecret) {
    return next(new AppError('JWT_SECRET is not configured on the server.', 500, 'SERVER_CONFIG_ERROR'));
  }

  const stateToken = jwt.sign(
    {
      nonce: crypto.randomUUID(),
      frontendBase
    },
    env.jwtSecret,
    { expiresIn: '10m' }
  );

  const params = new URLSearchParams({
    client_id: env.googleClientId,
    redirect_uri: env.googleCallbackUrl,
    response_type: 'code',
    scope: 'openid email profile',
    state: stateToken,
    prompt: 'select_account'
  });

  return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}

async function handleGoogleCallback(req, res) {
  const fallbackFrontend = resolveAllowedFrontendUrl();
  let frontendBase = fallbackFrontend;

  try {
    const { code, state, error: oauthErr } = req.query;

    if (state) {
      try {
        const decodedState = jwt.verify(String(state), env.jwtSecret);
        frontendBase = resolveAllowedFrontendUrl(decodedState.frontendBase);
      } catch {
        return res.redirect(
          `${fallbackFrontend}/login?oauthError=${encodeURIComponent('OAuth state expired or invalid. Please try again.')}`
        );
      }
    } else {
      return res.redirect(
        `${fallbackFrontend}/login?oauthError=${encodeURIComponent('Missing OAuth state parameter.')}`
      );
    }

    if (oauthErr || !code) {
      return res.redirect(
        `${frontendBase}/login?oauthError=${encodeURIComponent(
          oauthErr ? `Google sign-in cancelled (${oauthErr}).` : 'Authorization code missing from Google callback.'
        )}`
      );
    }

    if (!isGoogleOAuthConfigured()) {
      return res.redirect(
        `${frontendBase}/login?oauthError=${encodeURIComponent('Google OAuth is not configured on the server.')}`
      );
    }

    const tokenRes = await axios.post(
      'https://oauth2.googleapis.com/token',
      new URLSearchParams({
        code: String(code),
        client_id: env.googleClientId,
        client_secret: env.googleClientSecret,
        redirect_uri: env.googleCallbackUrl,
        grant_type: 'authorization_code'
      }).toString(),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        timeout: 15000
      }
    );

    const accessToken = tokenRes.data?.access_token;
    if (!accessToken) {
      throw new Error('Failed to retrieve Google access token.');
    }

    const profileRes = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
      timeout: 15000
    });

    const profile = profileRes.data || {};
    if (!profile.email || profile.email_verified === false) {
      return res.redirect(
        `${frontendBase}/login?oauthError=${encodeURIComponent('A verified Google email address is required.')}`
      );
    }

    const email = String(profile.email).toLowerCase().trim();
    const googleId = String(profile.sub || '');
    const displayName = String(profile.name || email.split('@')[0]).trim().slice(0, 80);
    const avatarUrl = String(profile.picture || '');

    let user = await User.findOne({ $or: [{ googleId }, { email }] });
    if (user) {
      if (!user.googleId && googleId) {
        user.googleId = googleId;
      }
      if (!user.avatarUrl && avatarUrl) {
        user.avatarUrl = avatarUrl;
      }
      if (isConfiguredAdminEmail(user.email) && user.role !== 'admin') {
        user.role = 'admin';
      }
      await user.save();
    } else {
      user = await User.create({
        name: displayName.length >= 2 ? displayName : 'LegalEase User',
        email,
        authProvider: 'google',
        googleId,
        avatarUrl,
        role: isConfiguredAdminEmail(email) ? 'admin' : 'user',
        preferredLanguage: 'English'
      });
    }

    const jwtToken = issueToken(user._id);
    return res.redirect(`${frontendBase}/oauth/callback#token=${encodeURIComponent(jwtToken)}`);
  } catch (err) {
    return res.redirect(
      `${frontendBase}/login?oauthError=${encodeURIComponent(
        err.response?.data?.error_description || err.message || 'Google authentication failed.'
      )}`
    );
  }
}

module.exports = {
  register,
  login,
  getMe,
  getOAuthProviders,
  startGoogleOAuth,
  handleGoogleCallback,
  registerSchema,
  loginSchema
};
