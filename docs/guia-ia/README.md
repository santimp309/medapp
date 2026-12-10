# Guía de uso de Asistencia de IA

Esta guía explica cómo usar asistentes de IA para desarrollar software con criterio:
cómo pedir ayuda, cómo revisar lo que generan y cómo integrarlo en un proyecto real.

Está pensada para aprender con **MedApp**, una demo de citas médicas, pero las
prácticas sirven para cualquier proyecto.

## Cómo usar esta guía

- Si empiezas de cero, lee los capítulos **en orden**.
- Si ya usas IA, salta al capítulo que necesites.
- Cada capítulo incluye una idea clave, ejemplos y una práctica.
- La versión resumida e interactiva está en la aplicación, en la ruta `/guia-ia`.
- La versión completa (esta carpeta) es la fuente de verdad.

## Índice

| Capítulo | Qué aprenderás | Tiempo orientativo |
|----------|----------------|--------------------|
| [1. Introducción](./01-introduccion.md) | Qué es la IA generativa, para qué sirve y sus límites | 10 min |
| [2. Prompts efectivos](./02-prompts-efectivos.md) | Cómo dar contexto, criterios y formato a un prompt | 15 min |
| [3. Mejores prácticas](./03-mejores-practicas.md) | Tests deterministas, revisión, seguridad y permisos | 20 min |
| [4. Ejemplos aplicados](./04-ejemplos-practicos.md) | Prompts reales conectados con el código de MedApp | 25 min |
| [5. Errores comunes](./05-errores-comunes.md) | Fallos frecuentes y cómo evitarlos | 15 min |
| [6. Workflow de desarrollo](./06-workflow-desarrollo.md) | Un ciclo completo desde los criterios hasta el commit | 20 min |
| [7. Glosario](./07-glosario.md) | Términos clave para leer la guía y trabajar con agentes | 10 min |

## Ruta recomendada

1. Lee la [introducción](./01-introduccion.md) y el capítulo de [prompts](./02-prompts-efectivos.md).
2. Practica con los [ejemplos aplicados](./04-ejemplos-practicos.md) sobre el repositorio.
3. Antes de tocar código, revisa las [mejores prácticas](./03-mejores-practicas.md).
4. Usa el [workflow](./06-workflow-desarrollo.md) como checklist en cada cambio.
5. Consulta el [glosario](./07-glosario.md) cuando aparezca un término nuevo.

## Qué necesitas

- Node.js ≥ 20 (recomendado 22) y npm.
- Un editor o asistente de IA con acceso al repositorio.
- Ganas de revisar: la IA acelera, pero no sustituye la verificación.

Para arrancar el proyecto, consulta [setup](../setup.md). Para los endpoints, consulta
la [documentación de la API](../api.md).

## Relación con el resto de la documentación

- [README del proyecto](../../README.md): instalación, credenciales demo y estructura.
- [Plan de pruebas](../plan-pruebas.md): estrategia de calidad y matriz de casos.
- [Prompts del proyecto](../prompts/00-overview.md): prompts usados para construir la demo.

## Mantener la guía

- Los enlaces relativos deben resolver dentro del repositorio.
- Los comandos deben ser ejecutables desde la raíz indicada.
- Si cambia el comportamiento del código, actualiza también los ejemplos.
- El repositorio incluye una comprobación automática de enlaces
  (`scripts/check-docs.mjs`) que se ejecuta en CI.
