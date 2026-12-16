const request = require('supertest')
const jwt = require('jsonwebtoken')
const app = require('../src/app')

function futureDate(daysAhead) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + daysAhead)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

async function registerUser(data) {
  const res = await request(app).post('/api/auth/register').send(data)
  return res.body
}

describe('Seguridad', () => {
  let patientA
  let patientB
  let doctor
  let appointmentB

  beforeAll(async () => {
    patientA = await registerUser({
      name: 'Paciente A',
      email: 'seguridad-a@test.com',
      password: 'secreto123',
      role: 'patient',
    })
    patientB = await registerUser({
      name: 'Paciente B',
      email: 'seguridad-b@test.com',
      password: 'secreto123',
      role: 'patient',
    })
    doctor = await registerUser({
      name: 'Doctor Seguridad',
      email: 'seguridad-doctor@test.com',
      password: 'secreto123',
      role: 'doctor',
      specialty: 'Medicina General',
    })

    const created = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patientB.token}`)
      .send({
        doctorId: doctor.user.id,
        date: futureDate(10),
        time: '10:00',
        reason: 'Consulta de control',
      })

    appointmentB = created.body.appointment
  })

  describe('SE-01 Autenticación', () => {
    it('rechaza con 401 una ruta protegida sin token', async () => {
      const res = await request(app).get('/api/appointments/mine')

      expect(res.status).toBe(401)
    })

    it('rechaza con 401 un token expirado', async () => {
      const expiredToken = jwt.sign(
        {
          sub: patientA.user.id,
          role: 'patient',
          exp: Math.floor(Date.now() / 1000) - 60,
        },
        process.env.JWT_SECRET,
        { algorithm: 'HS256' }
      )

      const res = await request(app)
        .get('/api/appointments/mine')
        .set('Authorization', `Bearer ${expiredToken}`)

      expect(res.status).toBe(401)
    })

    it('rechaza con 401 un token alterado', async () => {
      const res = await request(app)
        .get('/api/appointments/mine')
        .set('Authorization', `Bearer ${patientA.token}x`)

      expect(res.status).toBe(401)
    })
  })

  describe('SE-02 Anti-IDOR / RBAC', () => {
    it('un paciente no puede cancelar la cita de otro paciente', async () => {
      const res = await request(app)
        .patch(`/api/appointments/${appointmentB.id}/cancel`)
        .set('Authorization', `Bearer ${patientA.token}`)

      expect(res.status).toBe(403)
    })

    it('un patient no puede confirmar una cita', async () => {
      const res = await request(app)
        .patch(`/api/appointments/${appointmentB.id}/confirm`)
        .set('Authorization', `Bearer ${patientB.token}`)

      expect(res.status).toBe(403)
    })
  })

  describe('SE-03 Inyección SQL y XSS', () => {
    it('rechaza una inyección SQL en el login sin devolver 200 ni 500', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: "' OR '1'='1", password: "' OR '1'='1" })

      expect([400, 401]).toContain(res.status)
      expect(res.status).not.toBe(200)
      expect(res.status).not.toBe(500)
    })

    it('rechaza con 400 un motivo con etiquetas script', async () => {
      const res = await request(app)
        .post('/api/appointments')
        .set('Authorization', `Bearer ${patientA.token}`)
        .send({
          doctorId: doctor.user.id,
          date: futureDate(11),
          time: '11:00',
          reason: '<script>alert(1)</script>',
        })

      expect(res.status).toBe(400)
    })
  })

  describe('SE-04 Cabeceras seguras', () => {
    it('incluye la cabecera x-content-type-options de helmet', async () => {
      const res = await request(app).get('/api/health')

      expect(res.headers['x-content-type-options']).toBe('nosniff')
    })
  })
})
