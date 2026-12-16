const request = require('supertest')
const app = require('../src/app')

/**
 * Genera una fecha futura relativa a hoy.
 *
 * Los tests no deben depender del calendario: una fecha fija como "2026-12-01"
 * termina estando en el pasado y rompe la suite con el paso del tiempo.
 */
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

describe('API de citas médicas', () => {
  let patient
  let doctor
  let firstAppointment

  beforeAll(async () => {
    patient = await registerUser({ name: 'Ana Paciente', email: 'ana@test.com', password: 'secreto123', role: 'patient' })
    doctor = await registerUser({ name: 'Dr. Bueno', email: 'bueno@test.com', password: 'secreto123', role: 'doctor', specialty: 'Cardiología' })
  })

  it('lista los médicos disponibles', async () => {
    const res = await request(app)
      .get('/api/doctors')
      .set('Authorization', `Bearer ${patient.token}`)

    expect(res.status).toBe(200)
    expect(Array.isArray(res.body.doctors)).toBe(true)
    const found = res.body.doctors.find((d) => d.name === 'Dr. Bueno')
    expect(found).toBeTruthy()
    expect(found.specialty).toBe('Cardiología')
  })

  it('el paciente crea una cita', async () => {
    const date = futureDate(10)

    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date, time: '10:30', reason: 'Consulta de rutina' })

    expect(res.status).toBe(201)
    expect(res.body.appointment).toMatchObject({ status: 'pending', date })
    firstAppointment = res.body.appointment
  })

  it('el paciente puede ver sus citas', async () => {
    const res = await request(app)
      .get('/api/appointments/mine')
      .set('Authorization', `Bearer ${patient.token}`)

    expect(res.status).toBe(200)
    expect(res.body.appointments.some((a) => a.id === firstAppointment.id)).toBe(true)
  })

  it('el doctor ve las citas pendientes asignadas a él', async () => {
    const res = await request(app)
      .get('/api/appointments/pending')
      .set('Authorization', `Bearer ${doctor.token}`)

    expect(res.status).toBe(200)
    expect(res.body.appointments.some((a) => a.id === firstAppointment.id)).toBe(true)
  })

  it('el doctor confirma una cita', async () => {
    const res = await request(app)
      .patch(`/api/appointments/${firstAppointment.id}/confirm`)
      .set('Authorization', `Bearer ${doctor.token}`)

    expect(res.status).toBe(200)
    expect(res.body.appointment.status).toBe('confirmed')
  })

  it('el paciente ve el estado confirmada', async () => {
    const res = await request(app)
      .get('/api/appointments/mine')
      .set('Authorization', `Bearer ${patient.token}`)

    expect(res.status).toBe(200)
    const appointment = res.body.appointments.find((a) => a.id === firstAppointment.id)
    expect(appointment.status).toBe('confirmed')
  })

  it('un paciente no puede confirmar citas', async () => {
    const res = await request(app)
      .patch(`/api/appointments/${firstAppointment.id}/confirm`)
      .set('Authorization', `Bearer ${patient.token}`)

    expect(res.status).toBe(403)
  })

  it('rechaza crear cita sin fecha válida', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: '15/10/2026', time: '10:30' })

    expect(res.status).toBe(400)
  })

  it('un doctor no puede crear citas como paciente', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${doctor.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(11), time: '09:00' })

    expect(res.status).toBe(403)
  })

  it('el doctor rechaza una cita', async () => {
    const created = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(12), time: '11:00', reason: 'Revisión' })

    const res = await request(app)
      .patch(`/api/appointments/${created.body.appointment.id}/reject`)
      .set('Authorization', `Bearer ${doctor.token}`)

    expect(res.status).toBe(200)
    expect(res.body.appointment.status).toBe('rejected')
  })

  it('un paciente no puede rechazar citas', async () => {
    const created = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(13), time: '11:30' })

    const res = await request(app)
      .patch(`/api/appointments/${created.body.appointment.id}/reject`)
      .set('Authorization', `Bearer ${patient.token}`)

    expect(res.status).toBe(403)
  })

  it('rechaza crear cita sin doctorId', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ date: futureDate(14), time: '09:00' })

    expect(res.status).toBe(400)
  })

  it('permite crear cita sin motivo (campo opcional)', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(15), time: '09:30' })

    expect(res.status).toBe(201)
    expect(res.body.appointment.reason).toBeNull()
  })

  it('rechaza crear cita con un doctor inexistente', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: 999999, date: futureDate(16), time: '10:00' })

    expect(res.status).toBe(400)
  })

  it('rechaza crear cita con fecha pasada', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: '2020-01-01', time: '10:00' })

    expect(res.status).toBe(400)
  })

  it('rechaza crear cita con hora inválida', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(17), time: '25:00' })

    expect(res.status).toBe(400)
  })

  it('devuelve 404 al confirmar una cita inexistente', async () => {
    const res = await request(app)
      .patch('/api/appointments/999999/confirm')
      .set('Authorization', `Bearer ${doctor.token}`)

    expect(res.status).toBe(404)
  })

  it('devuelve 404 al rechazar una cita inexistente', async () => {
    const res = await request(app)
      .patch('/api/appointments/999999/reject')
      .set('Authorization', `Bearer ${doctor.token}`)

    expect(res.status).toBe(404)
  })

  it('no permite confirmar dos veces la misma cita', async () => {
    const created = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(18), time: '12:00' })

    const id = created.body.appointment.id

    const first = await request(app)
      .patch(`/api/appointments/${id}/confirm`)
      .set('Authorization', `Bearer ${doctor.token}`)

    const second = await request(app)
      .patch(`/api/appointments/${id}/confirm`)
      .set('Authorization', `Bearer ${doctor.token}`)

    expect(first.status).toBe(200)
    expect(second.status).toBe(409)
    expect(second.body.error).toMatch(/pendiente/)
  })

  it('no permite confirmar una cita rechazada', async () => {
    const created = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(19), time: '12:30' })

    const id = created.body.appointment.id

    await request(app)
      .patch(`/api/appointments/${id}/reject`)
      .set('Authorization', `Bearer ${doctor.token}`)

    const res = await request(app)
      .patch(`/api/appointments/${id}/confirm`)
      .set('Authorization', `Bearer ${doctor.token}`)

    expect(res.status).toBe(409)
  })

  it('un doctor no puede decidir citas de otro doctor', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Dr. Ajeno',
      email: 'ajeno@test.com',
      password: 'secreto123',
      role: 'doctor',
      specialty: 'Neurología',
    })

    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ajeno@test.com', password: 'secreto123' })

    const created = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(20), time: '12:00' })

    const res = await request(app)
      .patch(`/api/appointments/${created.body.appointment.id}/confirm`)
      .set('Authorization', `Bearer ${login.body.token}`)

    expect(res.status).toBe(404)
  })

  it('rechaza crear cita sin token', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .send({ doctorId: doctor.user.id, date: futureDate(21), time: '12:30' })

    expect(res.status).toBe(401)
  })

  it('rechaza ver mis citas sin token', async () => {
    const res = await request(app).get('/api/appointments/mine')
    expect(res.status).toBe(401)
  })

  it('un paciente no puede ver citas pendientes', async () => {
    const res = await request(app)
      .get('/api/appointments/pending')
      .set('Authorization', `Bearer ${patient.token}`)

    expect(res.status).toBe(403)
  })

  it('un paciente cancela su propia cita pendiente', async () => {
    const created = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(22), time: '09:00' })

    const res = await request(app)
      .patch(`/api/appointments/${created.body.appointment.id}/cancel`)
      .set('Authorization', `Bearer ${patient.token}`)

    expect(res.status).toBe(200)
    expect(res.body.appointment.status).toBe('cancelled')
  })

  it('un paciente no puede cancelar la cita de otro paciente', async () => {
    const otherPatient = await registerUser({
      name: 'Otro Paciente',
      email: 'otro@test.com',
      password: 'secreto123',
      role: 'patient',
    })

    const created = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(23), time: '09:30' })

    const res = await request(app)
      .patch(`/api/appointments/${created.body.appointment.id}/cancel`)
      .set('Authorization', `Bearer ${otherPatient.token}`)

    expect(res.status).toBe(403)
  })

  it('devuelve 404 al cancelar una cita inexistente', async () => {
    const res = await request(app)
      .patch('/api/appointments/999999/cancel')
      .set('Authorization', `Bearer ${patient.token}`)

    expect(res.status).toBe(404)
  })

  it('devuelve 409 al cancelar una cita ya decidida', async () => {
    const created = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(24), time: '10:00' })

    await request(app)
      .patch(`/api/appointments/${created.body.appointment.id}/confirm`)
      .set('Authorization', `Bearer ${doctor.token}`)

    const res = await request(app)
      .patch(`/api/appointments/${created.body.appointment.id}/cancel`)
      .set('Authorization', `Bearer ${patient.token}`)

    expect(res.status).toBe(409)
  })

  it('un doctor no puede cancelar citas como paciente', async () => {
    const res = await request(app)
      .patch(`/api/appointments/${firstAppointment.id}/cancel`)
      .set('Authorization', `Bearer ${doctor.token}`)

    expect(res.status).toBe(403)
  })

  it('rechaza un motivo vacío', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(25), time: '09:00', reason: '' })

    expect(res.status).toBe(400)
  })

  it('rechaza un motivo de solo espacios', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({ doctorId: doctor.user.id, date: futureDate(26), time: '09:00', reason: '   ' })

    expect(res.status).toBe(400)
  })

  it('rechaza un motivo de más de 500 caracteres', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({
        doctorId: doctor.user.id,
        date: futureDate(27),
        time: '09:00',
        reason: 'a'.repeat(501),
      })

    expect(res.status).toBe(400)
  })

  it('rechaza un motivo con etiquetas script', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({
        doctorId: doctor.user.id,
        date: futureDate(28),
        time: '09:00',
        reason: '<script>alert(1)</script>',
      })

    expect(res.status).toBe(400)
  })

  it('rechaza un motivo con otras etiquetas HTML', async () => {
    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({
        doctorId: doctor.user.id,
        date: futureDate(29),
        time: '09:00',
        reason: '<img src=x onerror=alert(1)>',
      })

    expect(res.status).toBe(400)
  })

  it('acepta un motivo de 500 caracteres y lo recorta', async () => {
    const reason = 'a'.repeat(500)

    const res = await request(app)
      .post('/api/appointments')
      .set('Authorization', `Bearer ${patient.token}`)
      .send({
        doctorId: doctor.user.id,
        date: futureDate(30),
        time: '09:00',
        reason: `  ${reason}  `,
      })

    expect(res.status).toBe(201)
    expect(res.body.appointment.reason).toBe(reason)
  })
})
