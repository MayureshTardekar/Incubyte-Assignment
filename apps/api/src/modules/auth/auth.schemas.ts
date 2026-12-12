import { z } from 'zod';

const email = z
  .string({ required_error: 'Email is required.' })
  .trim()
  .toLowerCase()
  .min(1, 'Email is required.')
  .email('Enter a valid email address.');

const password = z
  .string({ required_error: 'Password is required.' })
  .min(8, 'Password must be at least 8 characters.');

export const registerSchema = z
  .object({
    name: z
      .string({ required_error: 'Name is required.' })
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(80, 'Name must be 80 characters or fewer.'),
    email,
    password,
  })
  .strict('Only name, email, and password are accepted.');

export const loginSchema = z
  .object({
    email,
    password: z.string({ required_error: 'Password is required.' }).min(1, 'Password is required.'),
  })
  .strict('Only email and password are accepted.');

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
