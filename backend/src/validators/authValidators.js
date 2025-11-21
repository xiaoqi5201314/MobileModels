const { z } = require('zod');

const registerSchema = z.object({
  email: z.string().email(),
  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_\.]+$/, 'Username can only contain letters, numbers, dot or underscore'),
  password: z
    .string()
    .min(8)
    .max(128)
    .regex(/^(?=.*[A-Za-z])(?=.*\d).+$/, 'Password must contain letters and numbers'),
  name: z.string().min(1).max(80),
  bio: z.string().max(280).optional(),
  avatarUrl: z.string().url().optional()
});

const loginSchema = z.object({
  identifier: z.string().min(3, 'Username or email is required'),
  password: z.string().min(8)
});

const refreshSchema = z.object({
  refreshToken: z.string().min(10)
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshSchema
};
