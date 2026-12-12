import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { prisma } from '../lib/prisma';
import { verifyAccessToken } from '../lib/jwt';
import { forbidden, unauthorized } from '../lib/errors';

export const authenticate: RequestHandler = async (
  request: Request,
  _response: Response,
  next: NextFunction,
) => {
  try {
    const header = request.headers.authorization;

    if (!header?.startsWith('Bearer ')) {
      throw unauthorized('Authentication required.');
    }

    const token = header.slice('Bearer '.length).trim();
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });

    if (!user) {
      throw unauthorized('Your session is invalid. Please sign in again.');
    }

    request.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    next();
  } catch (error) {
    next(error);
  }
};

export function requireRole(role: 'ADMIN'): RequestHandler {
  return (request, _response, next) => {
    if (!request.user) {
      next(unauthorized('Authentication required.'));
      return;
    }

    if (request.user.role !== role) {
      next(forbidden('This action requires an administrator account.'));
      return;
    }

    next();
  };
}
