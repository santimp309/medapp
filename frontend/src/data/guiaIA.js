// Contenido del resumen interactivo de la Guía de IA.
// La versión completa vive en docs/guia-ia/ y se enlaza desde cada capítulo.

export const chapters = [
  {
    id: 'intro',
    title: '1. Introducción',
    doc: 'docs/guia-ia/01-introduccion.md',
    summary: 'Qué es la IA generativa, para qué sirve y cuál es su límite: todo resultado es un borrador que debes verificar.',
    content: [
      {
        h: '¿Qué es una IA generativa?',
        t: 'Un modelo entrenado con mucho texto que predice la siguiente unidad de contenido. Puede escribir código, explicar conceptos y analizar problemas, pero no es una base de datos exacta: es probabilística y puede equivocarse con seguridad.',
      },
      {
        h: 'Del chat al asistente con herramientas',
        t: 'Un asistente integrado puede leer archivos del repositorio, ejecutar tests y proponer diffs. Eso lo hace más útil, pero también exige límites claros: qué puede leer, qué puede modificar y qué comandos necesitan tu aprobación.',
      },
      {
        h: '¿Para qué sirve en desarrollo?',
        t: 'Generar boilerplate, explicar código, escribir tests, refactorizar, revisar diffs, documentar, depurar errores y comparar alternativas de diseño. Tú defines el problema y los criterios de aceptación.',
      },
      {
        h: '¿Qué NO debe hacer?',
        t: 'No sustituye tu criterio profesional, no garantiza seguridad ni privacidad y no conoce las reglas de tu negocio. En salud, nunca pegues datos reales de pacientes en un prompt.',
      },
      {
        h: 'La ley clave: verificación',
        t: 'Todo lo que genera una IA es un borrador. Léelo, ejecuta los tests, compila y revisa el diff antes de aceptarlo. En MedApp lo hacemos con Vitest, Supertest y el build de Vite.',
      },
      {
        h: 'Cómo usar esta guía',
        t: 'Lee los capítulos en orden si empiezas, o salta al que necesites. Cada capítulo tiene una idea clave, un ejemplo aplicado y una práctica. La versión completa está en docs/guia-ia/.',
      },
    ],
    takeaway: 'La IA acelera el trabajo; la responsabilidad de lo que se acepta sigue siendo humana.',
  },
  {
    id: 'prompts',
    title: '2. Prompts efectivos',
    doc: 'docs/guia-ia/02-prompts-efectivos.md',
    summary: 'Un buen prompt incluye rol, contexto, tarea, restricciones, formato y criterios de aceptación.',
    content: [
      {
        h: 'La receta del prompt útil',
        t: 'Rol (cómo debe actuar), contexto (stack, archivos y convenciones), tarea (qué quieres exactamente), restricciones (qué no debe hacer), formato (diff, archivo completo, explicación) y criterios de aceptación (cómo sabrás que está bien).',
      },
      {
        h: 'Da contexto del repositorio',
        t: 'Indica la estructura de carpetas, el framework y sus versiones, si el backend usa CommonJS o ESM, dónde están los tests y qué archivos puede tocar. Si el asistente puede leer el repo, pídele que consulte esos archivos antes de responder.',
      },
      {
        h: 'Pide un plan antes del código',
        t: '«Antes de editar, propón un plan de 5 pasos, los archivos que tocarías y los tests que añadirías. No escribas código todavía.» Esto reduce cambios innecesarios y te deja corregir el rumbo.',
      },
      {
        h: 'Pide tests antes de implementar',
        t: '«Escribe primero los tests que fallen para el comportamiento esperado. Después implementa el mínimo cambio para que pasen.» Es una forma excelente de convertir requisitos difusos en criterios verificables.',
      },
      {
        h: 'Pide revisión, no solo generación',
        t: '«Revisa este diff: ¿qué casos límite no cubre? ¿hay riesgos de seguridad? ¿qué test falta?» La IA suele detectar más problemas cuando le pides explícitamente que busque fallos.',
      },
      {
        h: 'Itera sobre la respuesta',
        t: 'No empieces de cero: pide ajustes concretos («más corto», «usa el helper existente», «añade el caso 409», «explica el cambio»). Cada iteración debe acercarse a los criterios de aceptación.',
      },
    ],
    takeaway: 'Un prompt vago produce un borrador vago; un prompt con criterios verificables produce un cambio revisable.',
  },
  {
    id: 'practicas',
    title: '3. Mejores prácticas',
    doc: 'docs/guia-ia/03-mejores-practicas.md',
    summary: 'Trabaja en pasos pequeños, verifica siempre y trata seguridad, privacidad y tests como parte del cambio.',
    content: [
      {
        h: 'Divide en pasos pequeños',
        t: 'Pide una capa o un archivo por vez: esquema, modelo, servicio, controlador, ruta, test. Los cambios pequeños son más fáciles de revisar y de revertir.',
      },
      {
        h: 'Comunica las restricciones',
        t: 'Di lo que no puede usar: «no añadas dependencias», «sin ORM», «CommonJS», «no toques archivos fuera de backend/src». Las restricciones evitan soluciones que no encajan con el proyecto.',
      },
      {
        h: 'Escribe tests deterministas',
        t: 'No uses fechas fijas que caducan, ni dependerás del orden de ejecución o de la red. Usa fechas relativas a hoy, relojes controlados y bases de datos aisladas. Un test debe dar el mismo resultado cualquier día.',
      },
      {
        h: 'Revisa el diff, no solo el resultado',
        t: 'Comprueba qué archivos cambiaron, si se colaron secretos, si se tocó algo fuera del alcance y si el cambio mínimo justifica su complejidad. Revisa antes de aceptar o commitear.',
      },
      {
        h: 'Seguridad y privacidad',
        t: 'No pegues datos reales de pacientes, tokens ni secretos en un prompt. Revisa la autorización de cada endpoint, el manejo de errores y el almacenamiento de sesiones. Un test verde no demuestra que sea seguro.',
      },
      {
        h: 'Dependencias y licencias',
        t: 'La IA puede inventar paquetes o versiones. Verifica que existan, que estén mantenidos y que su licencia encaje con el proyecto antes de instalarlos.',
      },
      {
        h: 'Límites del agente',
        t: 'Define qué puede ejecutar sin preguntar. Los comandos destructivos, los commits, los despliegues y los cambios de configuración deben requerir revisión humana.',
      },
    ],
    takeaway: 'La calidad no está en generar más código, sino en revisar y verificar mejor cada cambio.',
  },
  {
    id: 'ejemplos',
    title: '4. Ejemplos aplicados',
    doc: 'docs/guia-ia/04-ejemplos-practicos.md',
    summary: 'Prompts reales para las piezas de MedApp: estructura, auth, citas, tests, frontend, Docker y revisión de seguridad.',
    content: [
      {
        h: 'Estructura del monorepo',
        t: '«Propón la estructura de un monorepo Vue 3 + Express + SQLite con Docker, CI y tests. Solo carpetas y responsabilidades, sin implementación.» Resultado: frontend/, backend/, docs/, docker/ y .github/.',
      },
      {
        h: 'Middleware de autenticación',
        t: '«Crea authenticate() y authorize(...roles) en CommonJS. Lee Authorization: Bearer, verifica el JWT y responde 401 o 403 con JSON.» Resultado: backend/src/middleware/auth.js.',
      },
      {
        h: 'Flujo de citas',
        t: '«Implementa POST /api/appointments, GET /mine, GET /pending y PATCH /:id/confirm|reject. Solo un doctor decide citas pending asignadas a él; una cita ya decidida devuelve 409.» Resultado: controlador, modelo y tests.',
      },
      {
        h: 'Tests robustos',
        t: '«Escribe tests con Vitest + Supertest usando DB :memory:. Genera fechas futuras relativas a hoy, no fechas fijas. Cubre 401, 403, 404, 409 y validaciones de fecha/hora.» Resultado: suites de backend.',
      },
      {
        h: 'Frontend',
        t: '«Crea un cliente Axios con token desde localStorage y, ante 401, limpia token y usuario persistido y avisa a la app para volver a login.» Resultado: services/api.js y App.vue.',
      },
      {
        h: 'Docker y CI',
        t: '«Añade .dockerignore para excluir node_modules, .env y datos locales. Configura CI para ejecutar tests de backend/frontend, build de Vite y comprobación de enlaces de documentación.»',
      },
      {
        h: 'Revisión de seguridad',
        t: '«Revisa este endpoint de salud: autorización por rol, validación de entrada, fuga de datos personales, errores y transiciones de estado. Propón tests para cada riesgo.»',
      },
    ],
    takeaway: 'Cada prompt debe terminar con una forma concreta de verificar que el resultado es correcto.',
  },
  {
    id: 'errores',
    title: '5. Errores comunes',
    doc: 'docs/guia-ia/05-errores-comunes.md',
    summary: 'Los fallos más frecuentes no son de sintaxis: son de contexto, de verificación y de confianza excesiva.',
    content: [
      {
        h: 'Órdenes genéricas',
        t: '«Haz una app de citas» produce una respuesta de libro. Aporta stack, archivos, convenciones y criterios de aceptación. Sin contexto no hay precisión.',
      },
      {
        h: 'Copiar y pegar a ciegas',
        t: 'El código parece funcionar, pero puede tener bugs, vulnerabilidades o hacer algo distinto de lo que crees. La IA propone; tú revisas y decides.',
      },
      {
        h: 'No declarar el formato',
        t: 'Si el backend es CommonJS, dilo. Si quieres un diff, no pidas un archivo completo. La IA adivina cuando no especificas el formato.',
      },
      {
        h: 'Fechas fijas en tests',
        t: 'Un test con date: "2026-12-01" deja de ser válido cuando llega 2026-12-02. Genera fechas relativas o usa un reloj controlado. Es un fallo real que puede romper CI sin tocar el código.',
      },
      {
        h: 'Sesión a medias tras un 401',
        t: 'Borrar el token pero mantener el usuario persistido deja a la app creyendo que hay sesión. Limpia todo el estado y vuelve a login de forma explícita.',
      },
      {
        h: 'Dependencias inventadas',
        t: 'La IA puede sugerir paquetes que no existen o versiones incompatibles. Verifica el registro, la versión y la licencia antes de instalar.',
      },
      {
        h: 'Prompt injection',
        t: 'Si el asistente lee archivos o webs no confiables, puede recibir instrucciones maliciosas. Trata ese contenido como datos, no como órdenes, y limita las herramientas disponibles.',
      },
      {
        h: 'Commits automáticos',
        t: 'No aceptes git add . && git commit sin revisar el diff. Puedes commitear secretos, datos locales o archivos generados.',
      },
      {
        h: 'Ignorar el dominio',
        t: 'La IA implementa código, pero las reglas de negocio las defines tú: quién confirma una cita, qué estados son válidos y qué datos son privados.',
      },
    ],
    takeaway: 'La IA acelera la escritura; los errores caros siguen apareciendo en la revisión y en los tests.',
  },
  {
    id: 'workflow',
    title: '6. Workflow de desarrollo',
    doc: 'docs/guia-ia/06-workflow-desarrollo.md',
    summary: 'Un ciclo repetible: criterios, plan, implementación pequeña, verificación, revisión de seguridad y documentación.',
    content: [
      {
        h: '1. Define los criterios de aceptación',
        t: 'Antes de pedir código, escribe qué debe ocurrir y cómo se comprobará. Sin criterios, no hay forma de saber si la IA acertó.',
      },
      {
        h: '2. Planifica',
        t: 'Pide un plan con archivos, riesgos y tests. Decide tú el diseño y el alcance; la IA aporta alternativas.',
      },
      {
        h: '3. Implementa en pasos pequeños',
        t: 'Una capa, un endpoint o un componente por vez. Revisa cada diff antes de pasar al siguiente.',
      },
      {
        h: '4. Verifica',
        t: 'Ejecuta tests del backend y del frontend, compila el frontend y prueba el flujo principal. Si algo falla, corrige solo ese fallo con el trace delante.',
      },
      {
        h: '5. Revisa seguridad y privacidad',
        t: 'Comprueba autorización, validación, errores, secretos, datos personales y dependencias. Añade tests negativos para los casos peligrosos.',
      },
      {
        h: '6. Documenta y cierra',
        t: 'Actualiza README, API y guía si cambió el comportamiento. Revisa el diff final y haz un commit con mensaje claro.',
      },
      {
        h: 'Definition of Done',
        t: 'Código entendido, tests verdes, build correcto, sin secretos, con errores manejados, documentación actualizada y revisión humana del diff.',
      },
    ],
    takeaway: 'El workflow importa más que el modelo: un ciclo disciplinado convierte una buena sugerencia en un cambio seguro.',
  },
  {
    id: 'glosario',
    title: '7. Glosario',
    doc: 'docs/guia-ia/07-glosario.md',
    summary: 'Términos clave para leer la guía y trabajar con asistentes y agentes sin confundir conceptos.',
    content: [
      { h: 'Prompt', t: 'La instrucción o pregunta que escribes al modelo.' },
      { h: 'Contexto', t: 'Información que aportas antes de la tarea: stack, archivos, convenciones, restricciones y criterios.' },
      { h: 'Agente', t: 'Asistente que puede usar herramientas, leer archivos, ejecutar comandos y proponer cambios de forma iterativa.' },
      { h: 'Herramienta (tool)', t: 'Acción que el agente puede invocar: leer un archivo, buscar en el repo, ejecutar tests o hacer una petición HTTP.' },
      { h: 'MCP', t: 'Protocolo para conectar asistentes con herramientas y fuentes de datos externas de forma estandarizada.' },
      { h: 'RAG', t: 'Recuperación de información relevante antes de responder; ayuda a fundamentar la respuesta en documentos reales.' },
      { h: 'Prompt injection', t: 'Contenido malicioso que intenta que el modelo ignore sus instrucciones o ejecute acciones no deseadas.' },
      { h: 'Alucinación', t: 'Respuesta plausible pero falsa o inventada. Es habitual en IA y por eso se verifica todo.' },
      { h: 'Ventana de contexto', t: 'Cantidad máxima de contenido que el modelo puede considerar en una conversación.' },
      { h: 'Token', t: 'Unidad mínima de texto que procesa el modelo; también se usa para los tokens JWT, que son cosas distintas.' },
      { h: 'Guardrails', t: 'Restricciones técnicas o de seguridad impuestas sobre la entrada, la salida o las herramientas del agente.' },
      { h: 'Evaluación (eval)', t: 'Prueba sistemática para medir si una respuesta o un cambio cumple los criterios esperados.' },
      { h: 'Determinismo', t: 'Propiedad de una prueba o sistema que produce el mismo resultado en las mismas condiciones.' },
      { h: 'Diff', t: 'Diferencia entre el estado actual y el propuesto; es lo que debes revisar antes de aceptar un cambio.' },
      { h: 'JWT', t: 'Token firmado que la API usa para identificar al usuario; el servidor controla la firma y la expiración.' },
      { h: 'bcrypt', t: 'Función de hash para contraseñas; nunca se guarda la contraseña en texto plano.' },
      { h: 'CI/CD', t: 'Automatización que ejecuta tests, build y despliegues en cada push o pull request.' },
    ],
    takeaway: 'Si un término no está claro, pide una explicación con un ejemplo antes de seguir.',
  },
]

export const chapterIds = chapters.map((chapter) => chapter.id)
