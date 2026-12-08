const assert = require('node:assert/strict')
const test = require('node:test')
const validateAppointment = require('../middleware/validateAppointment')

const validAppointment = {
  doctorId: '507f1f77bcf86cd799439011',
  date: '2099-12-31',
  timeSlot: '09:00',
  visitType: 'in-person',
}

function runValidation(body) {
  const result = { statusCode: null, body: null, calledNext: false }
  const res = {
    status(statusCode) {
      result.statusCode = statusCode
      return this
    },
    json(payload) {
      result.body = payload
      return this
    },
  }

  validateAppointment(
    { body },
    res,
    () => {
      result.calledNext = true
    },
  )
  return result
}

test('accepts a valid appointment without querying MongoDB', () => {
  const req = { body: validAppointment }
  let nextCalled = false
  validateAppointment(req, {}, () => {
    nextCalled = true
  })

  assert.equal(nextCalled, true)
  assert.equal(req.validatedAppointment.doctorId, validAppointment.doctorId)
  assert.equal(req.validatedAppointment.timeSlot, validAppointment.timeSlot)
  assert.equal(
    req.validatedAppointment.date.toISOString(),
    '2099-12-31T00:00:00.000Z',
  )
})

test('rejects invalid doctor ids before calling next', () => {
  const result = runValidation({ ...validAppointment, doctorId: 'not-an-id' })

  assert.equal(result.statusCode, 400)
  assert.equal(result.calledNext, false)
  assert.match(result.body.message, /ObjectId/)
})

test('rejects impossible and past dates', () => {
  const impossibleDate = runValidation({
    ...validAppointment,
    date: '2099-02-30',
  })
  const pastDate = runValidation({
    ...validAppointment,
    date: '2000-01-01',
  })

  assert.equal(impossibleDate.statusCode, 400)
  assert.equal(pastDate.statusCode, 400)
})

test('rejects time slots and visit types outside the allowed values', () => {
  const invalidSlot = runValidation({
    ...validAppointment,
    timeSlot: '13:00',
  })
  const invalidVisitType = runValidation({
    ...validAppointment,
    visitType: 'telephone',
  })

  assert.equal(invalidSlot.statusCode, 400)
  assert.equal(invalidVisitType.statusCode, 400)
})
