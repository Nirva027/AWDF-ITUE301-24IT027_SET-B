const mongoose = require('mongoose')
const { allowedTimeSlots } = require('../middleware/validateAppointment')

const appointmentSchema = new mongoose.Schema(
  {
    appointmentNo: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^MS\d{13}-[A-F\d]{8}$/,
    },
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
    },
    date: {
      type: Date,
      required: true,
    },
    timeSlot: {
      type: String,
      required: true,
      enum: allowedTimeSlots,
    },
    visitType: {
      type: String,
      required: true,
      enum: ['in-person', 'video'],
      default: 'in-person',
    },
    fee: {
      type: Number,
      required: true,
      min: 0,
      max: 1000000,
    },
    status: {
      type: String,
      required: true,
      enum: ['booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'],
      default: 'booked',
    },
  },
  { timestamps: true, collection: 'Appointment' },
)

appointmentSchema.index(
  { doctorId: 1, date: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['booked', 'checked-in', 'in-consultation', 'completed'] },
    },
  },
)
appointmentSchema.index({ patientId: 1, date: -1 })

module.exports = mongoose.model('Appointment', appointmentSchema, 'Appointment')
