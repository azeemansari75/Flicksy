# Flicksy

Flicksy is a full-stack movie discovery and trailer-watching web application built with **.NET 11** microservices and a **React + TypeScript** frontend. Users can browse popular movies, search titles via The Movie Database (TMDB), watch official YouTube trailers inside a cinematic modal, and manage a personal **My List** (watchlist), **Watch History**, and **Profile** backed by SQL Server LocalDB.

> **Repository Status Note:** Flicksy is currently configured for local development and verification. No live production deployment is configured in this repository.

---

## Main Features

- **User Authentication & Profile (`AuthService`):**
  - Account registration and login with normalized emails, salted PBKDF2 password hashing (`PasswordHasher<ApplicationUser>`), and HMAC-SHA256 JWT access tokens.
  - Current-user profile retrieval (`GET /api/auth/me`) and display-name updates (`PUT /api/auth/profile`) scoped to verified JWT claims.
  - Login password visibility toggle and automatic session restoration/expiration handling in the frontend.
- **Movie Discovery & Details (`MoviesService` + TMDB API v3):**
  - Infinite-scroll homepage featuring a 5-slide hero banner and deduplicated popular movie rows (`GET /api/movies/popular`).
  - Debounced movie search (`GET /api/movies/search?query=...`) with empty states and infinite pagination.
  - Detailed movie pages (`GET /api/movies/{tmdbMovieId}`) with posters, backdrops, ratings, runtime, genres, and overview.
- **Cinematic Trailer Modal (`TrailerPreviewModal`):**
  - Authenticated users can stream official YouTube trailers (`GET /api/movies/{tmdbMovieId}/videos`) inside a full-screen dark modal supporting Close button, `Escape`, and backdrop-click dismissal with immediate playback stop.
  - Unauthenticated users clicking Play receive a sign-in prompt; titles without YouTube videos show an unavailable-trailer fallback.
- **Watchlist (`My List`) & Watch History (`MoviesService` + SQL Server):**
  - JWT-protected per-user Watchlist (`GET`/`POST`/`DELETE /api/watchlist`) with duplicate conflict protection (`HTTP 409`).
  - JWT-protected Watch History (`GET`/`POST`/`DELETE /api/history`) automatically recorded on trailer playback, ordered newest-first, allowing repeated watches, per-movie removal, full clear, and resilient fallback cards if TMDB metadata is temporarily unavailable.
  - **TV Shows (`/tv-shows`):** Currently implemented as a **Coming Soon** placeholder page; TMDB TV endpoints are not implemented. Removed discovery sections (`Upcoming`, `Trending`, and generic `/api/movies` listing) are intentionally absent.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Backend (.NET 11 / `net11.0`)** | ASP.NET Core Web API, Entity Framework Core `11.0.1` (SQL Server), FluentValidation `12.2.0`, AutoMapper `13.0.1`, ASP.NET Core Identity `PasswordHasher`, `Microsoft.AspNetCore.Authentication.JwtBearer` `11.0.1`, `IExceptionHandler` + `ProblemDetails` |
| **Database** | SQL Server LocalDB (`(localdb)\MSSQLLocalDB`, database `FlicksyDb`) |
| **External APIs** | The Movie Database (TMDB) REST API v3, YouTube Embedded Player |
| **Frontend** | React `19.2`, TypeScript `5.9`, Vite `8` (`vite.config.ts`), React Router `7.9`, TanStack Query `5.90`, Axios `1.13`, Tailwind CSS `4.1`, Framer Motion `12.23`, Lucide React `0.554` |

---

## Screenshots

No screenshot image files are currently stored inside this repository. UI screenshots can be captured from a local session running at `http://localhost:5173` and placed in this folder if desired for portfolio presentation.

---

## Architecture Overview

Flicksy separates authentication/identity from movie discovery and user movie activity across two Web API services sharing one database (`FlicksyDb`), with each backend organized into layered projects:

```text
React SPA (:5173)
  ├──► Auth.API (:5246)   ──► Auth.Core ──► Auth.Infrastructure   ──► FlicksyDb (FlicksyUsers)
  └──► Movies.API (:5098) ──► Movies.BLL ──► Movies.DAL            ──► FlicksyDb (FlicksyMovies)
                                  │
                                  └──► TMDB API v3 (Typed HttpClient + bounded retries)
```

- **Request pipeline:** `GlobalExceptionHandler` → CORS (`FrontendCorsPolicy`) → JWT Bearer Authentication → Authorization → `FluentValidationActionFilter` → Thin Controllers → BLL Services → Repository Interfaces → DAL Repositories.
- For full diagrams and component flows, see [System Architecture](./SystemArchitecture.md).

---

## Project Structure

```text
Flicksy/
├── Flicksy.slnx
├── Flicksy.slnLaunch
├── BackendServices/
│   ├── AuthService/
│   │   ├── Auth.API/              # Controllers, JWT config, FluentValidation filter, GlobalExceptionHandler
│   │   ├── Auth.Core/             # Entities, DTOs, Validators, AutoMapper profile, AuthService, contracts
│   │   └── Auth.Infrastructure/   # ApplicationDbContext, EF config, migrations, UsersRepository
│   └── MoviesService/
│       ├── Movies.API/            # Movies/Watchlist/History controllers, model binder, JWT/CORS/exception setup
│       ├── Movies.BLL/            # Entities, DTOs, Validators, TmdbService, Watchlist/History/Movies services
│       └── Movies.DAL/            # MoviesDbContext, UserMovieConfiguration, UserMoviesRepository
├── Frontend/
│   ├── Frontend.esproj
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.ts
│   └── src/                       # Pages, components, routes, hooks, context, Axios API clients, types
└── Documentation/
    ├── README.md
    ├── SystemArchitecture.md
    ├── APIReference.md
    ├── DatabaseDesign.md
    └── DevelopmentSetup.md
```

---

## Prerequisites & Quick Local Setup

- **.NET SDK 11** (`net11.0`)
- **Node.js & npm**
- **SQL Server LocalDB** (`(localdb)\MSSQLLocalDB`)
- **TMDB v3 API Key**

1. Configure local User Secrets for **both** APIs (`Jwt:SecretKey`, `Jwt:Issuer`, `Jwt:Audience`, `Jwt:ExpirationMinutes`, and `TMDB:ApiKey`) as detailed in [Development Setup](./DevelopmentSetup.md).
2. Apply the EF Core migration to create `FlicksyDb`:
   ```powershell
   dotnet ef database update --project BackendServices/AuthService/Auth.Infrastructure --startup-project BackendServices/AuthService/Auth.API
   ```
3. Start the three applications (either via Visual Studio **Flicksy Full Stack** multi-startup or in three terminals):
   - `Auth.API`: `http://localhost:5246`
   - `Movies.API`: `http://localhost:5098`
   - `Frontend` (`npm install` then `npm run dev` inside `Frontend/`): `http://localhost:5173`

---

## Documentation Index

- [System Architecture](./SystemArchitecture.md) — Service boundaries, layered backend design, JWT flow, TMDB resilience, and frontend integration
- [API Reference](./APIReference.md) — Complete inventory of implemented endpoints, request/response DTOs, validation rules, and error statuses
- [Database Design](./DatabaseDesign.md) — `FlicksyDb` tables, EF Core configurations, constraints, indexes, UTC handling, and migrations
- [Development Setup](./DevelopmentSetup.md) — Step-by-step local configuration, secrets management, startup options, verification commands, and troubleshooting
