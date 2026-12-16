const request = require('supertest')
const app = require('../src/app')
const healthService = require('../src/services/health.service')

describe('GET /health', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('devuelve 200 y db connected cuando SQLite responde', async () => {
    const res = await request(app).get('/health')

    expect(res.status).toBe(200)
    expect(res.body).toEqual({ status: 'ok', db: 'connected' })
  })

  it('devuelve 503 y db disconnected cuando falla la base de datos', async () => {
    vi.spyOn(healthService, 'isDbHealthy').mockImplementation(() => {
      throw new Error('DB caída')
    })

    const res = await request(app).get('/health')

    expect(res.status).toBe(503)
    expect(res.body).toEqual({ status: 'error', db: 'disconnected' })
  })

  it('mantiene el endpoint existente /api/health', async () => {
    const res = await request(app).get('/api/health')

    expect(res.status).toBe(200)
  })
})
