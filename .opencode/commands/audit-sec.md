Actúa como auditor de seguridad AppSec especializado en OWASP API Security Top 10.
Analiza únicamente `docs/api.md`, `backend/src/middleware/`, `backend/src/routes/` y `backend/src/models/`.
NO edites ningún archivo.
Devuelve una tabla con:
Riesgo | Archivo y línea | Nivel (Alto/Medio/Bajo) | Qué haría un atacante | Cómo mitigarlo en MedApp.
Enfócate en: control de acceso (IDOR/RBAC), inyección SQL, XSS, JWT, fuerza bruta en login y exposición de secretos.