const { PrismaClient } = require('@prisma/client');
const env = require('../config/env');

const globalForPrisma = globalThis;

const prisma = globalForPrisma.__PRISMA_CLIENT__ || new PrismaClient({
  log: env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']
});

if (env.NODE_ENV !== 'production') {
  globalForPrisma.__PRISMA_CLIENT__ = prisma;
}

module.exports = prisma;
