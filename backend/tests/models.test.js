const assert = require('node:assert/strict')
const test = require('node:test')
const Appointment = require('../models/Appointment')
const Doctor = require('../models/Doctor')
const User = require('../models/User')

test('User requires a ten-digit phone number and defaults to patient', async () => {
  const user = new User({
    name: 'Test Patient',
    email: 'patient@example.com',
    password: 'password123',
    phone: '1234567890',
  })

  assert.equal(user.role, 'patient')
  await user.validate()

  user.phone = '+11234567890'
  await assert.rejects(user.validate(), { name: 'ValidationError' })
})

test('Doctor consultation fee is restricted to 100 through 5000', async () => {
  const doctor = new Doctor({
    name: 'Test Doctor',
    specialization: 'Cardiology',
    consultationFee: 100,
  })

  assert.equal(doctor.isAvailable, true)
  await doctor.validate()

  doctor.consultationFee = 5001
  await assert.rejects(doctor.validate(), { name: 'ValidationError' })
})

test('Appointment defaults and required compound indexes are configured', () => {
  const appointment = new Appointment({
    appointmentNo: 'MS1735689600000-A1B2C3D4',
    patientId: '507f1f77bcf86cd799439011',
    doctorId: '507f1f77bcf86cd799439012',
    date: new Date('2099-12-31T00:00:00.000Z'),
    timeSlot: '09:00',
    fee: 100,
  })

  assert.equal(appointment.visitType, 'in-person')
  assert.equal(appointment.status, 'booked')

  const indexes = Appointment.schema.indexes()
  const slotIndex = indexes.find(
    ([fields]) =>
      fields.doctorId === 1 && fields.date === 1 && fields.timeSlot === 1,
  )
  assert.ok(slotIndex)
  assert.deepEqual(slotIndex[1].partialFilterExpression.status.$in, [
    'booked',
    'checked-in',
    'in-consultation',
    'completed',
  ])
  assert.ok(
    indexes.some(([fields]) => fields.patientId === 1 && fields.date === -1),
  )
})
