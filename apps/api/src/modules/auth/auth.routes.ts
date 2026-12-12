import { Router } from 'express';
import { authenticate } from '../../middleware/authenticate';
import { signAccessToken } from '../../lib/jwt';
import { loginSchema, registerSchema } from './auth.schemas';
import { authenticateUser, registerUser, toPublicUser } from './auth.service';

export function createAuthRouter() {
  const router = Router();

  router.post('/register', async (request, response) => {
    const input = registerSchema.parse(request.body);
    const user = await registerUser(input);

    response.status(201).json({
      token: signAccessToken({ sub: user.id, email: user.email, role: user.role }),
      user: toPublicUser(user),
    });
  });

  router.post('/login', async (request, response) => {
    const input = loginSchema.parse(request.body);
    const user = await authenticateUser(input);

    response.status(200).json({
      token: signAccessToken({ sub: user.id, email: user.email, role: user.role }),
      user: toPublicUser(user),
    });
  });

  router.get('/me', authenticate, (request, response) => {
    response.status(200).json({ user: request.user });
  });

  return router;
}
