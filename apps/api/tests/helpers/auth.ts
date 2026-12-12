import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

let sequence = 0;

export async function createUser() {
  const email = `user${++sequence}@example.com`;
  const password = 'Passw0rd!';

  const response = await request(createApp())
    .post('/api/auth/register')
    .send({ name: `User ${sequence}`, email, password })
    .expect(201);

  return { token: response.body.token as string, user: response.body.user, password, email };
}

export async function createAdmin() {
  const account = await createUser();
  await prisma.user.update({
    where: { id: account.user.id },
    data: { role: 'ADMIN' },
  });

  const login = await request(createApp())
    .post('/api/auth/login')
    .send({ email: account.email, password: account.password })
    .expect(200);

  return { ...account, token: login.body.token as string };
}

export const futureDate = '2027-01-15T18:30:00.000Z';
export const nearFutureDate = '2027-02-01T18:30:00.000Z';
export const pastDate = '2026-01-15T18:30:00.000Z';
