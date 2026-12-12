import bcrypt from 'bcryptjs';
import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

const validRegistration = {
  name: 'Mayuresh',
  email: 'mayu@example.com',
  password: 'Passw0rd!',
};

describe('auth', () => {
  it('registers a user, hashes the password, and returns a token without secrets', async () => {
    const response = await request(createApp())
      .post('/api/auth/register')
      .send(validRegistration);

    expect(response.status).toBe(201);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({
      name: 'Mayuresh',
      email: 'mayu@example.com',
      role: 'USER',
    });
    expect(response.body.user).not.toHaveProperty('passwordHash');

    const stored = await prisma.user.findUnique({ where: { email: 'mayu@example.com' } });
    expect(stored).not.toBeNull();
    expect(stored?.passwordHash).not.toBe(validRegistration.password);
    expect(await bcrypt.compare(validRegistration.password, stored!.passwordHash)).toBe(true);
  });

  it('normalizes email casing and rejects a duplicate email with a clear conflict', async () => {
    await request(createApp()).post('/api/auth/register').send(validRegistration).expect(201);

    const duplicate = await request(createApp())
      .post('/api/auth/register')
      .send({ ...validRegistration, email: '  MAYU@EXAMPLE.COM ' });

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.message).toMatch(/already/i);
  });

  it('rejects malformed registration input with field details', async () => {
    const response = await request(createApp())
      .post('/api/auth/register')
      .send({ name: 'M', email: 'not-an-email', password: 'short' });

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('VALIDATION_ERROR');
    expect(response.body.details).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ field: 'email' }),
        expect.objectContaining({ field: 'password' }),
      ]),
    );
  });

  it('does not allow a public registration to escalate its role', async () => {
    const response = await request(createApp())
      .post('/api/auth/register')
      .send({ ...validRegistration, email: 'sneaky@example.com', role: 'ADMIN' });

    expect(response.status).toBe(400);
    expect(await prisma.user.findUnique({ where: { email: 'sneaky@example.com' } })).toBeNull();
  });

  it('logs in with valid credentials and rejects bad credentials generically', async () => {
    await request(createApp()).post('/api/auth/register').send(validRegistration).expect(201);

    const success = await request(createApp())
      .post('/api/auth/login')
      .send({ email: 'MAYU@example.com', password: validRegistration.password });

    expect(success.status).toBe(200);
    expect(success.body.token).toEqual(expect.any(String));
    expect(success.body.user.email).toBe('mayu@example.com');

    const wrongPassword = await request(createApp())
      .post('/api/auth/login')
      .send({ email: validRegistration.email, password: 'wrong-password' });
    expect(wrongPassword.status).toBe(401);
    expect(wrongPassword.body.message).toBe('Invalid email or password.');

    const unknownEmail = await request(createApp())
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'Passw0rd!' });
    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body.message).toBe('Invalid email or password.');
  });

  it('protects the current-user endpoint with a bearer token', async () => {
    const registration = await request(createApp())
      .post('/api/auth/register')
      .send(validRegistration)
      .expect(201);

    const missing = await request(createApp()).get('/api/auth/me');
    expect(missing.status).toBe(401);

    const malformed = await request(createApp())
      .get('/api/auth/me')
      .set('Authorization', 'Bearer not-a-jwt');
    expect(malformed.status).toBe(401);

    const authorized = await request(createApp())
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${registration.body.token}`);
    expect(authorized.status).toBe(200);
    expect(authorized.body.user).toMatchObject({
      email: 'mayu@example.com',
      role: 'USER',
    });
  });
});
