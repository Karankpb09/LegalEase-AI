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

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS'));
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

module.exports = {
  register,
  login,
  getMe,
  registerSchema,
  loginSchema
};
