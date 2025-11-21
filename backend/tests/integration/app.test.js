const path = require('node:path');
const { execSync } = require('node:child_process');
const request = require('supertest');
const { GenericContainer, Wait } = require('testcontainers');

let container;
let app;
let prisma;

const projectRoot = path.resolve(__dirname, '../..');

const authHeader = (token) => ({ Authorization: `Bearer ${token}` });

function buildUserPayload(overrides = {}) {
  const suffix = overrides.suffix ?? `${Date.now()}${Math.round(Math.random() * 1000)}`;
  return {
    email: overrides.email ?? `user${suffix}@tests.dev`,
    username: overrides.username ?? `user${suffix}`,
    password: overrides.password ?? 'Pass1234!',
    name: overrides.name ?? 'Test User',
    bio: overrides.bio,
    avatarUrl: overrides.avatarUrl
  };
}

async function registerUser(overrides = {}) {
  const payload = buildUserPayload(overrides);
  const response = await request(app).post('/api/auth/register').send(payload);
  expect(response.status).toBe(201);
  return { payload, ...response.body.data };
}

async function loginUser(identifier, password) {
  const response = await request(app).post('/api/auth/login').send({ identifier, password });
  return response;
}

async function resetDatabase() {
  await prisma.friendship.deleteMany();
  await prisma.friendRequest.deleteMany();
  await prisma.user.deleteMany();
}

async function runMigrationsWithRetry(env, attempts = 5) {
  for (let i = 1; i <= attempts; i += 1) {
    try {
      execSync('npx prisma migrate deploy --schema prisma/schema.prisma', {
        cwd: projectRoot,
        env,
        stdio: 'inherit'
      });
      return;
    } catch (error) {
      if (i === attempts) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 2000 * i));
    }
  }
}

beforeAll(async () => {
  container = await new GenericContainer('mysql:8.0.36')
    .withEnvironment({
      MYSQL_ROOT_PASSWORD: 'secret',
      MYSQL_DATABASE: 'friends_app'
    })
    .withExposedPorts(3306)
    .withWaitStrategy(Wait.forListeningPorts())
    .start();

  const mappedPort = container.getMappedPort(3306);
  const host = container.getHost();

  await new Promise((resolve) => setTimeout(resolve, 8000));

  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL = `mysql://root:secret@${host}:${mappedPort}/friends_app`;
  process.env.JWT_ACCESS_SECRET = 'test-access-secret-1234567890123456789012345';
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-1234567890123456789012345';
  process.env.JWT_ACCESS_EXPIRES_IN = '15m';
  process.env.JWT_REFRESH_EXPIRES_IN = '7d';
  process.env.PORT = '0';

  await runMigrationsWithRetry({ ...process.env });

  prisma = require('../../src/lib/prisma');
  app = require('../../src/app');
});

afterAll(async () => {
  if (prisma) {
    await prisma.$disconnect();
  }
  if (container) {
    await container.stop();
  }
});

beforeEach(async () => {
  await resetDatabase();
});

describe('Authentication', () => {
  it('registers a user and issues tokens', async () => {
    const payload = buildUserPayload();
    const res = await request(app).post('/api/auth/register').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(payload.email);
    expect(res.body.data.tokens.accessToken).toBeDefined();
    expect(res.body.data.tokens.refreshToken).toBeDefined();
  });

  it('prevents duplicate registrations', async () => {
    const payload = buildUserPayload({ email: 'dupe@test.dev', username: 'dupeuser' });
    await request(app).post('/api/auth/register').send(payload).expect(201);
    const res = await request(app).post('/api/auth/register').send(payload);
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it('logs in with correct credentials and rejects invalid passwords', async () => {
    const { payload } = await registerUser({ email: 'login@test.dev', username: 'loginuser' });
    const okResponse = await loginUser(payload.email, payload.password);
    expect(okResponse.status).toBe(200);
    expect(okResponse.body.data.tokens.accessToken).toBeDefined();

    const badResponse = await loginUser(payload.email, 'WrongPass123');
    expect(badResponse.status).toBe(401);
  });

  it('refreshes tokens and invalidates the old refresh token', async () => {
    const { tokens } = await registerUser();
    const firstRefresh = await request(app).post('/api/auth/refresh').send({ refreshToken: tokens.refreshToken });
    expect(firstRefresh.status).toBe(200);
    const newTokens = firstRefresh.body.data.tokens;
    expect(newTokens.refreshToken).not.toBe(tokens.refreshToken);

    const secondRefresh = await request(app).post('/api/auth/refresh').send({ refreshToken: tokens.refreshToken });
    expect(secondRefresh.status).toBe(401);
  });
});

describe('Profile & Users', () => {
  it('rejects unauthenticated profile access', async () => {
    const res = await request(app).get('/api/users/me');
    expect(res.status).toBe(401);
  });

  it('returns the authenticated user profile', async () => {
    const { tokens, user } = await registerUser();
    const res = await request(app).get('/api/users/me').set(authHeader(tokens.accessToken));
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(user.email);
  });

  it('updates the current user and validates payloads', async () => {
    const { tokens } = await registerUser();
    const updateRes = await request(app)
      .put('/api/users/me')
      .set(authHeader(tokens.accessToken))
      .send({ name: 'Updated Name', bio: 'Hello world' });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.name).toBe('Updated Name');

    const invalidUpdate = await request(app)
      .put('/api/users/me')
      .set(authHeader(tokens.accessToken))
      .send({});
    expect(invalidUpdate.status).toBe(422);
  });

  it('searches users with pagination', async () => {
    const { tokens, user } = await registerUser({ username: 'searchowner', email: 'searchowner@test.dev' });
    await registerUser({ username: 'alicewonder', email: 'alice@test.dev', name: 'Alice Wonder' });
    await registerUser({ username: 'bobsmith', email: 'bob@test.dev', name: 'Bob Smith' });

    const res = await request(app)
      .get('/api/users/search')
      .set(authHeader(tokens.accessToken))
      .query({ q: 'bo', page: 1, pageSize: 10 });

    expect(res.status).toBe(200);
    expect(res.body.data.items.length).toBe(1);
    expect(res.body.data.items[0].username).toBe('bobsmith');
    expect(res.body.data.meta.total).toBe(1);

    // ensure current user is excluded
    const selfCheck = await request(app)
      .get('/api/users/search')
      .set(authHeader(tokens.accessToken))
      .query({ q: user.username });
    expect(selfCheck.body.data.items.length).toBe(0);
  });
});

describe('Friend requests and friendships', () => {
  it('creates and accepts friend requests end-to-end', async () => {
    const userA = await registerUser({ username: 'senderUser', email: 'sender@test.dev', name: 'Sender' });
    const userB = await registerUser({ username: 'receiverUser', email: 'receiver@test.dev', name: 'Receiver' });

    const requestRes = await request(app)
      .post('/api/friends/requests')
      .set(authHeader(userA.tokens.accessToken))
      .send({ userId: userB.user.id });
    expect(requestRes.status).toBe(201);
    const requestId = requestRes.body.data.id;

    const acceptRes = await request(app)
      .patch(`/api/friends/requests/${requestId}`)
      .set(authHeader(userB.tokens.accessToken))
      .send({ action: 'ACCEPT' });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.status).toBe('ACCEPTED');

    const listRes = await request(app)
      .get('/api/friends')
      .set(authHeader(userA.tokens.accessToken))
      .query({ page: 1, pageSize: 10 });
    expect(listRes.status).toBe(200);
    expect(listRes.body.data.items.length).toBe(1);
    expect(listRes.body.data.items[0].friend.username).toBe(userB.user.username);
  });

  it('prevents invalid requests and allows declines', async () => {
    const user = await registerUser({ username: 'lonely', email: 'lonely@test.dev' });
    const target = await registerUser({ username: 'target', email: 'target@test.dev' });

    const selfRes = await request(app)
      .post('/api/friends/requests')
      .set(authHeader(user.tokens.accessToken))
      .send({ userId: user.user.id });
    expect(selfRes.status).toBe(400);

    const initial = await request(app)
      .post('/api/friends/requests')
      .set(authHeader(user.tokens.accessToken))
      .send({ userId: target.user.id });
    expect(initial.status).toBe(201);

    const duplicate = await request(app)
      .post('/api/friends/requests')
      .set(authHeader(user.tokens.accessToken))
      .send({ userId: target.user.id });
    expect(duplicate.status).toBe(409);

    const decline = await request(app)
      .patch(`/api/friends/requests/${initial.body.data.id}`)
      .set(authHeader(target.tokens.accessToken))
      .send({ action: 'DECLINE' });
    expect(decline.status).toBe(200);
    expect(decline.body.data.status).toBe('DECLINED');
  });

  it('removes friendships via DELETE endpoint', async () => {
    const userA = await registerUser({ username: 'deleterA', email: 'deleterA@test.dev' });
    const userB = await registerUser({ username: 'deleterB', email: 'deleterB@test.dev' });

    const requestRes = await request(app)
      .post('/api/friends/requests')
      .set(authHeader(userA.tokens.accessToken))
      .send({ userId: userB.user.id });
    const acceptRes = await request(app)
      .patch(`/api/friends/requests/${requestRes.body.data.id}`)
      .set(authHeader(userB.tokens.accessToken))
      .send({ action: 'ACCEPT' });
    expect(acceptRes.status).toBe(200);

    const deleteRes = await request(app)
      .delete(`/api/friends/${userB.user.id}`)
      .set(authHeader(userA.tokens.accessToken));
    expect(deleteRes.status).toBe(200);

    const listRes = await request(app)
      .get('/api/friends')
      .set(authHeader(userA.tokens.accessToken))
      .query({ page: 1, pageSize: 10 });
    expect(listRes.body.data.items.length).toBe(0);
  });
});
