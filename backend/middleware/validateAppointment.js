const mongoose = require('mongoose')

const allowedTimeSlots = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
]
const allowedVisitTypes = ['in-person', 'video']

function parseUtcDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return null
  }

  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null
  }
  return date
}

function validateAppointment(req, res, next) {
  const { doctorId, date: dateValue, timeSlot, visitType } = req.body || {}

  if (
    typeof doctorId !== 'string' ||
    !/^[a-f\d]{24}$/i.test(doctorId) ||
    !mongoose.isValidObjectId(doctorId)
  ) {
    return res.status(400).json({
      success: false,
      message: 'doctorId must be a valid MongoDB ObjectId.',
    })
  }

  const date = parseUtcDate(dateValue)
  if (!date) {
    return res.status(400).json({
      success: false,
      message: 'date must be a valid date in YYYY-MM-DD format.',
    })
  }
  const now = new Date()
  const todayUtc = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
  )
  if (date.getTime() < todayUtc) {
    return res.status(400).json({
      success: false,
      message: 'date cannot be in the past.',
    })
  }

  if (!allowedTimeSlots.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: 'timeSlot is not an allowed appointment slot.',
    })
  }
  if (!allowedVisitTypes.includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: 'visitType must be in-person or video.',
    })
  }

  req.validatedAppointment = { doctorId, date, timeSlot, visitType }
  return next()
}

module.exports = validateAppointment
module.exports.allowedTimeSlots = allowedTimeSlots
module.exports.allowedVisitTypes = allowedVisitTypes
