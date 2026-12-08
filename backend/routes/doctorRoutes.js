const express = require('express')
const asyncHandler = require('../middleware/asyncHandler')
const authGuard = require('../middleware/authGuard')
const authorize = require('../middleware/authorize')
const {
  listDoctors,
  toggleAvailability,
} = require('../controllers/doctorController')

const router = express.Router()

router.get('/', asyncHandler(listDoctors))
router.patch(
  '/:id',
  authGuard,
  authorize('doctor'),
  asyncHandler(toggleAvailability),
)

module.exports = router
