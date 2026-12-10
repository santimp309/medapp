import { describe, it, expect, beforeEach, vi } from 'vitest'
import api from '../src/services/api'

describe('cliente API (interceptores de axios)', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('añade Authorization Bearer cuando hay token', () => {
    // El interceptor de petición enriquece cada salida con el token guardado
    localStorage.setItem('token', 'jwt-demo')

    const handler = api.interceptors.request.handlers[0].fulfilled
    const config = handler({ headers: {} })

    expect(config.headers.Authorization).toBe('Bearer jwt-demo')
  })

  it('no añade Authorization si no hay token', () => {
    // Sin sesión, la petición sale limpia (rutas públicas)
    const handler = api.interceptors.request.handlers[0].fulfilled
    const config = handler({ headers: {} })

    expect(config.headers.Authorization).toBeUndefined()
  })

  it('no añade Authorization si el token está vacío', () => {
    // Un token con cadena vacía no debe incluirse como Bearer
    localStorage.setItem('token', '')

    const handler = api.interceptors.request.handlers[0].fulfilled
    const config = handler({ headers: {} })

    expect(config.headers.Authorization).toBeUndefined()
  })

  it('elimina la sesión completa y avisa ante una respuesta 401', async () => {
    // Sesión caducada: se limpian token y usuario, y la app puede volver a login
    localStorage.setItem('token', 'jwt-demo')
    localStorage.setItem('medapp_user', JSON.stringify({ id: 1, role: 'patient' }))
    const onExpired = vi.fn()
    window.addEventListener('auth:expired', onExpired)

    const onRejected = api.interceptors.response.handlers[0].rejected
    const error = { response: { status: 401 } }
    // La promesa debe rechazarse para que el llamador gestione el error
    await expect(onRejected(error)).rejects.toMatchObject({ response: { status: 401 } })

    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('medapp_user')).toBeNull()
    expect(onExpired).toHaveBeenCalledTimes(1)

    window.removeEventListener('auth:expired', onExpired)
  })

  it('no avisa de sesión expirada si el 401 viene sin token (login fallido)', async () => {
    // Un login con credenciales incorrectas también devuelve 401, pero no hay
    // una sesión previa que caducar.
    const onExpired = vi.fn()
    window.addEventListener('auth:expired', onExpired)

    const onRejected = api.interceptors.response.handlers[0].rejected
    await expect(onRejected({ response: { status: 401 } })).rejects.toBeTruthy()

    expect(onExpired).not.toHaveBeenCalled()

    window.removeEventListener('auth:expired', onExpired)
  })

  it('conserva el token si el error no es 401', async () => {
    // Otros errores (p. ej. 400 de validación) no deben cerrar la sesión
    localStorage.setItem('token', 'jwt-demo')
    const onRejected = api.interceptors.response.handlers[0].rejected

    const error = { response: { status: 400 } }
    await expect(onRejected(error)).rejects.toMatchObject({ response: { status: 400 } })

    expect(localStorage.getItem('token')).toBe('jwt-demo')
  })
})