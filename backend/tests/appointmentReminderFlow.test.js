const assert = require('node:assert/strict')
const test = require('node:test')
const Appointment = require('../models/Appointment')
const Doctor = require('../models/Doctor')
const requestLogger = require('../middleware/requestLogger')
const { createAppointment } = require('../controllers/appointmentController')
require('../listeners/reminderListener')

test('appointment response finishes before the asynchronous reminder completes', async (t) => {
  const originalFindById = Doctor.findById
  const originalFindOne = Appointment.findOne
  const originalCreate = Appointment.create
  const originalLog = console.log
  const logs = []

  t.after(() => {
    Doctor.findById = originalFindById
    Appointment.findOne = originalFindOne
    Appointment.create = originalCreate
    console.log = originalLog
  })

  console.log = (message) => logs.push(message)
  Doctor.findById = async () => ({
    name: 'Dr Flow Test',
    isAvailable: true,
    consultationFee: 500,
  })
  Appointment.findOne = () => ({
    select: async () => null,
  })
  Appointment.create = async (fields) => ({
    ...fields,
    appointmentNo: 'MS1735689600000-A1B2C3D4',
    async populate() {
      this.doctorId = {
        name: 'Dr Flow Test',
        specialization: 'Cardiology',
      }
      return this
    },
  })

  const res = {
    statusCode: null,
    body: null,
    finishListener: null,
    on(event, listener) {
      if (event === 'finish') {
        this.finishListener = listener
      }
    },
    status(statusCode) {
      this.statusCode = statusCode
      return this
    },
    json(body) {
      this.body = body
      this.finishListener()
      return this
    },
  }
  const req = {
    method: 'POST',
    originalUrl: '/api/v1/appointments',
    validatedAppointment: {
      doctorId: '507f1f77bcf86cd799439011',
      date: new Date('2099-12-31T00:00:00.000Z'),
      timeSlot: '09:00',
      visitType: 'in-person',
    },
    user: { id: '507f1f77bcf86cd799439012' },
  }

  requestLogger(req, res, () => {})
  await createAppointment(req, res)

  assert.equal(res.statusCode, 201)
  assert.ok(logs.some((line) => line.startsWith('[POST] [/api/v1/appointments] [201]')))
  assert.ok(logs.some((line) => line.startsWith('[REMINDER] start ')))
  assert.equal(logs.some((line) => line.startsWith('[REMINDER] done ')), false)

  await new Promise((resolve) => setTimeout(resolve, 2100))

  const responseLogIndex = logs.findIndex((line) =>
    line.startsWith('[POST] [/api/v1/appointments] [201]'),
  )
  const reminderDoneIndex = logs.findIndex((line) =>
    line.startsWith('[REMINDER] done '),
  )
  assert.ok(responseLogIndex >= 0)
  assert.ok(reminderDoneIndex > responseLogIndex)
})
