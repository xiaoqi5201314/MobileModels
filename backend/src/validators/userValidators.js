const { z } = require('zod');

const updateProfileSchema = z
  .object({
    name: z.string().min(1).max(80).optional(),
    bio: z.string().max(280).optional(),
    avatarUrl: z.string().url().optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided'
  });

const searchSchema = z.object({
  q: z.string().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20)
});

module.exports = {
  updateProfileSchema,
  searchSchema
};
