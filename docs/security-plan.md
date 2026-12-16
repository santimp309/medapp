# Plan de Seguridad — MedApp

## Matriz de Riesgos

| ID | Riesgo | Nivel | Decisión | Mitigación |
|----|--------|-------|----------|------------|
| R-01 | Fuerza bruta en `/api/auth/login` | Alto | Mitigar | Aplicar `express-rate-limit` con máximo 10 intentos cada 15 minutos por IP. |
| R-02 | Cabeceras HTTP inseguras | Medio | Mitigar | Añadir middleware `helmet` en Express. |
| R-03 | Acceso cruzado (IDOR / RBAC) en citas | Crítico | Mitigar | Validar pertenencia (`appointment.patient_id === req.user.id`) y rol (`doctor`) en cada operación. |
| R-04 | Inyección SQL / XSS en campo `reason` | Alto | Mitigar | Confirmar consultas parametrizadas (`?`) en `models/` y validar/sanitizar el texto. |
| R-05 | JWT en `localStorage` sin expiración corta | Alto | Mitigar | Reducir la expiración y documentar la migración futura a cookie `HttpOnly`. |
