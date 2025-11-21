const prisma = require('../lib/prisma');
const ApiError = require('../utils/apiError');
const { hashPassword, comparePassword, hashToken, compareToken } = require('../utils/hash');
const { createTokens, verifyRefreshToken } = require('../utils/token');
const env = require('../config/env');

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

async function register(payload) {
  const existing = await prisma.user.findFirst({
    where: {
      OR: [{ email: payload.email }, { username: payload.username }]
    }
  });

  if (existing) {
    throw new ApiError(409, 'Email or username already in use');
  }

  const passwordHash = await hashPassword(payload.password);
  const user = await prisma.user.create({
    data: {
      email: payload.email,
      username: payload.username,
      passwordHash,
      name: payload.name,
      bio: payload.bio,
      avatarUrl: payload.avatarUrl
    }
  });

  return issueTokens(user);
}

async function login(payload) {
  const user = await prisma.user.findFirst({
    where: {
      OR: [{ email: payload.identifier }, { username: payload.identifier }]
    }
  });

  if (!user) {
    throw new ApiError(401, 'Invalid credentials');
  }

  const validPassword = await comparePassword(payload.password, user.passwordHash);
  if (!validPassword) {
    throw new ApiError(401, 'Invalid credentials');
  }

  return issueTokens(user);
}

async function refreshSession(refreshToken) {
  if (!refreshToken) {
    throw new ApiError(400, 'Refresh token is required');
  }

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  if (!payload?.tid) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const user = await prisma.user.findUnique({ where: { id: payload.sub } });
  if (!user || !user.refreshTokenHash) {
    throw new ApiError(401, 'Invalid refresh token');
  }

  const matches = await compareToken(payload.tid, user.refreshTokenHash);
  if (!matches) {
    throw new ApiError(401, 'Refresh token revoked');
  }

  return issueTokens(user);
}

async function issueTokens(user) {
  const { accessToken, refreshToken, tokenId } = createTokens(user);
  const hashedRefresh = await hashToken(tokenId);

  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: { refreshTokenHash: hashedRefresh },
    select: userSelect
  });

  return {
    user: updatedUser,
    tokens: {
      accessToken,
      refreshToken,
      expiresIn: env.JWT_ACCESS_EXPIRES_IN,
      refreshExpiresIn: env.JWT_REFRESH_EXPIRES_IN
    }
  };
}

module.exports = {
  register,
  login,
  refreshSession
};
