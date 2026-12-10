# 1. Introducción a la Asistencia de IA

> Parte de la **Guía de uso de Asistencia de IA**.
> Índice: [Guía de IA](./README.md) · Siguiente: [2. Prompts efectivos](./02-prompts-efectivos.md)

## ¿Qué es una IA generativa?

Una IA generativa es un modelo entrenado con una enorme cantidad de texto que
**predice la siguiente unidad de contenido** en función de lo que le escribes. De
esa capacidad surge algo asombroso: puede escribir código, explicar conceptos,
redactar documentación y analizar problemas.

**Importante:** no es una base de datos que busca respuestas exactas. Es una máquina
de probabilidad. Piensa en ella como un *colega muy leído que a veces se equivoca*.

## Del chat al asistente con herramientas

La IA ya no vive solo en una ventana de chat. Un asistente integrado en el editor
puede leer archivos del repositorio, buscar referencias, ejecutar tests y proponer
un diff. Eso lo hace mucho más útil, pero también introduce responsabilidades:

- **Contexto:** cuanto mejor conozca el repositorio, mejores serán sus propuestas.
- **Permisos:** decide qué puede leer, qué puede modificar y qué comandos necesitan
  tu aprobación.
- **Trazabilidad:** revisa siempre el diff y los comandos ejecutados.
- **Límites:** no dejes que un agente haga commits, despliegues o cambios
  destructivos sin supervisión.

## ¿Para qué sirve en desarrollo de software?

| Uso | Ejemplo |
|-----|---------|
| Generar código | «Crea un endpoint POST en Express que guarde una cita en SQLite» |
| Explicar conceptos | «Explícame qué es un middleware en Express» |
| Refactorizar | «Mueve esta lógica a un servicio y usa async/await» |
| Escribir tests | «Genera tests con Vitest para validar fechas y estados de una cita» |
| Depurar errores | «Este trace dice X, ¿qué causa probablemente?» |
| Revisar código | «Revisa este diff: ¿qué casos límite faltan? ¿hay riesgos de seguridad?» |
| Documentar | «Redacta un README para este módulo» |
| Diseñar arquitectura | «Propón la estructura de carpetas para una app de citas» |

## ¿Qué NO debe hacer?

- **No sustituir tu criterio profesional** (ni el de un médico en un contexto real).
- **No verificar la seguridad** por ti: con secretos, datos de pacientes o
  despliegues, la responsabilidad final es tuya.
- **No ser la fuente de verdad**: sus respuestas hay que leerlas, ejecutarlas y
  comprobarlas (tests, build, revisión).
- **No decidir por el negocio**: tú planteas los requisitos; la IA solo ayuda a
  cumplirlos.
- **No recibir datos reales de pacientes**: usa datos ficticios y anonimiza
  cualquier ejemplo.

## La ley clave: verificación

Repite contigo mismo: **todo lo que genera una IA es un borrador que hay que revisar**.

En este proyecto aplicamos esa ley:

1. Cada módulo se escribió con prompts (capítulo 4) y después se revisó a mano.
2. El repositorio incluye suites de tests de backend y frontend (consulta el README
   para el número actual de casos). Ejecútalas con `npm test` en cada carpeta.
3. Docker y CI/CD verifican tests, build y enlaces de documentación en push y pull
   request a `main`.
4. La regla también aplica a la propia guía: si el código cambia, la guía se
   actualiza.

## Ética, privacidad y datos de salud

MedApp es una demo, pero el dominio es sanitario. Aunque no haya pacientes reales,
conviene adquirir buenos hábitos desde el principio:

- No incluyas nombres, historiales, correos ni identificadores reales en un prompt.
- No pegues secretos, tokens ni cadenas de conexión.
- Revisa si el proveedor del modelo almacena o usa tus conversaciones.
- Para datos sensibles, prioriza entornos controlados o modelos locales.
- La IA puede ayudar a redactar, pero la decisión clínica y la responsabilidad legal
  son humanas.

## Cómo usar esta guía

- Si empiezas, lee los capítulos en orden.
- Si ya trabajas con IA, salta al capítulo que necesites.
- Cada capítulo termina con una idea para recordar y una práctica.
- La versión completa está en esta carpeta; la app muestra un resumen interactivo.

## Ejercicio rápido

Abre tu asistente de IA y escribe:

> «Explícame con un ejemplo corto qué es un middleware de autenticación con JWT
> en Express, en español.»

Observa la respuesta, pregúntate: ¿qué le faltó para ser perfecta? Casi seguro
estas dos cosas: **contexto** (¿versión de Express?, ¿CommonJS?) y **formato**
(¿un párrafo?, ¿código?). Eso es exactamente lo que aprenderás en el capítulo 2.

## Para recordar

> La IA acelera el trabajo; la responsabilidad de lo que se acepta sigue siendo humana.
