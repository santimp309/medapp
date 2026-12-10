# 4. Ejemplos prácticos aplicados a este proyecto

> Parte de la **Guía de uso de Asistencia de IA**.
> Anterior: [3. Mejores prácticas](./03-mejores-practicas.md) · Índice: [Guía de IA](./README.md) · Siguiente: [5. Errores comunes](./05-errores-comunes.md)

¿Qué le habríamos pedido a una IA para construir MedApp? Aquí tienes prompts
reales enlazados con cada parte del código que ya existe en el repositorio.

Cada ejemplo sigue la misma estructura: **prompt → resultado → cómo verificarlo**.

## 4.1 Prompt → Estructura de carpetas

> «Actúa como arquitecto de software. Propón la estructura de directorios para
> una aplicación de citas médicas monorepo: frontend Vue 3 + backend Node.js/
> Express con SQLite. Incluye Docker, CI/CD (GitHub Actions), tests (Vitest) y
> documentación en docs/. No crees la implementación, solo la estructura y una
> breve explicación de cada carpeta.»

**Resultado en este repo:** la estructura raíz (`frontend/`, `backend/`, `docs/`,
`docker/`, `.github/`).

**Verificación:** cada carpeta debe tener una responsabilidad clara y no debe
haber lógica duplicada entre frontend y backend.

## 4.2 Prompt → Migración SQL inicial

> «Dado este esquema de proyecto (link o pega la descripción), escribe una
> migración SQLite con CREATE TABLE IF NOT EXISTS para: una tabla users con role
> CHECK('patient','doctor'), una columna specialty solo para médicos, y una tabla
> appointments con patient_id y doctor_id como claves foráneas, status con CHECK
> pending/confirmed/rejected/cancelled y created_at con datetime('now'). Nombres
> de columnas en snake_case.»

**Resultado:** [`backend/src/db/migrations.js`](../../backend/src/db/migrations.js).

**Verificación:** prueba a insertar un rol y un estado inválidos; SQLite debe
rechazarlos.

## 4.3 Prompt → Seed de médicos demo

> «Crea un archivo seed para SQLite que inserte 4 médicos de ejemplo (nombres,
> emails, especialidades) con bcrypt para la contraseña "doctor123", solo si la
> tabla users no tiene médicos todavía. Usa better-sqlite3 con prepare/run.»

**Resultado:** [`backend/src/db/seed.js`](../../backend/src/db/seed.js).

**Verificación:** arranca el backend con una base de datos nueva y comprueba que
aparecen los cuatro médicos; reinicia y comprueba que no se duplican.

## 4.4 Prompt → Registro y login

> «Implementa en Express: POST /api/auth/register validando name, email,
> password (mínimo 6 caracteres), role (patient|doctor) y specialty obligatoria
> si role es doctor. Encripta con bcrypt. POST /api/auth/login devuelve un JWT con
> sub, email y role. Responde solo el token y un objeto user sin password_hash.
> Errores en español.»

**Resultado:** [`backend/src/controllers/auth.controller.js`](../../backend/src/controllers/auth.controller.js)
y [`backend/src/services/user.service.js`](../../backend/src/services/user.service.js).

**Verificación:** pide `/api/auth/me` con el token y comprueba que la respuesta no
incluye `password_hash`; prueba email duplicado y rol inválido.

## 4.5 Prompt → Middleware de autenticación y autorización

> «Crea dos middlewares en un archivo auth.js: authenticate() que lea el header
> Authorization Bearer, verifique con jsonwebtoken y ponga req.user; y
> authorize(...roles) que compruebe el rol y responda 403 si no coincide.
> CommonJS, comentarios mínimos.»

**Resultado:** [`backend/src/middleware/auth.js`](../../backend/src/middleware/auth.js).

**Verificación:** los tests deben cubrir token válido, ausente, manipulado,
expirado, rol permitido y rol denegado.

## 4.6 Prompt → Flujo de citas

> «Añade al backend: POST /api/appointments (solo patient) con doctorId, date
> (YYYY-MM-DD), time (HH:MM) y razón; validar fecha y hora con regex. GET
> /api/appointments/mine para ver citas propias. GET /api/appointments/pending
> para que un doctor vea las suyas. PATCH /:id/confirm y /:id/reject solo doctor,
> solo sobre citas pending asignadas a él. Si la cita ya no está pendiente,
> devuelve 409. La fecha no puede ser anterior a hoy: devuelve 400 si lo es.»

**Resultado:** [`backend/src/controllers/appointments.controller.js`](../../backend/src/controllers/appointments.controller.js),
[`backend/src/models/appointment.model.js`](../../backend/src/models/appointment.model.js)
y las validaciones de fecha/hora en [`backend/src/utils/validation.js`](../../backend/src/utils/validation.js)
(`isValidDate`, `isFutureDate`, `isValidTime`).

**Verificación:** confirma una cita dos veces y comprueba que la segunda devuelve
409; intenta confirmar una cita rechazada y comprueba que también falla.

## 4.7 Prompt → Endpoint de lista de médicos

> «Crea GET /api/doctors que devuelva { doctors: [{id, name, specialty}] } solo
> de usuarios role='doctor' ordenados por nombre. Requiere autenticación.»

**Resultado:** [`backend/src/routes/doctors.routes.js`](../../backend/src/routes/doctors.routes.js)
y [`backend/src/controllers/doctors.controller.js`](../../backend/src/controllers/doctors.controller.js).

**Verificación:** llama sin token (401) y con token (200, solo médicos, ordenados).

## 4.8 Prompt → Tests del backend

> «Escribe tests con Vitest + Supertest para una API Express que usa better-sqlite3
> con DB_FILE=:memory:. Cubre: registro válido, email duplicado (409), login
> válido/inválido, /me con y sin token, crear cita, ver mis citas, doctor ve
> pendientes, doctor confirma, paciente no puede confirmar (403), doble
> confirmación (409). Usa globals y un setup file que configure el entorno.
> Genera fechas futuras relativas a hoy, no fechas fijas.»

**Resultado:** [`backend/tests/auth.test.js`](../../backend/tests/auth.test.js),
[`backend/tests/appointments.test.js`](../../backend/tests/appointments.test.js)
y [`backend/tests/doctors.test.js`](../../backend/tests/doctors.test.js) (integración),
más las suites unitarias [`backend/tests/validation.test.js`](../../backend/tests/validation.test.js),
[`backend/tests/middleware.auth.test.js`](../../backend/tests/middleware.auth.test.js)
y [`backend/tests/user.service.test.js`](../../backend/tests/user.service.test.js).

**Verificación:** ejecuta `npm --prefix backend test` y comprueba que la suite pasa
hoy y dentro de un año. Si un test usa una fecha fija, no es determinista.

## 4.9 Prompt → Cliente API del frontend

> «Crea un cliente Axios para Vue 3 con baseURL de VITE_API_URL o '/api', un
> interceptor de request que añada el header Authorization Bearer desde
> localStorage, y un interceptor de response que, ante un 401, elimine el token
> y el usuario persistido y avise a la aplicación para volver a login.»

**Resultado:** [`frontend/src/services/api.js`](../../frontend/src/services/api.js)
y el listener de sesión expirada en [`frontend/src/App.vue`](../../frontend/src/App.vue).

**Verificación:** simula un 401 con una sesión guardada y comprueba que el
`localStorage` queda limpio y que la app navega a login.

## 4.10 Prompt → Store de autenticación con Pinia

> «Crea un store Pinia useAuthStore con estado user (cargado desde localStorage),
> getters isAuthenticated/isDoctor/isPatient, y acciones login, register,
> fetchMe, logout. login/register llaman a la API, guardan el token en
> localStorage y el usuario serializado.»

**Resultado:** [`frontend/src/stores/auth.js`](../../frontend/src/stores/auth.js).

**Verificación:** recarga la página y comprueba que la sesión se restaura; cierra
sesión y comprueba que token y usuario desaparecen.

## 4.11 Prompt → Vistas del paciente y del médico

> «Crea dos vistas Vue 3. Una de paciente: formulario para pedir cita (select de
> médicos y fecha/hora/motivo) y lista de sus citas con badge de estado. Una de
> médico: listado de solicitudes pendientes con botones Confirmar/Rechazar y un
> contador de pendientes/confirmadas/rechazadas. Usa `<script setup>`.»

**Resultado:** [`frontend/src/views/DashboardPatient.vue`](../../frontend/src/views/DashboardPatient.vue)
y [`frontend/src/views/DashboardDoctor.vue`](../../frontend/src/views/DashboardDoctor.vue).

**Verificación:** prueba el flujo completo con dos cuentas: paciente crea,
médico confirma, paciente ve el estado actualizado.

## 4.12 Prompt → Refactor de validaciones y regla de negocio

> «Mueve la validación de fecha y hora del controlador de citas a un módulo
> `backend/src/utils/validation.js` con funciones isValidDate, isValidTime e
> isFutureDate. Añade la regla de negocio "una cita no puede tener fecha
> anterior a hoy" (devuelve 400) y escribe tests unitarios para cada caso:
> formato, fecha inexistente en el calendario, pasada y hora fuera de rango.»

**Resultado:** [`backend/src/utils/validation.js`](../../backend/src/utils/validation.js)
y [`backend/tests/validation.test.js`](../../backend/tests/validation.test.js).

**Verificación:** ejecuta la suite de validaciones y añade un caso para una fecha
inexistente como `2026-04-31`.

## 4.13 Prompt → Docker reproducible

> «Revisa estos Dockerfiles y añade un `.dockerignore` que excluya node_modules,
> dist, .env, bases de datos locales y logs. El objetivo es que la imagen no
> copie artefactos del host ni secretos, y que better-sqlite3 se compile dentro
> del contenedor.»

**Resultado:** [`.dockerignore`](../../.dockerignore), [`docker/Dockerfile.backend`](../../docker/Dockerfile.backend)
y [`docker/Dockerfile.frontend`](../../docker/Dockerfile.frontend).

**Verificación:** construye la imagen en una copia limpia del repo y comprueba
que no hay `node_modules` ni `.env` del host dentro del contexto.

## 4.14 Prompt → Tests deterministas

> «Revisa esta suite de tests. Detecta cualquier fecha fija, dependencia del orden
> de ejecución, estado compartido o dependencia de red. Propón cambios mínimos
> para que los tests sean deterministas y añade un helper de fechas relativas.»

**Resultado:** [`backend/tests/appointments.test.js`](../../backend/tests/appointments.test.js)
usa `futureDate(daysAhead)` en lugar de fechas fijas.

**Verificación:** ejecuta la suite hoy y simula otra fecha con el reloj del
sistema; debe seguir pasando.

## 4.15 Prompt → Revisión de seguridad

> «Revisa este endpoint de salud: autorización por rol, validación de entrada,
> fuga de datos personales, manejo de errores y transiciones de estado. Propón
> tests negativos para cada riesgo y señala solo problemas reales.»

**Resultado esperado:** una lista de riesgos con archivo, línea y test propuesto.
No aceptes una revisión genérica: pide referencias concretas al código.

**Verificación:** cada riesgo debe tener un test que falle antes del arreglo y
pase después.

## Cómo leer el resultado

Cada prompt anterior no generó el archivo perfecto a la primera: requirió 1-3
iteraciones de ajuste (por ejemplo, «los errores en español», «no devuelvas
password_hash», «usa CHECK en SQL, no validación del modelo»). Esa iteración es
parte natural del proceso.

Un caso real ocurrió en `GuiaIAView.vue`: la vista usaba `computed()` en la
plantilla pero el import inicial solo traía `ref`, así que la página no se
renderizaba. La corrección fue una línea —`import { ref, computed } from 'vue'`—,
típico de un error común del capítulo 5: código que parece completo pero rompe al
ejecutarse. Además, ahora la vista tiene sus propios tests para que no vuelva a
pasar.

## Para recordar

> Cada prompt debe terminar con una forma concreta de verificar que el resultado
> es correcto.
