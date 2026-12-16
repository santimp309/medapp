const { Router } = require('express')
const { rateLimit } = require('express-rate-limit')
const { register, login, me } = require('../controllers/auth.controller')
const { authenticate } = require('../middleware/auth')

const router = Router()

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skip: () => process.env.NODE_ENV === 'test',
  message: { error: 'Demasiados intentos. Inténtalo de nuevo más tarde.' },
})

router.post('/register', authLimiter, register)
router.post('/login', authLimiter, login)
router.get('/me', authenticate, me)

module.exports = router