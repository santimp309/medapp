const { db } = require('../db')
const healthService = require('../services/health.service')

function checkHealth(req, res) {
  try {
    healthService.isDbHealthy(db)
    return res.status(200).json({ status: 'ok', db: 'connected' })
  } catch {
    return res.status(503).json({ status: 'error', db: 'disconnected' })
  }
}

module.exports = { checkHealth }
