const { test, after, beforeEach } = require('node:test')
const assert = require('node:assert')
const mongoose = require('mongoose')
const supertest = require('supertest')
const app = require('../app')
const User = require('../models/user')

const api = supertest(app)

beforeEach(async () => {
  await User.deleteMany({})
  await api.post('/api/users').send({ username: 'root', name: 'Root', password: 'secreto' })
})

test('a valid user can be created', async () => {
  await api
    .post('/api/users')
    .send({ username: 'nicolas', name: 'Nicolas', password: 'secreto123' })
    .expect(201)
})

test('user with short password is not created', async () => {
  const response = await api
    .post('/api/users')
    .send({ username: 'corto', name: 'Corto', password: '12' })
    .expect(400)

  assert.ok(response.body.error.includes('password'))
})

test('user with existing username is not created', async () => {
  const response = await api
    .post('/api/users')
    .send({ username: 'root', name: 'Otro', password: 'secreto' })
    .expect(400)

  assert.ok(response.body.error.includes('unique'))
})

after(async () => {
  await mongoose.connection.close()
})
