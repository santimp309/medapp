const appointmentModel = require('../models/appointment.model')
const userModel = require('../models/user.model')
const { isValidDate, isFutureDate, isValidTime, validateReason } = require('../utils/validation')

const STATUS_RESPONSE = {
  confirmed: 'Cita confirmada',
  rejected: 'Cita rechazada',
  cancelled: 'Cita cancelada',
}

function createAppointment(req, res, next) {
  const { doctorId, date, time, reason } = req.body || {}

  try {
    if (!doctorId || !date || !time) {
      return res.status(400).json({ error: 'doctorId, date y time son obligatorios' })
    }

    if (!isValidDate(date)) {
      return res.status(400).json({ error: 'La fecha debe tener formato YYYY-MM-DD' })
    }
    if (!isFutureDate(date)) {
      return res.status(400).json({ error: 'La fecha no puede ser anterior a hoy' })
    }
    if (!isValidTime(time)) {
      return res.status(400).json({ error: 'La hora debe tener formato HH:MM' })
    }

    const reasonValidation = validateReason(reason)
    if (!reasonValidation.valid) {
      return res.status(400).json({ error: reasonValidation.error })
    }

    const doctor = userModel.findById(doctorId)
    if (!doctor || doctor.role !== 'doctor') {
      return res.status(400).json({ error: 'El doctor no existe o no es un médico válido' })
    }

    const appointment = appointmentModel.createAppointment({
      patientId: req.user.id,
      doctorId,
      date,
      time,
      reason: reasonValidation.value,
    })

    return res.status(201).json({ appointment })
  } catch (err) {
    next(err)
  }
}

function listMyAppointments(req, res) {
  const appointments =
    req.user.role === 'patient'
      ? appointmentModel.listForPatient(req.user.id)
      : appointmentModel.listForDoctor(req.user.id)
  return res.json({ appointments })
}

function listPending(req, res) {
  const appointments = appointmentModel.listPendingByDoctor(req.user.id)
  return res.json({ appointments })
}

function cancelAppointment(req, res, next) {
  try {
    const current = appointmentModel.getById(req.params.id)

    if (!current) {
      return res.status(404).json({ error: 'Cita no encontrada' })
    }

    if (Number(current.patient_id) !== Number(req.user.id)) {
      return res.status(403).json({ error: 'No puedes cancelar la cita de otro paciente' })
    }

    if (current.status !== 'pending') {
      return res.status(409).json({ error: 'La cita ya no está pendiente' })
    }

    const appointment = appointmentModel.cancelForPatient(req.params.id, req.user.id)

    if (!appointment) {
      return res.status(409).json({ error: 'La cita ya no está pendiente' })
    }

    return res.json({ appointment, message: STATUS_RESPONSE.cancelled })
  } catch (err) {
    next(err)
  }
}

function updateStatus(status) {
  return (req, res, next) => {
    try {
      const current = appointmentModel.getById(req.params.id)

      if (!current || Number(current.doctor_id) !== Number(req.user.id)) {
        return res.status(404).json({ error: 'Cita no encontrada o sin permisos' })
      }

      if (current.status !== 'pending') {
        return res.status(409).json({ error: 'La cita ya no está pendiente' })
      }

      const appointment = appointmentModel.setStatus(
        req.params.id,
        status,
        req.user.id
      )

      // Salvaguarda ante una carrera entre la comprobación y el UPDATE.
      if (!appointment) {
        return res.status(409).json({ error: 'La cita ya no está pendiente' })
      }

      return res.json({ appointment, message: STATUS_RESPONSE[status] })
    } catch (err) {
      next(err)
    }
  }
}

module.exports = {
  createAppointment,
  listMyAppointments,
  listPending,
  confirm: updateStatus('confirmed'),
  reject: updateStatus('rejected'),
  cancelAppointment,
}