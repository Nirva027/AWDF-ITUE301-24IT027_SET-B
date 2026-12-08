const assert = require('node:assert/strict')
const test = require('node:test')
const jwt = require('jsonwebtoken')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')

process.env.JWT_SECRET = 'test-secret-for-middleware-only'

function responseSpy() {
  return {
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode
      return this
    },
    json(body) {
      this.body = body
      return this
    },
  }
}

function requestWithToken(token) {
  return {
    user: undefined,
    get(name) {
      return name === 'Authorization' && token ? `Bearer ${token}` : undefined
    },
  }
}

test('authGuard rejects missing and invalid Bearer tokens', () => {
  for (const token of [null, 'not-a-token']) {
    const req = requestWithToken(token)
    const res = responseSpy()
    let nextCalled = false

    authGuard(req, res, () => {
      nextCalled = true
    })

    assert.equal(res.statusCode, 401)
    assert.equal(nextCalled, false)
  }
})

test('authGuard rejects expired JWTs', () => {
  const token = jwt.sign(
    { id: '507f1f77bcf86cd799439011', role: 'patient' },
    process.env.JWT_SECRET,
    { expiresIn: '-1s', algorithm: 'HS256' },
  )
  const req = requestWithToken(token)
  const res = responseSpy()

  authGuard(req, res, () => assert.fail('Expired token must not pass.'))

  assert.equal(res.statusCode, 401)
})

test('authGuard attaches only the token id and role', () => {
  const token = jwt.sign(
    { id: '507f1f77bcf86cd799439011', role: 'patient' },
    process.env.JWT_SECRET,
    { expiresIn: '1h', algorithm: 'HS256' },
  )
  const req = requestWithToken(token)
  let nextCalled = false

  authGuard(req, responseSpy(), () => {
    nextCalled = true
  })

  assert.equal(nextCalled, true)
  assert.deepEqual(req.user, {
    id: '507f1f77bcf86cd799439011',
    role: 'patient',
  })
})

test('authorize returns 403 when a role is not allowed', () => {
  const res = responseSpy()
  let nextCalled = false

  authorize('doctor')(
    { user: { id: 'patient-id', role: 'patient' } },
    res,
    () => {
      nextCalled = true
    },
  )

  assert.equal(res.statusCode, 403)
  assert.equal(nextCalled, false)
})
