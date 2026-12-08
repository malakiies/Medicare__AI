# MediCare AI

**Intelligent Healthcare Management Platform** — Spring Boot · Angular · PostgreSQL · Spring AI

MediCare AI is a full-stack healthcare administration platform: patients, doctors, appointments, KPI dashboard, document import and an AI administrative assistant, with JWT authentication and role-based access control.

> **Privacy** — Personal portfolio reconstruction. **Fictional data only.** No real patient information and no proprietary company code. The AI assistant is administrative: no diagnosis, no prescription, every output is a draft requiring human validation.

## Features

- JWT authentication, BCrypt, RBAC (ADMIN / DOCTOR / SECRETARY) enforced server-side, object-level access for doctors
- Patient management (search, pagination, archive), doctors, appointments with calendar and conflict detection
- Admin dashboard (KPI + Chart.js) and audit log
- Document import (.txt/.md) and AI summarization, appointment reminder drafts, weekly report drafts
- Rate limiting (login, AI), input validation, global error handling
- Docker Compose, GitHub Actions CI

## Stack

Angular 20 · Angular Material · Chart.js · Java 21 · Spring Boot 3.5 · Spring Security · Spring Data JPA · Spring AI 1.1 (Ollama local) · PostgreSQL 16 · Docker · GitHub Actions

## Quick start (Docker)

```bash
cp .env.example .env     # puis renseigner DB_PASSWORD, JWT_SECRET et DEMO_PASSWORD
docker compose up --build -d
```

If local PostgreSQL already uses port `5432`, set `POSTGRES_PORT=5433` in `.env` before starting Compose. The database remains available to the backend on the internal Docker network.

The application starts without Ollama, but AI endpoints remain unavailable until Ollama is running and the configured model has been downloaded; see [Local AI with Ollama](#local-ai-with-ollama).

## Local AI with Ollama

Install Ollama for Windows from <https://ollama.com/download/windows>, launch it, and download the default model in PowerShell:

```powershell
ollama pull qwen3:4b
```

For Docker Compose on Windows or macOS, the backend connects to `http://host.docker.internal:11434` by default. For a backend launched directly on the host, use `OLLAMA_BASE_URL=http://localhost:11434`. Select another installed model with `OLLAMA_MODEL`. Ollama runs locally without an API key or provider usage charge; inference uses your machine's memory and CPU/GPU.

Open <http://localhost:4200>. Demo accounts (password = `DEMO_PASSWORD`, otherwise printed once in the backend logs with `docker compose logs backend`):

| Email | Role |
|---|---|
| admin@medicare.example | ADMIN |
| doctor@medicare.example | DOCTOR |
| secretary@medicare.example | SECRETARY |

Generate a JWT secret (PowerShell):

```powershell
$rng = [Security.Cryptography.RandomNumberGenerator]::Create(); $b = New-Object byte[] 32; $rng.GetBytes($b); $rng.Dispose(); [Convert]::ToBase64String($b)
```

## Local development

```powershell
docker compose up -d postgres
# démarrer Ollama et télécharger le modèle (ollama pull qwen3:4b)
# charger .env dans la session PowerShell (voir le guide), puis :
cd backend; mvn spring-boot:run          # ou .\mvnw.cmd si vous avez généré le wrapper : mvn wrapper:wrapper
cd ../frontend; npm ci; npm start        # ng serve avec proxy vers :8080
```

| Service | URL |
|---|---|
| Frontend | http://localhost:4200 |
| Backend | http://localhost:8080 |
| Swagger | http://localhost:8080/swagger-ui/index.html |
| Health | http://localhost:8080/actuator/health |

## Tests

```bash
cd backend && mvn clean verify      # JUnit, Mockito, MockMvc (H2, IA simulée)
cd frontend && npm run build
```

## Documentation

[Architecture](docs/architecture.md) · [Database](docs/database.md) · [API](docs/api.md)

## Deployment

Frontend on Vercel (`frontend/vercel.json`, replace the backend URL), backend on Render (Docker, root `backend`), PostgreSQL on Neon/Render. For deployment, provide a reachable Ollama server with the configured model. Before exposing a public demo: set `SWAGGER_ENABLED=false`, `CORS_ALLOWED_ORIGINS`, a strong `DEMO_PASSWORD` or `SEED_ENABLED=false`, and protect the Ollama endpoint.

## Author

Malak Hajji — [GitHub](https://github.com/malakiies) · [LinkedIn](https://www.linkedin.com/in/hajji-malak)
