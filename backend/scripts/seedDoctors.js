const path = require('node:path')
const dotenv = require('dotenv')

dotenv.config({ path: path.resolve(__dirname, '../../.env') })

const mongoose = require('mongoose')
const Doctor = require('../models/Doctor')

const doctors = [
  {
    name: 'Dr Asha Patel',
    specialization: 'Cardiology',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr Rohan Shah',
    specialization: 'Dermatology',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr Meera Desai',
    specialization: 'Pediatrics',
    consultationFee: 500,
    isAvailable: false,
  },
]

async function seedDoctors() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI must be set in the root .env file.')
  }

  await mongoose.connect(process.env.MONGO_URI)
  await Doctor.init()

  for (const doctor of doctors) {
    await Doctor.updateOne(
      { name: doctor.name },
      { $set: doctor },
      { upsert: true, runValidators: true },
    )
  }

  console.log(`Seeded ${doctors.length} doctors.`)
}

seedDoctors()
  .catch((error) => {
    console.error('Unable to seed doctors:', error.message)
    process.exitCode = 1
  })
  .finally(async () => {
    await mongoose.disconnect()
  })
