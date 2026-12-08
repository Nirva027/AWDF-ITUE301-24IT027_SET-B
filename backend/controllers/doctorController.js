const mongoose = require('mongoose')
const Doctor = require('../models/Doctor')
const { doctorCache, doctorsCacheKey } = require('../cache/doctorCache')

async function listDoctors(req, res) {
  if (doctorCache.has(doctorsCacheKey)) {
    res.set('X-Cache', 'HIT')
    return res.status(200).json(doctorCache.get(doctorsCacheKey))
  }

  const doctors = await Doctor.find({})
    .select('name specialization consultationFee isAvailable')
    .sort({ name: 1 })
    .lean()
  doctorCache.set(doctorsCacheKey, doctors)
  res.set('X-Cache', 'MISS')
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
  doctorCache.del(doctorsCacheKey)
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
