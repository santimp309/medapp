# 2. Cómo formular prompts efectivos

> Parte de la **Guía de uso de Asistencia de IA**.
> Anterior: [1. Introducción](./01-introduccion.md) · Índice: [Guía de IA](./README.md) · Siguiente: [3. Mejores prácticas](./03-mejores-practicas.md)

## La receta del prompt útil

Un buen prompt tiene **seis ingredientes**. No siempre hacen falta todos, pero
cuantos más incluyas, mejor sale la respuesta:

1. **Rol** → cómo debe comportarse la IA.
2. **Contexto** → información del proyecto o del problema.
3. **Tarea** → qué quieres exactamente.
4. **Restricciones** → qué no debe hacer o usar.
5. **Formato** → cómo quieres la salida.
6. **Criterios de aceptación** → cómo sabrás que está bien.

### Desglose

| Ingrediente | Pregunta que responde | Ejemplo |
|-------------|----------------------|---------|
| Rol | «¿Quién eres?» | Actúa como desarrollador senior de Node.js |
| Contexto | «¿Qué estamos haciendo?» | API de citas con Express + SQLite, CommonJS |
| Tarea | «¿Qué quieres?» | Crea un middleware que valide JWT Bearer |
| Restricciones | «¿Qué NO debes hacer?» | Sin dependencias nuevas, sin tocar otros archivos |
| Formato | «¿Cómo lo quieres?» | Un diff mínimo, módulo CommonJS, máximo 40 líneas |
| Criterios | «¿Cómo lo verificamos?» | Responde 401 sin token y 403 con rol incorrecto |

## Ejemplo completo

> *«Actúa como un desarrollador senior de Node.js. Estamos construyendo una API
> de citas médicas con Express 4 y SQLite (better-sqlite3), usando módulos
> CommonJS. Crea un middleware de autenticación que reciba un header
> `Authorization: Bearer <token>`, verifique el JWT con la librería jsonwebtoken
> y guarde `req.user = { id, role }`. Si el token falta o es inválido, responde
> 401 con JSON. Devuélvelo como archivo `auth.js` con comentarios mínimos y añade
> los tests que cubran token válido, ausente, manipulado y expirado.»*

Fíjate en lo que se incluyó: librerías, versión de módulos, campo de respuesta,
nombre de archivo, formato y criterios verificables. Eso es lo que hace la
diferencia.

## Da contexto del repositorio

La IA no conoce tu proyecto. Dale los detalles que un compañero necesitaría:

- **Estructura**: «el backend está en `backend/src/`, los tests en `backend/tests/`».
- **Stack y versiones**: «Vue 3 + Vite + Pinia; Express 4; better-sqlite3; CommonJS».
- **Convenciones**: «snake_case en SQL», «errores en español», «un controlador por dominio».
- **Archivos relevantes**: «mira `auth.controller.js` y `user.service.js` antes de proponer».
- **Alcance**: «puedes tocar solo `backend/src` y `backend/tests`».
- **Criterios**: «no debe romper los tests existentes y debe añadir un caso 409».

Si el asistente puede leer archivos, pídele explícitamente que consulte el código
antes de responder. Si no puede, pega solo los fragmentos necesarios.

## Pide un plan antes del código

Antes de aceptar una implementación, pide un plan:

> «Antes de editar, propón un plan de 5 pasos, los archivos que tocarías y los
> tests que añadirías. No escribas código todavía.»

Esto te permite corregir el enfoque antes de que genere una avalancha de cambios.
También es útil para detectar si entendió mal el requisito.

## Pide tests antes de implementar

> «Escribe primero los tests que fallen para el comportamiento esperado. Después
> implementa el mínimo cambio para que pasen. No modifiques los tests para
> hacerlos pasar.»

Es una forma excelente de convertir requisitos difusos en criterios verificables.
Además, obliga a la IA a pensar en casos límite desde el principio.

## Pide revisión, no solo generación

La IA también sirve para revisar tu código:

> «Revisa este diff. ¿Qué casos límite no cubre? ¿Hay riesgos de seguridad?
> ¿Qué test falta? Señala solo problemas reales, no estilo subjetivo.»

## Sé específico: más contexto = mejor resultado

- **Archivos reales**: «añádelo a `backend/src/middleware/auth.js`».
- **Convenciones**: «usa snake_case para las columnas», «agrupa las rutas en `routes/`».
- **Restricciones**: «no instales dependencias», «no uses TypeScript», «no uses
  ORM, usa SQL directo».

## Usa restricciones negativas

La IA responde bien a lo que NO debe hacer. Ejemplos:

- «No añadas dependencias sin preguntar.»
- «No añadas comentarios a menos que expliquen algo no obvio.»
- «No devuelvas contraseñas ni `password_hash` en la respuesta.»
- «No cambies el esquema de la base de datos en este paso.»

Esta técnica evita sorpresas y código con adornos innecesarios.

## Itera. La conversación construye

Casi nunca la primera respuesta es perfecta. No empieces de cero: **pide ajustes**
sobre la base que la IA ya generó.

- «Más corto, reduce a la mitad.»
- «Añade el caso del token expirado.»
- «Cambia los mensajes de error al español.»
- «Usa el helper `futureDate` que ya existe en los tests.»
- «Ahora une esto con el endpoint que te mostré antes.»

Esta iteración es mucho más productiva que reescribir el prompt completo.

## Antipatrones de prompt

| ❌ Antipatrón | ✅ Mejor enfoque |
|---------------|------------------|
| «Haz una app de citas» | «Dame solo la estructura de carpetas del backend» |
| «Código» | «Endpoint POST /api/appointments en Express con validación básica» |
| «Arregla mi bug» (sin contexto) | «Este error lanza X al llamar a Y. El código es Z. ¿Qué causa y cómo lo arreglo?» |
| «Haz los tests» | «Cubre 401, 403, 404 y 409 con DB :memory: y fechas relativas a hoy» |
| «¿Cómo funciona JWT?» (genérico) | «Explica JWT como si se lo enseñaras a un junior, con un mini ejemplo en Express» |

## Plantilla reutilizable

```text
Rol: <cómo debe actuar la IA>
Contexto: <stack, versión, estructura, archivos relevantes>
Tarea: <qué exactamente>
Restricciones: <qué NO debe hacer o usar; archivos permitidos>
Formato: <diff, archivo completo, extensión, idioma de los comentarios>
Criterios de aceptación: <comportamiento esperado y tests>
```

## Para recordar

> Un prompt vago produce un borrador vago; un prompt con criterios verificables
> produce un cambio revisable.
