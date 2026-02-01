const request = require('supertest');
const createApp = require('../app');
const { connectDB, disconnectDB } = require('../config/db');

let app;
let server;

beforeAll(async () => {
  // Set test environment
  process.env.NODE_ENV = 'test';
  process.env.MONGODB_URI = process.env.MONGODB_URI_TEST;
  
  app = createApp();
  server = app.listen(4000);
  await connectDB();
});

afterAll(async () => {
  await disconnectDB();
  server.close();
});

describe('User API Tests', () => {
  let createdUserId;

  test('POST /api/users - Create a new user', async () => {
    const userData = {
      firstName: 'Test',
      lastName: 'User',
      email: 'test.user@example.com',
      password: 'password123',
      age: 25,
    };

    const response = await request(app)
      .post('/api/users')
      .send(userData)
      .expect('Content-Type', /json/)
      .expect(201);

    expect(response.body.status).toBe('success');
    expect(response.body.data.user).toHaveProperty('_id');
    expect(response.body.data.user.email).toBe(userData.email);
    
    createdUserId = response.body.data.user._id;
  });

  test('GET /api/users - Get all users', async () => {
    const response = await request(app)
      .get('/api/users')
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(Array.isArray(response.body.data.users)).toBe(true);
  });

  test('GET /api/users/:id - Get single user', async () => {
    const response = await request(app)
      .get(`/api/users/${createdUserId}`)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data.user._id).toBe(createdUserId);
  });

  test('PUT /api/users/:id - Update user', async () => {
    const updateData = {
      firstName: 'Updated',
      lastName: 'Name',
    };

    const response = await request(app)
      .put(`/api/users/${createdUserId}`)
      .send(updateData)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body.status).toBe('success');
    expect(response.body.data.user.firstName).toBe(updateData.firstName);
  });

  test('DELETE /api/users/:id - Delete user', async () => {
    const response = await request(app)
      .delete(`/api/users/${createdUserId}`)
      .expect('Content-Type', /json/)
      .expect(200);

    expect(response.body.status).toBe('success');
  });
});