# Development Setup

This guide explains how to configure and run Flicksy locally on Windows.

---

## 1. Prerequisites

| Requirement | Verified Version / Details |
|---|---|
| **.NET SDK** | **.NET 11** (`net11.0`, verified with SDK `11.0.101`) |
| **Node.js & npm** | Node.js LTS + npm (for Vite `8`, React `19`, TypeScript `5.9`) |
| **Database** | SQL Server LocalDB (`(localdb)\MSSQLLocalDB`) |
| **External API** | TMDB v3 API Key (from [themoviedb.org](https://www.themoviedb.org/)) |
| **IDE (Optional)** | Visual Studio 2026 (supports `Flicksy.slnx` and `Flicksy.slnLaunch` multi-startup) |

---

## 2. Database Setup

Both `Auth.API` and `Movies.API` connect to the same database via `ConnectionStrings:DbConnection` configured in `appsettings.json`:

```json
"ConnectionStrings": {
  "DbConnection": "Server=(localdb)\\MSSQLLocalDB;Database=FlicksyDb;Trusted_Connection=True;TrustServerCertificate=True;"
}
```

Ensure LocalDB is running and apply the existing migration from the repository root (`Flicksy/`):

```powershell
sqllocaldb start MSSQLLocalDB
dotnet ef database update --project BackendServices/AuthService/Auth.Infrastructure --startup-project BackendServices/AuthService/Auth.API
```

*(If `dotnet-ef` is not installed globally, install it via `dotnet tool install --global dotnet-ef`.)*

---

## 3. Configuration & Secrets Setup

**Never commit real secrets or API keys into `appsettings.json` or Git.** Both backend APIs use `.NET User Secrets` in `Development` (and environment variables in non-development environments).

### Development vs. Production Configuration

| Setting | Local Development | Production / Deployment |
|---|---|---|
| `Jwt:SecretKey` | .NET User Secrets (`Auth.API` & `Movies.API` must match) | Environment variable `Jwt__SecretKey` (`>= 32` UTF-8 bytes) |
| `Jwt:Issuer` / `Audience` | `appsettings.json` (`Flicksy.AuthService` / `Flicksy.Client`) | Configuration / environment variables |
| `Jwt:ExpirationMinutes` | `Auth.API/appsettings.json` (`60`) | Configuration / environment variables |
| `TMDB:ApiKey` | `Movies.API` User Secrets | Environment variable `TMDB__ApiKey` |
| `Cors:AllowedOrigins` | `appsettings.Development.json` (`["http://localhost:5173"]`) | Explicit deployed origins via config/env (`appsettings.json` defaults to `[]`) |
| `ConnectionStrings:DbConnection` | LocalDB Windows Auth in `appsettings.json` | Encrypted secret / env var `ConnectionStrings__DbConnection` |
| Frontend API URLs | Defaults (`http://localhost:5246`, `http://localhost:5098`) or `Frontend/.env` | `VITE_AUTH_API_BASE_URL` & `VITE_MOVIES_API_BASE_URL` at build time |

### Configure User Secrets (Required Before First Run)

Use a strong `Jwt:SecretKey` of **at least 32 UTF-8 bytes** (256 bits) and configure the **exact same JWT key** in both `Auth.API` and `Movies.API` (both projects fail fast at startup if JWT settings are invalid):

```powershell
# 1. Auth.API (UserSecretsId: 4f8e1a2c-7d39-4e61-9b14-2c5a8f0d3e71)
dotnet user-secrets set "Jwt:SecretKey" "YOUR_DEV_JWT_SECRET_KEY_AT_LEAST_32_BYTES_LONG" --project BackendServices/AuthService/Auth.API/Auth.API.csproj

# 2. Movies.API (UserSecretsId: 7b2d6f4e-9c1a-4b88-8e53-1f0d3c6a9e12)
dotnet user-secrets set "Jwt:SecretKey" "YOUR_DEV_JWT_SECRET_KEY_AT_LEAST_32_BYTES_LONG" --project BackendServices/MoviesService/Movies.API/Movies.API.csproj
dotnet user-secrets set "TMDB:ApiKey" "YOUR_TMDB_V3_API_KEY" --project BackendServices/MoviesService/Movies.API/Movies.API.csproj
```

Optional overrides already present in `appsettings.json`:
- `TMDB:BaseUrl` defaults to `https://api.themoviedb.org/3/`
- `TMDB:TimeoutSeconds` defaults to `15`

### Frontend Environment Setup

Install npm dependencies inside `Frontend/`:

```powershell
cd Frontend
npm install
```

`Frontend/.env.example` documents the supported Vite variables (the frontend defaults to these exact URLs when no `.env` file is present):

```env
VITE_AUTH_API_BASE_URL=http://localhost:5246
VITE_MOVIES_API_BASE_URL=http://localhost:5098
```

---

## 4. Running the Complete Application

### Development Ports

| Application | HTTP URL | Notes |
|---|---|---|
| **Auth.API** | `http://localhost:5246` | Configured in `Auth.API/Properties/launchSettings.json` (`http` profile) |
| **Movies.API** | `http://localhost:5098` | `http` profile (`https` profile also exposes `https://localhost:7231;http://localhost:5098`) |
| **Frontend (Vite)** | `http://localhost:5173` | `strictPort: true` in `Frontend/vite.config.ts` |

### Option A: Visual Studio Multi-Project Startup
1. Open `Flicksy.slnx` in Visual Studio.
2. Select the **`Flicksy Full Stack`** startup profile (defined in `Flicksy.slnLaunch`).
3. Press **F5** / **Start** to launch `Auth.API` (`http`), `Movies.API` (`http`), and `Frontend` (`Frontend/.vscode/dev-launcher.mjs`), which opens `http://localhost:5173`.

### Option B: Separate Terminals (CLI)

Terminal 1 (`Auth.API`):
```powershell
dotnet run --launch-profile http --project BackendServices/AuthService/Auth.API/Auth.API.csproj
```

Terminal 2 (`Movies.API`):
```powershell
dotnet run --launch-profile http --project BackendServices/MoviesService/Movies.API/Movies.API.csproj
```

Terminal 3 (`Frontend`):
```powershell
cd Frontend
npm run dev
```

Alternatively, from `Frontend/` in Windows PowerShell, `Frontend/.vscode/dev-launcher.mjs` can launch both backend APIs and Vite together:

```powershell
$env:FLICKSY_ORCHESTRATE_BACKENDS="true"; node .vscode/dev-launcher.mjs
```

---

## 5. Build & Quality Verification Commands

```powershell
# Backend full solution build (from repository root)
dotnet build Flicksy.slnx --no-restore

# Frontend typecheck, lint, and production build (from Frontend/)
npm run typecheck
npm run lint
npm run build
```

> **Note:** `Auth.Core.csproj` intentionally uses `AutoMapper 13.0.1`, which emits `NU1903` package advisory warnings during `.NET` restore/build.

---

## 6. Common Errors & Troubleshooting

- **`InvalidOperationException: JWT SecretKey is not configured...` on startup:**
  - `Jwt:SecretKey` is missing or shorter than 32 UTF-8 bytes in User Secrets for `Auth.API` or `Movies.API`. Re-run `dotnet user-secrets set "Jwt:SecretKey" ...` for **both** API projects using the same key.
- **`401 Unauthorized` from `Movies.API` even after successful login on `Auth.API`:**
  - `Auth.API` and `Movies.API` have different `Jwt:SecretKey`, `Jwt:Issuer`, or `Jwt:Audience` values. Ensure both projects use the exact same JWT configuration.
- **`503 Service Unavailable` / `"TMDB API key is not configured."`:**
  - `TMDB:ApiKey` is missing in `Movies.API` User Secrets (`--project BackendServices/MoviesService/Movies.API/Movies.API.csproj`).
- **SQL Server / LocalDB connection errors:**
  - Run `sqllocaldb start MSSQLLocalDB` and verify `FlicksyDb` exists (`dotnet ef database update ...`).
- **Browser CORS errors calling `:5246` or `:5098`:**
  - Ensure both APIs are running with `ASPNETCORE_ENVIRONMENT=Development` (so `appsettings.Development.json` enables `http://localhost:5173`) and that you access Vite via `http://localhost:5173` (not `127.0.0.1:5173`).
- **`Port 5173 is already in use`:**
  - `vite.config.ts` sets `strictPort: true`. Stop any running Node/Vite process on port `5173` before restarting.
- **`sqlcmd` fails deleting from `FlicksyMovies` (`QUOTED_IDENTIFIER` error 1934):**
  - Pass `-I` (`sqlcmd -I -S "(localdb)\MSSQLLocalDB" -d "FlicksyDb" ...`) because `FlicksyMovies` uses a filtered unique index.
