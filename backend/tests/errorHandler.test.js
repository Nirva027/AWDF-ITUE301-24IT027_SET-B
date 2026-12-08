const assert = require('node:assert/strict')
const test = require('node:test')
const errorHandler = require('../middleware/errorHandler')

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

test('maps duplicate key errors to 409 without database details', () => {
  const res = responseSpy()
  errorHandler({ code: 11000, message: 'duplicate key internals' }, {}, res, () => {})

  assert.equal(res.statusCode, 409)
  assert.deepEqual(res.body, {
    success: false,
    message: 'A record with that unique value already exists.',
  })
})

test('returns validation failures as a list of messages', () => {
  const res = responseSpy()
  errorHandler(
    {
      name: 'ValidationError',
      errors: {
        email: { message: 'Email is required.' },
        phone: { message: 'Phone must contain ten digits.' },
      },
    },
    {},
    res,
    () => {},
  )

  assert.equal(res.statusCode, 400)
  assert.deepEqual(res.body, {
    success: false,
    message: 'Validation failed.',
    errors: ['Email is required.', 'Phone must contain ten digits.'],
  })
})
