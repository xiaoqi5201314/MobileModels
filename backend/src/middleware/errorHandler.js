const { ZodError } = require('zod');
const { Prisma } = require('@prisma/client');
const env = require('../config/env');

function errorHandler(err, req, res, _next) {
  let status = err.statusCode || 500;
  let message = err.message || 'Unexpected error';
  let details = err.details || undefined;

  if (err instanceof ZodError) {
    status = 422;
    message = 'Validation failed';
    details = err.issues.map((issue) => ({
      path: issue.path.join('.'),
      message: issue.message
    }));
  } else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      status = 409;
      message = 'Resource already exists';
      details = err.meta?.target;
    }
  }

  if (env.NODE_ENV === 'development') {
    console.error(err);
  }

  res.status(status).json({
    success: false,
    message,
    errors: details
  });
}

module.exports = errorHandler;
