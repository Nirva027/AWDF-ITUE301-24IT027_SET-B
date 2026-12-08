const mongoose = require('mongoose')

const doctorSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    specialization: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    consultationFee: {
      type: Number,
      required: true,
      min: 0,
      max: 1000000,
    },
    isAvailable: {
      type: Boolean,
      required: true,
      default: true,
    },
  },
  { timestamps: true, collection: 'Doctor' },
)

module.exports = mongoose.model('Doctor', doctorSchema, 'Doctor')
