# 7. Glosario

> Parte de la **Guía de uso de Asistencia de IA**.
> Anterior: [6. Workflow](./06-workflow-desarrollo.md) · Índice: [Guía de IA](./README.md)

| Término | Descripción |
|---------|-------------|
| **Prompt** | La instrucción o pregunta que escribes a la IA. |
| **Contexto** | Información que aportas antes de la tarea (stack, archivos, versiones, restricciones). |
| **Rol (role-playing)** | Pedirle a la IA que actúe como un experto («desarrollador senior», «tutor de SQL») para mejorar la respuesta. |
| **Iteración** | Continuar la conversación pidiendo ajustes sobre lo ya generado, en lugar de empezar de cero. |
| **Alucinación** | Respuesta plausible pero falsa o inventada. Es habitual en IA y por eso se verifica todo. |
| **Modelo** | El programa entrenado que genera las respuestas (por ejemplo, GPT, Claude o Gemini). Detrás hay parámetros y pesos estadísticos. |
| **Token (modelo)** | Unidad mínima de texto que procesa el modelo; no equivale exactamente a una palabra. Los límites de contexto se miden en tokens. |
| **Token JWT** | Credencial firmada que usa la API para identificar al usuario. No confundir con los tokens del modelo. |
| **Ventana de contexto** | Cantidad máxima de contenido que el modelo puede considerar en una conversación. Si la excedes, puede olvidar lo anterior o fallar. |
| **Temperatura** | Parámetro que controla la variabilidad de la salida: alta = más creativa; baja = más determinista. Para código suele preferirse baja. |
| **Few-shot** | Incluir 1-3 ejemplos en el prompt para que la IA imite el patrón. |
| **System prompt** | Instrucciones que fijan el comportamiento general del asistente. |
| **Guardrails** | Restricciones o reglas (técnicas o de seguridad) impuestas sobre la entrada, la salida o las herramientas del agente. |
| **Agente** | Asistente que puede usar herramientas, leer archivos, ejecutar comandos y proponer cambios de forma iterativa. |
| **Herramienta (tool)** | Acción que el agente puede invocar: leer un archivo, buscar en el repositorio, ejecutar tests o hacer una petición HTTP. |
| **MCP** | Protocolo para conectar asistentes con herramientas y fuentes de datos externas de forma estandarizada. |
| **RAG** | Recuperación de información relevante antes de responder; ayuda a fundamentar la respuesta en documentos reales. |
| **Prompt injection** | Contenido malicioso que intenta que el modelo ignore sus instrucciones o ejecute acciones no deseadas. |
| **Evaluación (eval)** | Prueba sistemática para medir si una respuesta o un cambio cumple los criterios esperados. |
| **Determinismo** | Propiedad de una prueba o sistema que produce el mismo resultado en las mismas condiciones. Un test con fechas fijas no es determinista. |
| **Diff** | Diferencia entre el estado actual y el propuesto; es lo que debes revisar antes de aceptar un cambio. |
| **Refactoring asistido** | Pedirle a la IA que reestructure código sin cambiar su comportamiento. |
| **Test-driven prompt** | Escribir primero los tests que la IA debe cumplir y pedir código que los pase. |
| **CI/CD** | Integración y entrega continua: automatización que verifica tests, build y despliegues en cada push o pull request. |
| **Monorepo** | Un único repositorio con varios proyectos (aquí: `backend/` y `frontend/`). |
| **JWT** | Token firmado que usan las APIs para saber quién es el usuario. La firma y la expiración las controla el servidor. |
| **bcrypt** | Función de hash para contraseñas; nunca se guarda la contraseña en texto plano. |
| **SQLite / better-sqlite3** | Base de datos embebida en un archivo (o en memoria). Ideal para demos y aprendizaje. |

## Consejos de estudio

1. No memorices el glosario; úsalo como consulta mientras lees los capítulos 2-6.
2. Cuando la IA use una palabra que no entiendas, pídele: «Explícame esto como si
   tuviera 12 años, con un ejemplo».
3. Cada vez que aprendas un término nuevo, añádelo aquí. Este glosario es tuyo.

## Para recordar

> Si un término no está claro, pide una explicación con un ejemplo antes de seguir.
