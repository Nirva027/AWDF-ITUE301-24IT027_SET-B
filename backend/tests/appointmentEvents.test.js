const assert = require('node:assert/strict')
const test = require('node:test')
const appointmentEvents = require('../events/appointmentEvents')
require('../listeners/reminderListener')

test('reminder listener runs asynchronously and logs completion after two seconds', async (t) => {
  const originalLog = console.log
  const logs = []
  console.log = (message) => logs.push(message)
  t.after(() => {
    console.log = originalLog
  })

  appointmentEvents.emit('appointment-booked', {
    appointmentNo: 'MS1735689600000-A1B2C3D4',
    doctorName: 'Dr Event Test',
    date: '2099-12-31T00:00:00.000Z',
    timeSlot: '09:00',
  })

  assert.equal(logs.length, 1)
  assert.match(logs[0], /^\[REMINDER\] start /)

  await new Promise((resolve) => setTimeout(resolve, 2100))

  assert.equal(logs.length, 2)
  assert.match(logs[1], /^\[REMINDER\] done /)
})
