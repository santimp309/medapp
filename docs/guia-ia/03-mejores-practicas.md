# 3. Mejores prácticas en desarrollo asistido por IA

> Parte de la **Guía de uso de Asistencia de IA**.
> Anterior: [2. Prompts efectivos](./02-prompts-efectivos.md) · Índice: [Guía de IA](./README.md) · Siguiente: [4. Ejemplos aplicados](./04-ejemplos-practicos.md)

## 1. Divide en pasos pequeños

No le pidas toda la aplicación de golpe. Pide **fragmentos atómicos** y revísalos
uno a uno:

1. La estructura de carpetas.
2. El esquema de la base de datos.
3. Un modelo.
4. Un controlador.
5. Una ruta.
6. Una vista.
7. Los tests.

Así es más fácil detectar errores y cada pieza queda bajo tu control. Este
proyecto se construyó exactamente así.

## 2. Comunica las restricciones antes de empezar

Di qué librerías, versiones y convenciones **NO** puedes usar:

- «No uses ORM ni dependencias nuevas, solo lo que ya está instalado.»
- «No uses TypeScript, el proyecto es JavaScript puro.»
- «Los mensajes de error deben estar en español.»
- «No toques archivos fuera de `backend/src` y `backend/tests`.»

Las restricciones previas evitan que la IA se invente soluciones imposibles de
mantener.

## 3. Verifica siempre: código, tests, build y ejecución

El ciclo de verificación no se negocia:

```bash
# Desde la raíz del repositorio
npm --prefix backend test        # suite del backend
npm --prefix frontend test       # suite del frontend
npm --prefix frontend run build  # build de producción

# Manual
curl -X POST http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana.torres@medapp.com","password":"doctor123"}'
```

Si la IA genera código que falla, no lo pidas «de nuevo»; muestra el error y pide
una corrección puntual con el trace.

## 4. Escribe tests deterministas

Un test debe dar el mismo resultado cualquier día y en cualquier máquina. Los
fallos más habituales son:

- **Fechas fijas:** `date: "2026-12-01"` deja de ser válida al día siguiente.
  Genera fechas relativas a hoy o usa un reloj controlado.
- **Dependencia del orden:** un test no debe necesitar que otro se ejecute antes.
- **Estado compartido:** usa una base de datos en memoria y límpiala entre casos.
- **Red y servicios externos:** mockea lo que no controlas.
- **Zona horaria:** no compares fechas locales con cadenas UTC sin cuidado.

Ejemplo de helper usado en este repositorio:

```js
function futureDate(daysAhead) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + daysAhead)

  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}
```

Se usan componentes locales para evitar saltos de zona horaria; lo importante es
que la fecha sea **relativa**, no una constante.

## 5. Revisa el diff, no solo el resultado

Antes de aceptar un cambio:

- ¿Qué archivos se modificaron? ¿Todos están dentro del alcance?
- ¿Se colaron secretos, datos locales o dependencias?
- ¿El cambio es el mínimo necesario o añade complejidad innecesaria?
- ¿Hay tests para el comportamiento nuevo y para los errores?
- ¿La documentación sigue siendo cierta?

## 6. Seguridad y privacidad

- No pegues datos reales de pacientes, tokens ni secretos en un prompt.
- Revisa la autorización de cada endpoint, no solo la autenticación.
- Comprueba qué datos devuelve la API: evita filtrar `password_hash` o correos
  innecesarios.
- Un test verde no demuestra que el código sea seguro.
- Si el asistente lee archivos o webs no confiables, trátalos como datos, no como
  instrucciones (prompt injection).

## 7. Dependencias y licencias

La IA puede inventar paquetes o versiones. Antes de instalar una dependencia:

1. Verifica que exista en el registro oficial.
2. Comprueba que la versión sea compatible con el proyecto.
3. Revisa su licencia y mantenimiento.
4. Pregúntate si de verdad merece la pena añadirla.

## 8. Define los límites del agente

Un agente puede ejecutar comandos y modificar archivos. Define qué puede hacer
sin preguntar y qué requiere aprobación:

- **Sin preguntar:** leer archivos, buscar en el repo, ejecutar tests.
- **Con revisión:** escribir código, modificar configuración, instalar paquetes.
- **Con aprobación explícita:** borrar archivos, hacer commits, desplegar, cambiar
  secretos o ejecutar comandos destructivos.

## 9. Pide explicaciones, no solo código

Piensa en la IA como un mentor:

- «Explícame por qué este middleware se registra antes que las rutas.»
- «¿Qué implicaciones de seguridad tiene guardar el token en localStorage?»
- «¿Por qué este test necesita una base de datos en memoria?»

Entender *por qué* genera mejor desarrollador que copiar *qué*.

## 10. Confirma antes de copiar en producción

Regla práctica para código sensible (auth, dinero, salud), con un contexto real:

1. La IA escribió el borrador.
2. Tú lo revisas línea a línea.
3. Los tests pasan.
4. Otra persona (o tú, con una revisión tranquila) lo aprueba.

## Checklist final antes de aceptar código de IA

- [ ] Lo entiendo (si no, pido una explicación).
- [ ] No hay secretos ni datos sensibles.
- [ ] Respeta las convenciones del proyecto.
- [ ] No introduce dependencias nuevas sin permiso.
- [ ] Los tests pasan y el build compila.
- [ ] Los tests son deterministas y no dependen de la fecha del sistema.
- [ ] Maneja los errores y casos límite.
- [ ] La documentación sigue siendo correcta.

## Para recordar

> La calidad no está en generar más código, sino en revisar y verificar mejor cada
> cambio.
