const assert = require('node:assert/strict')
const test = require('node:test')
const Doctor = require('../models/Doctor')
const {
  doctorCache,
  doctorsCacheKey,
} = require('../cache/doctorCache')
const {
  listDoctors,
  toggleAvailability,
} = require('../controllers/doctorController')

function responseSpy() {
  return {
    statusCode: null,
    headers: {},
    body: null,
    set(name, value) {
      this.headers[name] = value
      return this
    },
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

test('doctor list returns MISS then HIT without a second database read', async (t) => {
  const originalFind = Doctor.find
  let databaseReads = 0
  const doctors = [
    {
      _id: '507f1f77bcf86cd799439011',
      name: 'Dr Cache Test',
      specialization: 'Cardiology',
      consultationFee: 500,
      isAvailable: true,
    },
  ]

  t.after(() => {
    Doctor.find = originalFind
    doctorCache.flushAll()
  })

  doctorCache.flushAll()
  Doctor.find = () => ({
    select() {
      return this
    },
    sort() {
      return this
    },
    async lean() {
      databaseReads += 1
      return doctors
    },
  })

  const missResponse = responseSpy()
  await listDoctors({}, missResponse)
  const hitResponse = responseSpy()
  await listDoctors({}, hitResponse)

  assert.equal(missResponse.headers['X-Cache'], 'MISS')
  assert.equal(hitResponse.headers['X-Cache'], 'HIT')
  assert.equal(databaseReads, 1)
  assert.deepEqual(hitResponse.body, doctors)
})

test('toggling doctor availability invalidates the doctor-list cache', async (t) => {
  const originalFindById = Doctor.findById
  const doctor = {
    _id: '507f1f77bcf86cd799439011',
    name: 'Dr Cache Test',
    specialization: 'Cardiology',
    consultationFee: 500,
    isAvailable: true,
    async save() {},
  }

  t.after(() => {
    Doctor.findById = originalFindById
    doctorCache.flushAll()
  })

  doctorCache.set(doctorsCacheKey, [])
  Doctor.findById = async () => doctor

  const res = responseSpy()
  await toggleAvailability(
    { params: { id: doctor._id } },
    res,
  )

  assert.equal(res.statusCode, 200)
  assert.equal(doctor.isAvailable, false)
  assert.equal(doctorCache.has(doctorsCacheKey), false)
})
