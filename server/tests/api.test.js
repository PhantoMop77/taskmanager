const request = require('supertest');
const app = require('../index');
const pool = require('../db');

const PASSWORD = process.env.SEED_PASSWORD || 'Demo@1234';
const tokens = {};
const users = {};
let projectId, taskId;

async function login(email) {
  const r = await request(app).post('/api/auth/login').send({ email, password: PASSWORD });
  return r.body;
}
const as = (who) => ({ Authorization: `Bearer ${tokens[who]}` });

beforeAll(async () => {
  for (const [key, email] of Object.entries({
    admin: 'admin@demo.com', manager: 'manager@demo.com', manager2: 'manager2@demo.com',
    member: 'member@demo.com', member2: 'member2@demo.com',
  })) {
    const body = await login(email);
    tokens[key] = body.token;
    users[key] = body.user;
  }
});
afterAll(() => pool.end());

describe('auth', () => {
  test('T1 login success', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: 'manager@demo.com', password: PASSWORD });
    expect(r.status).toBe(200);
    expect(r.body.token).toBeTruthy();
  });
  test('T2 wrong password', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: 'manager@demo.com', password: 'nope' });
    expect(r.status).toBe(401);
  });
  test('T3 register invalid input', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'A', email: 'bad', password: '123' });
    expect(r.status).toBe(400);
    expect(r.body.errors.email).toBeTruthy();
  });
  test('T4 duplicate email', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Dup', email: 'admin@demo.com', password: 'Password1' });
    expect(r.status).toBe(409);
  });
  test('T5 register new user is a member', async () => {
    const r = await request(app).post('/api/auth/register')
      .send({ name: 'New User', email: `new${Date.now()}@example.com`, password: 'Password1' });
    expect(r.status).toBe(201);
    expect(r.body.user.role).toBe('member');
  });
  test('T6 no token', async () => {
    const r = await request(app).get('/api/tasks');
    expect(r.status).toBe(401);
  });
});

describe('projects and tasks', () => {
  test('T7 member cannot create project', async () => {
    const r = await request(app).post('/api/projects').set(as('member')).send({ name: 'Nope' });
    expect(r.status).toBe(403);
  });
  test('T8 manager creates project', async () => {
    const r = await request(app).post('/api/projects').set(as('manager')).send({ name: 'Test Project', description: 'from jest' });
    expect(r.status).toBe(201);
    projectId = r.body.project.id;
  });
  test('T9 manager creates and assigns task', async () => {
    const r = await request(app).post('/api/tasks').set(as('manager'))
      .send({ title: 'Test task', project_id: projectId, assignee_id: users.member2.id, priority: 'high' });
    expect(r.status).toBe(201);
    expect(r.body.task.assignee_id).toBe(users.member2.id);
    taskId = r.body.task.id;
  });
  test('T10 invalid task', async () => {
    const r = await request(app).post('/api/tasks').set(as('manager')).send({ title: 'x', project_id: projectId });
    expect(r.status).toBe(400);
  });
  test('T11 missing task', async () => {
    const r = await request(app).get('/api/tasks/999999').set(as('admin'));
    expect(r.status).toBe(404);
  });
  test('T12 assignee updates own task status', async () => {
    const r = await request(app).patch(`/api/tasks/${taskId}/status`).set(as('member2')).send({ status: 'in_progress' });
    expect(r.status).toBe(200);
    expect(r.body.task.status).toBe('in_progress');
  });
  test('T13 other member cannot update status', async () => {
    const r = await request(app).patch(`/api/tasks/${taskId}/status`).set(as('member')).send({ status: 'completed' });
    expect(r.status).toBe(403);
  });
  test('T14 other manager cannot edit project', async () => {
    const r = await request(app).put(`/api/projects/${projectId}`).set(as('manager2')).send({ name: 'Hacked' });
    expect(r.status).toBe(403);
  });
  test('T16 non-numeric id', async () => {
    const r = await request(app).get('/api/tasks/abc').set(as('admin'));
    expect(r.status).toBe(400);
  });
  test('filters and pagination', async () => {
    const r = await request(app).get('/api/tasks?status=open&sort=priority&page=1&limit=2').set(as('admin'));
    expect(r.status).toBe(200);
    expect(r.body.data.length).toBeLessThanOrEqual(2);
    r.body.data.forEach((t) => expect(t.status).toBe('open'));
  });
  test('cleanup: manager deletes project', async () => {
    const r = await request(app).delete(`/api/projects/${projectId}`).set(as('manager'));
    expect(r.status).toBe(200);
  });
});

describe('dashboard', () => {
  test('T15 manager stats', async () => {
    const r = await request(app).get('/api/dashboard/stats').set(as('manager'));
    expect(r.status).toBe(200);
    expect(r.body).toHaveProperty('projects');
    expect(r.body).toHaveProperty('open');
  });
});
