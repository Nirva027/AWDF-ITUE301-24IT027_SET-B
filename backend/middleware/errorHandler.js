function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error)
  }

  let status = Number(error.statusCode || error.status) || 500
  let message = status >= 500 ? 'Internal server error.' : error.message
  let errors

  if (error.code === 11000) {
    status = 409
    message = 'A record with that unique value already exists.'
  } else if (error.name === 'ValidationError') {
    status = 400
    message = 'Validation failed.'
    errors = Object.values(error.errors || {}).map(
      (validationError) => validationError.message,
    )
  } else if (error.name === 'CastError') {
    status = 400
    message = `Invalid value for ${error.path}.`
  }

  if (status < 400 || status > 599) {
    status = 500
    message = 'Internal server error.'
  }

  if (status === 500) {
    console.error('Unhandled API error:', error.message)
  }
  const response = { success: false, message }
  if (errors) {
    response.errors = errors
  }
  return res.status(status).json(response)
}

module.exports = errorHandler
