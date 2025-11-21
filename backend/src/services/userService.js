const prisma = require('../lib/prisma');
const ApiError = require('../utils/apiError');

const userSelect = {
  id: true,
  email: true,
  username: true,
  name: true,
  bio: true,
  avatarUrl: true,
  createdAt: true,
  updatedAt: true
};

async function getProfile(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: userSelect });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user;
}

async function updateProfile(userId, payload) {
  const user = await prisma.user.update({ where: { id: userId }, data: payload, select: userSelect });
  return user;
}

async function searchUsers({ query, page, pageSize, currentUserId }) {
  const pageNumber = Number(page) || 1;
  const pageSizeNumber = Number(pageSize) || 20;
  const skip = (pageNumber - 1) * pageSizeNumber;
  const where = {
    id: { not: currentUserId }
  };

  if (query) {
    const likeQuery = query.trim();
    where.OR = [
      { username: { contains: likeQuery } },
      { name: { contains: likeQuery } },
      { email: { contains: likeQuery } }
    ];
  }

  const [items, total] = await Promise.all([
    prisma.user.findMany({ where, skip, take: pageSizeNumber, orderBy: { createdAt: 'desc' }, select: userSelect }),
    prisma.user.count({ where })
  ]);

  return {
    items,
    meta: {
      page: pageNumber,
      pageSize: pageSizeNumber,
      total,
      totalPages: Math.ceil(total / pageSizeNumber) || 1
    }
  };
}

module.exports = {
  getProfile,
  updateProfile,
  searchUsers
};
