const express = require('express');
const {
  register,
  login,
  getMe,
  getOAuthProviders,
  startGoogleOAuth,
  handleGoogleCallback,
  registerSchema,
  loginSchema
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');

const router = express.Router();

router.post('/register', validateBody(registerSchema), register);
router.post('/login', validateBody(loginSchema), login);
router.get('/me', protect, getMe);
router.get('/oauth/providers', getOAuthProviders);
router.get('/google', startGoogleOAuth);
router.get('/google/callback', handleGoogleCallback);

module.exports = router;
