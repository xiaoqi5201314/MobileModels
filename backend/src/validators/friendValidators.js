const { z } = require('zod');

const createFriendRequestSchema = z.object({
  userId: z.string().min(5, 'Invalid user id')
});

const respondFriendRequestSchema = z.object({
  action: z.enum(['ACCEPT', 'DECLINE'])
});

const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20)
});

module.exports = {
  createFriendRequestSchema,
  respondFriendRequestSchema,
  paginationSchema
};
