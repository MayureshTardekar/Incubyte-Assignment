import bcrypt from 'bcryptjs';
import { env } from '../config/env';

/**
 * Hashing is deliberately cheaper in tests. Production uses 12 rounds so the
 * cost of an offline attack stays high without blocking the event loop for long.
 */
const SALT_ROUNDS = env.NODE_ENV === 'test' ? 4 : 12;

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
