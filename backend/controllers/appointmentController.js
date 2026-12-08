const { randomBytes } = require('node:crypto')
const mongoose = require('mongoose')
const Appointment = require('../models/Appointment')
const Doctor = require('../models/Doctor')
const appointmentEvents = require('../events/appointmentEvents')

const nonCancelledStatuses = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
]
const nextStatuses = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
}

function createAppointmentNo() {
  return `MS${Date.now()}-${randomBytes(4).toString('hex').toUpperCase()}`
}

async function createAppointment(req, res) {
  const { doctorId, date, timeSlot, visitType } = req.validatedAppointment
  const doctor = await Doctor.findById(doctorId)
  if (!doctor) {
    return res.status(400).json({
      success: false,
      message: 'Doctor does not exist.',
    })
  }
  if (!doctor.isAvailable) {
    return res.status(400).json({
      success: false,
      message: 'This doctor is not currently available.',
    })
  }

  const existingAppointment = await Appointment.findOne({
    doctorId,
    date,
    timeSlot,
    status: { $in: nonCancelledStatuses },
  }).select('_id')
  if (existingAppointment) {
    return res.status(409).json({
      success: false,
      message: 'This doctor already has an appointment at that time.',
    })
  }

  const fee = Math.round(
    doctor.consultationFee * (visitType === 'video' ? 0.8 : 1),
  )
  const appointment = await Appointment.create({
    appointmentNo: createAppointmentNo(),
    patientId: req.user.id,
    doctorId,
    date,
    timeSlot,
    visitType,
    fee,
  })
  await appointment.populate('doctorId', 'name specialization')
  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo,
    doctorName: appointment.doctorId.name,
    date: appointment.date.toISOString(),
    timeSlot: appointment.timeSlot,
  })

  return res.status(201).json({
    success: true,
    appointmentNo: appointment.appointmentNo,
    appointment,
  })
}

async function listMyAppointments(req, res) {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .populate('doctorId', 'name specialization')
    .sort({ date: -1, createdAt: -1 })
    .lean()
  return res.status(200).json(appointments)
}

async function cancelAppointment(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Appointment id must be a valid MongoDB ObjectId.',
    })
  }

  const appointment = await Appointment.findById(req.params.id)
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    })
  }
  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({
      success: false,
      message: 'You can only cancel your own appointments.',
    })
  }
  if (appointment.status !== 'booked') {
    return res.status(400).json({
      success: false,
      message: 'Only booked appointments can be cancelled.',
    })
  }

  appointment.status = 'cancelled'
  await appointment.save()
  await appointment.populate('doctorId', 'name specialization')

  return res.status(200).json({ success: true, appointment })
}

async function advanceAppointmentStatus(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Appointment id must be a valid MongoDB ObjectId.',
    })
  }

  const appointment = await Appointment.findById(req.params.id)
  if (!appointment) {
    return res.status(404).json({
      success: false,
      message: 'Appointment not found.',
    })
  }

  const nextStatus = nextStatuses[appointment.status]
  if (
    !nextStatus ||
    (req.body?.status !== undefined && req.body.status !== nextStatus)
  ) {
    return res.status(400).json({
      success: false,
      message: 'Appointment status must advance to the next allowed status.',
    })
  }

  appointment.status = nextStatus
  await appointment.save()
  await appointment.populate('doctorId', 'name specialization')
  return res.status(200).json({ success: true, appointment })
}

module.exports = {
  createAppointment,
  listMyAppointments,
  cancelAppointment,
  advanceAppointmentStatus,
}
