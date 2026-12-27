const mongoose = require('mongoose');
const AppError = require('../utils/AppError');

function validateBody(schema) {
  return (req, _res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const issues = parsed.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message
      }));
      return next(
        new AppError(issues[0]?.message || 'Invalid request payload', 400, 'VALIDATION_ERROR', issues)
      );
    }
    req.body = parsed.data;
    next();
  };
}

function validateObjectId(paramName = 'id') {
  return (req, _res, next) => {
    const value = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(value)) {
      return next(new AppError(`Invalid ${paramName} parameter.`, 400, 'INVALID_ID'));
    }
    next();
  };
}

module.exports = { validateBody, validateObjectId };
