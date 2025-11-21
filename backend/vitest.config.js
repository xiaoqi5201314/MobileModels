const { defineConfig } = require('vitest/config');

module.exports = defineConfig({
  test: {
    environment: 'node',
    globals: true,
    testTimeout: 120000,
    hookTimeout: 120000,
    threads: false,
    pool: 'forks'
  }
});
