function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error)
  }

  let status = Number(error.statusCode || error.status) || 500
  let message = status >= 500 ? 'Internal server error.' : error.message

  if (error.code === 11000) {
    status = 409
    message = 'A record with that unique value already exists.'
  } else if (error.name === 'ValidationError' || error.name === 'CastError') {
    status = 400
    message = error.message
  }

  if (status < 400 || status > 599) {
    status = 500
    message = 'Internal server error.'
  }

  if (status === 500) {
    console.error('Unhandled API error:', error.message)
  }
  return res.status(status).json({ success: false, message })
}

module.exports = errorHandler
