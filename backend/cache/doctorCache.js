const NodeCache = require('node-cache')

const doctorCache = new NodeCache({ stdTTL: 60 })
const doctorsCacheKey = 'doctors:all'

module.exports = { doctorCache, doctorsCacheKey }
