import type { ErrorRequestHandler, RequestHandler } from 'express';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';
import { AppError } from '../lib/errors';

export const notFoundHandler: RequestHandler = (_request, response) => {
  response.status(404).json({ code: 'NOT_FOUND', message: 'Route not found.' });
};

export const errorHandler: ErrorRequestHandler = (error, _request, response, _next) => {
  if (error instanceof AppError) {
    response.status(error.statusCode).json({
      code: error.code,
      message: error.message,
      ...(error.details ? { details: error.details } : {}),
    });
    return;
  }

  if (error instanceof ZodError) {
    response.status(400).json({
      code: 'VALIDATION_ERROR',
      message: 'Some fields need your attention.',
      details: error.issues.map((issue) => ({
        field: issue.path.join('.') || 'body',
        message: issue.message,
      })),
    });
    return;
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      response.status(409).json({
        code: 'CONFLICT',
        message: 'That value is already taken.',
      });
      return;
    }

    if (error.code === 'P2025') {
      response.status(404).json({ code: 'NOT_FOUND', message: 'Resource not found.' });
      return;
    }
  }

  if (error instanceof SyntaxError && 'body' in error) {
    response.status(400).json({
      code: 'VALIDATION_ERROR',
      message: 'The request body is not valid JSON.',
    });
    return;
  }

  console.error('Unhandled API error', error);
  response.status(500).json({
    code: 'INTERNAL_ERROR',
    message: 'Something went wrong on our side. Please try again.',
  });
};
