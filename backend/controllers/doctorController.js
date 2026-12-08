const mongoose = require('mongoose')
const Doctor = require('../models/Doctor')

async function listDoctors(req, res) {
  const doctors = await Doctor.find({})
    .select('name specialization consultationFee isAvailable')
    .sort({ name: 1 })
    .lean()
  return res.status(200).json(doctors)
}

async function toggleAvailability(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({
      success: false,
      message: 'Doctor id must be a valid MongoDB ObjectId.',
    })
  }

  const doctor = await Doctor.findById(req.params.id)
  if (!doctor) {
    return res.status(404).json({
      success: false,
      message: 'Doctor not found.',
    })
  }

  doctor.isAvailable = !doctor.isAvailable
  await doctor.save()
  return res.status(200).json({
    success: true,
    doctor: {
      _id: doctor._id,
      name: doctor.name,
      specialization: doctor.specialization,
      consultationFee: doctor.consultationFee,
      isAvailable: doctor.isAvailable,
    },
  })
}

module.exports = { listDoctors, toggleAvailability }
