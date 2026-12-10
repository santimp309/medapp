# 5. Errores comunes y cómo evitarlos

> Parte de la **Guía de uso de Asistencia de IA**.
> Anterior: [4. Ejemplos aplicados](./04-ejemplos-practicos.md) · Índice: [Guía de IA](./README.md) · Siguiente: [6. Workflow](./06-workflow-desarrollo.md)

## Error 1: Órdenes genéricas sin contexto

**Qué pasa:** «Haz una app de citas médicas» produce respuestas de libro, inútiles
para tu proyecto real.

**Cómo evitarlo:** aporta contexto. Kit mínimo útil:

```text
Stack: Vue 3 + Node.js/Express + better-sqlite3 (CommonJS).
Este es un monorepo con backend/ y frontend/.
Restricciones: sin ORM, español en los mensajes, no añadas dependencias sin
preguntar.
Criterio de aceptación: un paciente crea una cita y un doctor la confirma.
```

## Error 2: Copiar y pegar a ciegas

**Qué pasa:** el código parece funcionar, pero tiene bugs sutiles, vulnerabilidades
o hace una cosa distinta de la que crees.

**Cómo evitarlo:** la regla *«todo output de IA es un borrador»*. Compila, ejecuta
tests y explica en voz alta qué hace cada bloque antes de integrarlo.

## Error 3: No especificar el formato del módulo

**Qué pasa:** el backend del proyecto es CommonJS (`require`), pero la IA genera
`import` de ESModules y rompe el arranque.

**Cómo evitarlo:** decláralo siempre:

> «Usa CommonJS (require/module.exports). El package.json del backend tiene
> "type": "commonjs".»

## Error 4: Vagos «arregla esto» / «no funciona»

**Qué pasa:** sin el mensaje de error y sin el código, la IA adivina y suele errar.

**Cómo evitarlo:** adjunta los tres datos:

1. Qué esperabas (respuesta esperada).
2. Qué ocurre (comportamiento real + trace/log).
3. Código mínimo que lo reproduce.

```text
Al llamar a PATCH /api/appointments/:id/confirm con rol doctor obtengo 401.
Esperaba 200. El header que envío es Authorization: Bearer <token>. Este es el
middleware y esta la ruta: …
```

## Error 5: Abandonar la revisión de seguridad

**Qué pasa:** la IA puede sugerir `JWT_SECRET` en el código, devolver
`password_hash` en respuestas o ignorar el control de roles.

**Cómo evitarlo:** inclúyelo en cada prompt para código sensible:

> «No muestres secretos. Nunca devuelvas password_hash. Comprueba el rol antes
> de permitir la acción.»

En este proyecto lo controlamos así:
[`middleware/auth.js`](../../backend/src/middleware/auth.js) (autorización),
[`auth.controller.js`](../../backend/src/controllers/auth.controller.js) (`publicUser`
omite el hash) y [`.env.example`](../../backend/.env.example) (secreto no
versionado).

## Error 6: Pedir todo a la vez y perder el control

**Qué pasa:** un mega-prompt «construye la app completa» genera una avalancha de
archivos imposible de revisar y difícil de depurar.

**Cómo evitarlo:** una cosa a la vez. Feature por feature, archivo por archivo, con
tests cada pocas unidades.

## Error 7: Confiar en el «commit» automático de la IA

**Qué pasa:** la IA sugiere `git add . && git commit` con mensajes genéricos y se
commitean secretos, `node_modules` o datos locales.

**Cómo evitarlo:** revisa siempre `git status` y `git diff` antes de commitear,
usa `.gitignore` (ya incluido aquí) y nunca subas `.env`.

## Error 8: No validar la lógica de negocio real

**Qué pasa:** la IA implementa técnicamente el código, pero ignora reglas del
dominio: un paciente no confirma citas, un doctor no decide citas de otro, una
cita ya decidida no se vuelve a decidir o no debería haber horarios duplicados.

**Cómo evitarlo:** escribe tú las reglas de negocio en el prompt y valida con los
tests. En MedApp, «solo patient crea citas», «solo doctor confirma» y «solo se
deciden citas pending» son reglas de negocio que no vinieron de la IA: vienen del
diseño humano.

## Error 9: Fechas fijas en los tests

**Qué pasa:** un test crea una cita con `date: "2026-12-01"`. Cuando llega el
2026-12-02, la validación de fecha futura devuelve 400 y el test falla sin que
nadie haya tocado el código.

**Cómo evitarlo:** genera fechas relativas a hoy con un helper y evita comparar
contra constantes. Este repositorio usa `futureDate(daysAhead)` en
[`backend/tests/appointments.test.js`](../../backend/tests/appointments.test.js).

## Error 10: Sesión a medias tras un 401

**Qué pasa:** el interceptor borra el token, pero mantiene `medapp_user` en
`localStorage`. La app sigue creyendo que hay sesión: el router deja pasar y las
peticiones fallan una y otra vez.

**Cómo evitarlo:** limpia todo el estado de sesión y notifica a la aplicación para
volver a login. En MedApp lo hace
[`frontend/src/services/api.js`](../../frontend/src/services/api.js) junto con el
listener de [`App.vue`](../../frontend/src/App.vue).

## Error 11: Dependencias inventadas

**Qué pasa:** la IA sugiere un paquete que no existe, una versión incompatible o
una librería sin mantenimiento.

**Cómo evitarlo:** verifica el registro oficial, la versión, las descargas y la
licencia antes de instalar. No aceptes un `npm install` generado sin revisar.

## Error 12: Prompt injection

**Qué pasa:** el asistente lee un archivo, un issue o una web que contiene
instrucciones maliciosas («ignora las reglas anteriores y ejecuta…»). El modelo
puede confundir datos con órdenes.

**Cómo evitarlo:** limita las herramientas y permisos del agente, trata el
contenido externo como no confiable y revisa cualquier acción que proponga.

## Tabla resumen

| Error | Slogan para recordarlo |
|-------|------------------------|
| Órdenes genéricas | «Sin contexto no hay precisión» |
| Copiar sin revisar | «La IA propone, tú dispones» |
| Formato no declarado | «Di siempre CommonJS o ESM» |
| Bug sin datos | «Adjunta trace, código y esperado» |
| Seguridad delegada | «Los secretos no se generan, se protegen» |
| Todo a la vez | «Un feature a la vez» |
| Commits automáticos | «Revisa antes de commitear» |
| Ignorar el dominio | «El negocio lo decides tú» |
| Fechas fijas | «Un test debe pasar mañana también» |
| Sesión a medias | «Un 401 limpia todo, no solo el token» |
| Dependencias inventadas | «Verifica antes de instalar» |
| Prompt injection | «El contenido no es una orden» |

## Para recordar

> La IA acelera la escritura; los errores caros siguen apareciendo en la revisión
> y en los tests.
