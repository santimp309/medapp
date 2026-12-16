# Runbook de Emergencia y Operaciones — MedApp

Guía operativa para desplegar, verificar y revertir MedApp en producción.

- **Backend:** puerto `3001` (API + `/health`).
- **Frontend:** puerto `5173` en el host (nginx escucha en `80` dentro del contenedor).
- **Imágenes publicadas:** `ghcr.io/santimp309/medapp-backend` y `ghcr.io/santimp309/medapp-frontend`.
- **Orquestación:** Docker Compose ([docker-compose.yml](../docker-compose.yml)).
- **Publicación de imágenes:** [.github/workflows/docker.yml](../.github/workflows/docker.yml) en `main` y tags `v*`.

> En el repositorio, [docker-compose.yml](../docker-compose.yml) construye las
> imágenes localmente. En un despliegue versionado se usan las imágenes de GHCR
> con una etiqueta fija (`:v1.0.0`, `:v1.1.0`, …). Nunca despliegues con `:latest`
> si necesitas rollback reproducible.

## 1. Persistencia SQLite y manejo de secretos

### 1.1 Volumen de datos

SQLite guarda la base en `/data/medapp.db` dentro del contenedor del backend. El
volumen nombrado `meddata` está montado en `/data` y sobrevive a reinicios y a
`docker compose up -d`:

```yaml
services:
  backend:
    environment:
      DB_FILE: /data/medapp.db
    volumes:
      - meddata:/data

volumes:
  meddata:
```

Reglas operativas:

- **Nunca** uses `docker compose down -v` en producción: elimina el volumen
  `meddata` y con él todas las citas y usuarios.
- `docker compose down` (sin `-v`) y `docker compose restart backend` conservan
  los datos.
- Un solo backend debe escribir en el archivo SQLite. No escales horizontalmente
  el servicio `backend` con este volumen compartido.
- Verifica que el volumen exista antes de un despliegue:

```bash
docker volume ls | grep meddata
docker compose exec backend ls -lh /data/medapp.db
```

### 1.2 Respaldo y restauración

Respaldo en caliente (SQLite permite copiar con la API de backup):

```bash
docker compose exec -T backend node -e "
const Database = require('better-sqlite3');
const db = new Database('/data/medapp.db');
db.backup('/data/medapp-backup-' + Date.now() + '.db')
  .then(() => console.log('backup ok'))
  .catch((e) => { console.error(e); process.exit(1); });
"
docker compose cp backend:/data/medapp-backup-<timestamp>.db ./medapp-backup.db
```

Restauración (detén el backend antes de reemplazar el archivo):

```bash
docker compose stop backend
docker compose cp ./medapp-backup.db backend:/data/medapp.db
docker compose start backend
curl -i http://localhost:3001/health
```

Guarda los respaldos fuera del host del despliegue y prueba la restauración de
forma periódica. El volumen no sustituye una copia de seguridad.

### 1.3 Secretos con `.env` y `.env.example`

`.env.example` es la plantilla versionada; `.env` contiene los valores reales y
**no se versiona**. Docker Compose carga `.env` automáticamente desde la raíz del
proyecto.

```bash
cp .env.example .env
# edita .env y define un JWT_SECRET largo, aleatorio y distinto por entorno
```

Variables relevantes (ver [.env.example](../.env.example)):

| Variable | Uso |
|----------|-----|
| `PORT` | Puerto del backend (`3001`). |
| `JWT_SECRET` | Firma de tokens. **Obligatorio**: Compose falla si no está definido. |
| `JWT_EXPIRES_IN` | Duración del token (por ejemplo `7d`). |
| `DB_FILE` | Ruta de SQLite; en Docker debe ser `/data/medapp.db`. |
| `FRONTEND_URL` | Origen permitido por CORS (`http://localhost:5173`). |

Buenas prácticas:

- Genera el secreto con `openssl rand -hex 32` y guárdalo en el gestor de
  secretos del entorno, no en el repositorio.
- No imprimas `.env` en logs ni lo incluyas en imágenes. `.dockerignore` ya
  excluye `.env`.
- Rotar `JWT_SECRET` invalida todas las sesiones activas: hazlo en una ventana de
  mantenimiento y avisa a los usuarios.
- Tras cambiar `.env`, recrea el servicio: `docker compose up -d --force-recreate backend`.
- Comprueba que `.env` no está en Git: `git check-ignore -v .env`.

## 2. Smoke Test post-despliegue

Ejecuta estos pasos tras cada despliegue, antes de dar el servicio por bueno.

### 2.1 Salud del backend

```bash
curl -i http://localhost:3001/health
```

Resultado esperado: **HTTP 200** y cuerpo exacto:

```json
{"status":"ok","db":"connected"}
```

Si recibes `503` o `{"status":"error","db":"disconnected"}`, la base SQLite no
está accesible: revisa el volumen `meddata`, los permisos de `/data` y los logs
con `docker compose logs --tail=100 backend`. No continúes con el despliegue.

### 2.2 Login rápido con un médico demo

```bash
curl -i -X POST http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"ana.torres@medapp.com","password":"doctor123"}'
```

Resultado esperado: **HTTP 200** con un `token` JWT y un objeto `user` con
`role: "doctor"`. Un `401` indica credenciales o base de datos incorrectas; un
`500` indica un fallo del backend.

### 2.3 Frontend

```bash
curl -I http://localhost:5173
```

Resultado esperado: **HTTP 200**. Abre http://localhost:5173 en el navegador y
comprueba que carga la portada y que `/login` responde.

### 2.4 Estado de los contenedores

```bash
docker compose ps
docker compose logs --tail=50 backend
```

El backend debe aparecer `healthy` según el `healthcheck` de Compose.

## 3. Rollback de emergencia (`v1.1.0` → `v1.0.0`)

**Objetivo: menos de 2 minutos.** Escenario simulado: tras desplegar `v1.1.0`,
`/health` falla (HTTP 503, timeout o respuesta distinta de
`{"status":"ok","db":"connected"}`) y hay que volver a `v1.0.0` conservando los
datos.

### 3.1 Detectar y declarar la emergencia

```bash
curl -i --max-time 5 http://localhost:3001/health
docker compose ps
docker compose logs --tail=100 backend
```

Si `/health` no responde 200 con `db: connected`, se declara el rollback. No
ejecutes `docker compose down -v` ni borres el volumen `meddata`.

### 3.2 Revertir la etiqueta en `docker-compose.yml`

Edita las dos imágenes del archivo y cambia `:v1.1.0` por `:v1.0.0`:

```yaml
services:
  backend:
    image: ghcr.io/santimp309/medapp-backend:v1.0.0
  frontend:
    image: ghcr.io/santimp309/medapp-frontend:v1.0.0
```

Atajo con `sed` (Linux/macOS):

```bash
sed -i 's/:v1\.1\.0/:v1.0.0/g' docker-compose.yml
grep 'image:' docker-compose.yml
```

En Windows PowerShell:

```powershell
(Get-Content docker-compose.yml) -replace ':v1\.1\.0', ':v1.0.0' | Set-Content docker-compose.yml
```

Confirma que no queda ninguna referencia a `v1.1.0` antes de continuar.

### 3.3 Descargar y recrear con `v1.0.0`

```bash
docker compose pull
docker compose up -d
```

`pull` descarga las imágenes `v1.0.0` y `up -d` recrea solo los contenedores cuya
imagen cambió. El volumen `meddata` se reutiliza, por lo que la base de datos se
mantiene.

### 3.4 Revalidar

```bash
docker compose ps
curl -i --retry 5 --retry-delay 2 --retry-connrefused http://localhost:3001/health
```

Criterio de éxito: **HTTP 200** y `{"status":"ok","db":"connected"}`. Completa el
smoke test de login de la sección 2.2 y comprueba el frontend en
http://localhost:5173.

Si `v1.0.0` tampoco responde, no sigas cambiando etiquetas a ciegas: conserva los
logs (`docker compose logs > incidente.log`), restaura el último respaldo de
SQLite si hubo migración incompatible y escala al responsable del servicio.

### 3.5 Cierre del incidente

- Anota hora de detección, hora de rollback y versión restaurada.
- Conserva logs y el diff de `docker-compose.yml`.
- Corrige la causa en una rama, publica una nueva etiqueta (`v1.1.1`) y repite el
  smoke test completo antes de reintentar el despliegue.
- No elimines el volumen ni los respaldos hasta confirmar la estabilidad.

## Referencias

- Instalación y variables de entorno: [setup.md](setup.md).
- Endpoints y ejemplos de la API: [api.md](api.md).
- Composición de servicios: [docker-compose.yml](../docker-compose.yml).
- Endpoint de salud: [health.controller.js](../backend/src/controllers/health.controller.js).
