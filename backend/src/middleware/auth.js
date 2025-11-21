const ApiError = require('../utils/apiError');
const prisma = require('../lib/prisma');
const { verifyAccessToken } = require('../utils/token');

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.toLowerCase().startsWith('bearer ')) {
    return next(new ApiError(401, 'Authentication required'));
  }

  const token = header.split(' ')[1];
  try {
    const payload = verifyAccessToken(token);
    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) {
      return next(new ApiError(401, 'User no longer exists'));
    }
    req.user = { id: user.id };
    req.authUser = user;
    return next();
  } catch (error) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }
}

module.exports = authMiddleware;
