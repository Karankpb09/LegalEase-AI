const mongoose = require('mongoose');
const multer = require('multer');
const AppError = require('../utils/AppError');
const env = require('../config/env');

function notFoundHandler(req, res, next) {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
}

function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let details = err.details || undefined;

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      statusCode = 413;
      code = 'FILE_TOO_LARGE';
      message = `File exceeds maximum allowed size of ${env.maxFileSizeMb} MB.`;
    } else {
      statusCode = 400;
      code = 'UPLOAD_ERROR';
      message = err.message;
    }
  } else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    code = 'INVALID_ID';
    message = 'Invalid resource identifier.';
  } else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('; ');
  } else if (err.code === 11000) {
    statusCode = 409;
    code = 'DUPLICATE_KEY';
    message = 'An account with this email already exists.';
  }

  if (statusCode >= 500 && env.nodeEnv === 'production') {
    message = 'Internal server error. Please try again later.';
    details = undefined;
  }

  if (env.nodeEnv !== 'test' && statusCode >= 500) {
    console.error(`[ERROR] ${code}:`, err.message);
  }

  const response = {
    success: false,
    message,
    code
  };
  if (details) {
    response.details = details;
  }

  res.status(statusCode).json(response);
}

module.exports = { notFoundHandler, errorHandler };
