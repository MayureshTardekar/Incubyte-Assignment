import { Router } from 'express';

export function createAuthRouter() {
  const router = Router();

  router.post('/register', (_request, response) => {
    response.status(501).json({ message: 'Registration is not implemented yet.' });
  });

  router.post('/login', (_request, response) => {
    response.status(501).json({ message: 'Login is not implemented yet.' });
  });

  router.get('/me', (_request, response) => {
    response.status(501).json({ message: 'Current user is not implemented yet.' });
  });

  return router;
}
