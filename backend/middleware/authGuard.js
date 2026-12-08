const jwt = require('jsonwebtoken')

function authGuard(req, res, next) {
  const authorization = req.get('Authorization') || ''
  const [scheme, token] = authorization.split(' ')

  if (scheme !== 'Bearer' || !token || !process.env.JWT_SECRET) {
    return res.status(401).json({
      success: false,
      message: 'A valid Bearer token is required.',
    })
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ['HS256'],
    })
    if (!payload.id || !payload.role) {
      return res.status(401).json({
        success: false,
        message: 'The token is invalid or expired.',
      })
    }

    req.user = { id: payload.id, role: payload.role }
    return next()
  } catch {
    return res.status(401).json({
      success: false,
      message: 'The token is invalid or expired.',
    })
  }
}

module.exports = authGuard
