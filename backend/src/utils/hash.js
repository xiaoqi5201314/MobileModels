const bcrypt = require('bcrypt');

const SALT_ROUNDS = 10;

function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}

function hashToken(token) {
  return bcrypt.hash(token, SALT_ROUNDS);
}

function compareToken(token, hash) {
  if (!hash) {
    return Promise.resolve(false);
  }
  return bcrypt.compare(token, hash);
}

module.exports = {
  hashPassword,
  comparePassword,
  hashToken,
  compareToken
};
