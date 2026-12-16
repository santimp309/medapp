function isDbHealthy(db) {
  db.prepare('SELECT 1').get()
  return true
}

module.exports = { isDbHealthy }
