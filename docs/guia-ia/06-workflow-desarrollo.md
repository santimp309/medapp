# 6. Workflow de desarrollo asistido por IA

> Parte de la **Guía de uso de Asistencia de IA**.
> Anterior: [5. Errores comunes](./05-errores-comunes.md) · Índice: [Guía de IA](./README.md) · Siguiente: [7. Glosario](./07-glosario.md)

## Ciclo sugerido en 6 fases

```text
0. CRITERIOS  → define qué debe pasar y cómo se verifica
1. PLANIFICA  → pide un plan, pero decide tú
2. ESQUELETO  → genera la estructura base
3. ITERA      → feature por feature
4. VERIFICA   → tests + build + revisión del diff
5. SEGURIDAD  → autorización, privacidad y errores
6. DOCUMENTA  → actualiza docs, commit y PR
```

## Fase 0 · Define los criterios de aceptación

Antes de pedir código, escribe qué debe ocurrir y cómo se comprobará. Ejemplo:

- Un paciente puede crear una cita con fecha futura.
- Un doctor solo puede confirmar citas pendientes asignadas a él.
- Confirmar dos veces la misma cita devuelve 409.
- Los tests pasan sin depender de la fecha del sistema.

Sin criterios verificables no hay forma de saber si la IA acertó.

## Fase 1 · Planifica (pide consejo, no la solución)

> «Voy a construir una app de citas médicas con login. ¿Qué riesgos veo si el
> paciente no pudiera reasignar cita? ¿Qué estructura de BD sugieres para
> considerar citas semanales futuras?»

La IA aporta panorama; tú eliges el diseño. Pide un plan con archivos, riesgos y
tests antes de permitir cambios.

## Fase 2 · Esqueleto

> «Propón la estructura raíz de un monorepo Vue 3 + Express con Docker y CI.
> Solo carpetas y package.json, sin lógica.»

Revisa el resultado, ajústalo a tu gusto y después pasa a la implementación.

## Fase 3 · Itera (el corazón del proceso)

Regla *one-feature-at-a-time*:

```text
1. autenticación
2. listado de médicos
3. crear cita
4. confirmar/rechazar cita
5. panel del paciente
6. panel del médico
```

Para cada feature: prompt → revisión → ajuste (1-3 iteraciones) → tests → siguiente.

## Fase 4 · Verifica

No avances a la siguiente feature sin verificar la anterior:

```bash
# Desde la raíz del repositorio
npm --prefix backend test
npm --prefix frontend test
npm --prefix frontend run build
```

Si algo falla, pide a la IA que corrija *solo eso* aportando el trace. Si un test
falla por una fecha fija, el problema es del test, no del código de producción.

## Fase 5 · Revisa seguridad y privacidad

Comprueba al menos:

- Autorización por rol en cada endpoint.
- Validación de entrada y tipos.
- Transiciones de estado permitidas.
- Datos personales que devuelve la API.
- Secretos y valores por defecto.
- Dependencias nuevas.
- Tests negativos para 401, 403, 404 y 409.

## Fase 6 · Documenta y cierra

> «Redacta la sección de instalación del README a partir de este docker-compose,
> en español, para quien nunca lo ha usado.»

La IA acelera la documentación, pero tú verificas que los comandos funcionen
(porque de hecho los probaste en la fase 4). Revisa el diff final y haz un commit
con un mensaje claro.

## Roles del humano y de la IA

| Tarea | Lo hace bien… | Comentario |
|-------|---------------|------------|
| Requisitos y límites | 👤 Humano | Innegociable |
| Elección de stack | 👤 Humano | La IA sugiere, tú decides |
| Código repetitivo/boilerplate | 🤖 IA | Esquemas, CRUD, validaciones |
| Reglas de negocio | 👤 Humano | La IA no conoce tu dominio |
| Tests de regresión | 🤖 IA + 👤 | La IA genera, tú defines los casos |
| Revisión de seguridad | 👤 Humano | Persistente |
| Explicar conceptos | 🤖 IA | Excelente tutor |
| Decisión final | 👤 Humano | Siempre |

## Cómo se aplicó en MedApp (caso real)

1. **Criterios:** roles patient/doctor, cita pendiente → confirmada/rechazada,
   fecha no pasada y decisión única.
2. **Planificación:** Vue 3 + Express + SQLite + guía de IA como contenido.
3. **Esqueleto:** estructura monorepo con `frontend/`, `backend/`, `docs/`,
   `docker/` y `.github/`.
4. **Iteración backend:** auth → médicos → citas → control de rol → tests →
   refactor de validaciones a `utils/`.
5. **Iteración frontend:** api.js + store → router → vistas → componentes.
6. **Verificación:** suites de backend y frontend, build de Vite y comprobación de
   enlaces de documentación.
7. **Documentación:** esta guía, el README y la API, verificando los comandos.

## Tu propia práctica guiada

Toma una mini-tarea de MedApp (por ejemplo, «añadir una cita cancelable por el
paciente») y ejecuta el ciclo completo tú solo:

1. **Criterios:** el paciente puede cancelar su propia cita pendiente; no puede
   cancelar la de otro; cancelar dos veces devuelve 409.
2. Pide un plan de cambios a la IA.
3. Pide solo la ruta `PATCH /:id/cancel` con validaciones.
4. Añade tests para: cancelación correcta, cita ajena (404), doble cancelación
   (409) y cita ya confirmada (409).
5. Ejecuta los tests y el build.
6. Actualiza `docs/api.md` y la matriz de `docs/plan-pruebas.md`.

## Definition of Done para un cambio asistido por IA

- [ ] Entiendo el código y el motivo del cambio.
- [ ] El diff se limita al alcance pedido.
- [ ] Los tests cubren el comportamiento nuevo y los errores.
- [ ] Los tests son deterministas.
- [ ] El build compila.
- [ ] No hay secretos ni datos personales.
- [ ] La autorización y las transiciones de estado son correctas.
- [ ] La documentación está actualizada.
- [ ] Revisé el diff antes del commit.

## Para recordar

> El workflow importa más que el modelo: un ciclo disciplinado convierte una buena
> sugerencia en un cambio seguro.
