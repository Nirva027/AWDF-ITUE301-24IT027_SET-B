const path = require('node:path')
const dotenv = require('dotenv')

dotenv.config({ path: path.resolve(__dirname, '../.env') })

const mongoose = require('mongoose')
const app = require('./app')
require('./listeners/reminderListener')
const User = require('./models/User')
const Doctor = require('./models/Doctor')
const Appointment = require('./models/Appointment')

async function startServer() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error('MONGO_URI and JWT_SECRET must be set in the root .env file.')
  }

  await mongoose.connect(process.env.MONGO_URI)
  await Promise.all([User.init(), Doctor.init(), Appointment.init()])

  const port = Number(process.env.PORT) || 5000
  app.listen(port, () => {
    console.log(`MediSlot API listening on port ${port}`)
  })
}

startServer().catch(async (error) => {
  console.error('Unable to start MediSlot API:', error.message)
  await mongoose.disconnect()
  process.exitCode = 1
})
