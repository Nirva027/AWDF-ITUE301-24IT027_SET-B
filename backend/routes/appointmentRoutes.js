const express = require('express')
const asyncHandler = require('../middleware/asyncHandler')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')
const validateAppointment = require('../middleware/validateAppointment')
const {
  createAppointment,
  listMyAppointments,
  cancelAppointment,
  advanceAppointmentStatus,
} = require('../controllers/appointmentController')

const router = express.Router()

router.post(
  '/',
  authGuard,
  authorize('patient'),
  validateAppointment,
  asyncHandler(createAppointment),
)
router.get(
  '/my',
  authGuard,
  authorize('patient'),
  asyncHandler(listMyAppointments),
)
router.patch(
  '/:id/cancel',
  authGuard,
  asyncHandler(cancelAppointment),
)
router.patch(
  '/:id/status',
  authGuard,
  authorize('doctor'),
  asyncHandler(advanceAppointmentStatus),
)

module.exports = router
