import { Prisma, type User } from '@prisma/client';
import { prisma } from '../../lib/prisma';
import { hashPassword, verifyPassword } from '../../lib/password';
import { conflict, unauthorized } from '../../lib/errors';

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  const passwordHash = await hashPassword(input.password);

  try {
    return await prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash,
      },
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw conflict('An account with that email already exists.', 'EMAIL_ALREADY_EXISTS');
    }

    throw error;
  }
}

export async function authenticateUser(input: {
  email: string;
  password: string;
}): Promise<User> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Compare against a dummy hash when the account is missing so the response
  // time does not reveal whether an email is registered.
  const hash = user?.passwordHash ?? '$2a$12$C6UzMDM.H6dfI/f/IKcEeO5M4JYqH5MBcH5r5dY8o5Uw8d5q5Yq5O';
  const passwordMatches = await verifyPassword(input.password, hash);

  if (!user || !passwordMatches) {
    throw unauthorized('Invalid email or password.');
  }

  return user;
}
