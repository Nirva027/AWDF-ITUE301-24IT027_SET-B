const jwt = require('jsonwebtoken')
const User = require('../models/User')

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
  }
}

async function register(req, res) {
  const { name, email, password, phone } = req.body || {}
  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: 'patient',
  })

  return res.status(201).json({
    success: true,
    user: publicUser(user),
  })
}

async function login(req, res) {
  const { email, password } = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({
      success: false,
      message: 'email and password are required.',
    })
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() })
    .select('+password')
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    })
  }

  const token = jwt.sign(
    { id: user._id.toString(), role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '1h', algorithm: 'HS256' },
  )

  return res.status(200).json({
    success: true,
    token,
    user: publicUser(user),
  })
}

module.exports = { register, login }
