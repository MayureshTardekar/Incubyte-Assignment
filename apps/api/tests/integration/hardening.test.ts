import jwt from 'jsonwebtoken';
import request from 'supertest';
import { createApp } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';
import { createUser } from '../helpers/auth';

describe('API hardening', () => {
  it('returns a JSON 404 for unknown routes', async () => {
    const response = await request(createApp()).get('/api/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ code: 'NOT_FOUND', message: 'Route not found.' });
  });

  it('rejects malformed JSON with a clear validation error', async () => {
    const response = await request(createApp())
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken"');

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
  });

  it('rejects expired, forged, and malformed tokens', async () => {
    const user = await createUser();

    const expired = jwt.sign(
      { sub: user.user.id, email: user.email, role: 'USER' },
      env.JWT_SECRET,
      { expiresIn: '-1s', issuer: 'encore-api' },
    );
    const expiredResponse = await request(createApp())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${expired}`);
    expect(expiredResponse.status).toBe(401);
    expect(expiredResponse.body.message).toMatch(/expired/i);

    const forged = jwt.sign({ sub: user.user.id, email: user.email, role: 'USER' }, 'wrong-secret');
    const forgedResponse = await request(createApp())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${forged}`);
    expect(forgedResponse.status).toBe(401);

    const badRole = jwt.sign(
      { sub: user.user.id, email: user.email, role: 'SUPERUSER' },
      env.JWT_SECRET,
      { expiresIn: '1h', issuer: 'encore-api' },
    );
    const badRoleResponse = await request(createApp())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${badRole}`);
    expect(badRoleResponse.status).toBe(401);
  });

  it('rejects a valid token whose user no longer exists', async () => {
    const user = await createUser();
    await prisma.user.delete({ where: { id: user.user.id } });

    const response = await request(createApp())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${user.token}`);

    expect(response.status).toBe(401);
  });

  it('allows the configured web origin through CORS', async () => {
    const response = await request(createApp())
      .options('/api/health')
      .set('Origin', env.CORS_ORIGIN)
      .set('Access-Control-Request-Method', 'GET');

    expect(response.status).toBe(204);
    expect(response.headers['access-control-allow-origin']).toBe(env.CORS_ORIGIN);
  });
});
