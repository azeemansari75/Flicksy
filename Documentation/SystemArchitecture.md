# System Architecture

Flicksy is organized as a multi-service web application separating **identity management (`AuthService`)** from **movie discovery and user movie lists (`MoviesService`)**, paired with a **React + TypeScript single-page application (`Frontend`)**.

---

## 1. High-Level Architecture

```mermaid
flowchart LR
    Browser["React SPA (Vite :5173)"]
    AuthAPI["Auth.API (:5246)"]
    MoviesAPI["Movies.API (:5098)"]
    Db[("SQL Server LocalDB\nFlicksyDb")]
    TMDB["TMDB API v3\napi.themoviedb.org"]
    YT["YouTube Embed Player\nyoutube.com/embed"]

    Browser -->|"HTTP + Bearer JWT\n/api/auth/*"| AuthAPI
    Browser -->|"HTTP/HTTPS + Bearer JWT\n/api/movies/*, /api/watchlist, /api/history"| MoviesAPI
    Browser -->|"Embeds trailer iframe"| YT
    AuthAPI -->|"EF Core (FlicksyUsers)"| Db
    MoviesAPI -->|"EF Core (FlicksyMovies)"| Db
    MoviesAPI -->|"Typed HttpClient + Retry"| TMDB
```

---

## 2. Service & Application Responsibilities

### AuthService (`BackendServices/AuthService/`)
Owns user accounts, credential verification, JWT issuance, and profile management:
- **`Auth.API`** (Web API host): HTTP controllers (`AuthController`), `ClaimsPrincipalExtensions`, `FluentValidationActionFilter`, `GlobalExceptionHandler`, `ConfigureJwtBearerOptions`, CORS policy, and DI composition root (`Program.cs`).
- **`Auth.Core`** (Business Logic & Domain Contracts): `ApplicationUser` entity, request/response DTOs, `LoginRequestValidator` / `RegisterRequestValidator` / `UpdateProfileRequestValidator`, `AuthMappingProfile` (AutoMapper `13.0.1`), `AuthService`, `JwtTokenGenerator`, `JwtOptions`, `DuplicateEmailException`, `IAuthService`, `IJwtTokenGenerator`, and `IUsersRepository`.
- **`Auth.Infrastructure`** (Data Access): `ApplicationDbContext`, `ApplicationUserConfiguration`, `UtcDateTimeConverters`, EF Core migrations (`20261216173922_InitialFlicksySchema`), and `UsersRepository`.

### MoviesService (`BackendServices/MoviesService/`)
Owns TMDB movie discovery/trailers and authenticated user Watchlist and Watch History persistence:
- **`Movies.API`** (Web API host): `MoviesController`, `WatchlistController`, `HistoryController`, `MovieRequestModelBinder`, `ClaimsPrincipalExtensions`, `FluentValidationActionFilter`, `GlobalExceptionHandler`, `JwtValidationOptions`, `ConfigureJwtBearerOptions`, CORS policy, and `Program.cs`.
- **`Movies.BLL`** (Business Logic & Contracts): `UserMovie` entity & `UserMovieTypes`, movie/watchlist/history DTOs, FluentValidation validators (`SearchMoviesRequestValidator`, `PagedMoviesRequestValidator`, `MovieRequestValidator`, `AddToWatchlistRequestValidator`, `AddToHistoryRequestValidator`), `TmdbOptions`, `TmdbApiException`, `DuplicateWatchlistItemException`, `MoviesService`, `TmdbService`, `WatchlistService`, `HistoryService`, and `IUserMoviesRepository`.
- **`Movies.DAL`** (Data Access): `MoviesDbContext`, `UserMovieConfiguration`, `UtcDateTimeConverters`, and `UserMoviesRepository`.

> **Dependency Direction:** `Auth.Core` and `Movies.BLL` define repository interfaces (`IUsersRepository`, `IUserMoviesRepository`) without referencing Infrastructure/DAL or Entity Framework Core. Controllers interact strictly with BLL/Core service interfaces (`IAuthService`, `IMoviesService`, `IWatchlistService`, `IHistoryService`).

### Frontend (`Frontend/`)
React `19` + TypeScript `5` SPA bundled with Vite `8`:
- **Routing (`src/routes/AppRouter.tsx`, `ProtectedRoute.tsx`):** Public routes (`/`, `/search`, `/movie/:id`, `/tv-shows`, `/login`, `/register`, `*` → NotFound) and JWT-protected routes (`/my-list`, `/history`, `/profile`) plus `/tv/:id` redirecting to `/`.
- **Auth State (`src/context/AuthContext.tsx`, `src/services/auth/tokenStorage.ts`):** Persists `flicksy_token`, `flicksy_token_expires_at`, and `flicksy_user` in `localStorage`, verifies stored tokens on startup via `GET /api/auth/me`, and exposes `login`, `register`, `logout`, `refreshUser`, and `setAuthenticatedUser`.
- **HTTP Clients (`src/services/api/authApiClient.ts`, `moviesApiClient.ts`):** Separate Axios instances targeting `VITE_AUTH_API_BASE_URL` (`:5246`) and `VITE_MOVIES_API_BASE_URL` (`:5098`), both attaching `Authorization: Bearer <token>` and coordinating `401` session cleanup via `notifyAuthUnauthorized()` (ignoring expected `401`s from `/api/auth/login` and `/api/auth/register`).
- **State & Caching (`@tanstack/react-query`):** Infinite queries for Homepage popular rows and Search, detail queries (`useQueries` throttled to 3 concurrent requests), and `useWatchlist` / `useWatchHistory` custom hooks.

---

## 3. Backend Request Execution Pipeline

Both `Auth.API` and `Movies.API` execute the same layered request lifecycle:

```text
HTTP Request
  └──► UseExceptionHandler (GlobalExceptionHandler + IProblemDetailsService)
         └──► UseCors ("FrontendCorsPolicy")
                └──► UseAuthentication (JwtBearer, ClockSkew = Zero)
                       └──► UseAuthorization ([Authorize] endpoints)
                              └──► FluentValidationActionFilter (IValidator<T>)
                                     └──► Thin Controller (ClaimsPrincipalExtensions.TryGetUserId)
                                            └──► BLL Service (Argument guards + business rules)
                                                   └──► Repository Interface
                                                          └──► DAL Repository (EF Core)
                                                                 └──► SQL Server (FlicksyDb)
```

1. **Exception Handling:** Unhandled exceptions and TMDB failures (`Movies.API`) are intercepted by `GlobalExceptionHandler`, which handles client-aborted cancellations (`499` when `RequestAborted` is set) and writes RFC-7807 `ProblemDetails` with a `message` extension while keeping internal details out of responses and logs.
2. **Automatic Validation:** `FluentValidationActionFilter` inspects action arguments via reflection, resolves registered `IValidator<T>` services, and returns HTTP `400` (`ValidationProblemDetails`) before the controller executes if validation fails.
3. **Custom Route+Query Binding (`MovieRequestModelBinder`):** Combines route `{tmdbMovieId:int}` and query `?language=...` into a single `MovieRequestDto` so `MovieRequestValidator` validates route IDs consistently on `/api/movies/{id}`, `/api/movies/{id}/videos`, `DELETE /api/watchlist/{id}`, and `DELETE /api/history/{id}`.

---

## 4. Authentication & JWT Flow

```mermaid
sequenceDiagram
    participant U as User / Browser
    participant A as Auth.API (:5246)
    participant M as Movies.API (:5098)
    participant DB as FlicksyDb

    U->>A: POST /api/auth/login (email, password)
    A->>DB: Lookup user by normalized email
    A->>A: Verify PBKDF2 PasswordHash & mint HMAC-SHA256 JWT
    A-->>U: 200 OK { accessToken, expiresAt, user }
    U->>U: Store token in localStorage

    U->>M: GET /api/watchlist (Authorization: Bearer <token>)
    M->>M: Validate Issuer, Audience, Signature, Lifetime (ClockSkew=0)
    M->>M: TryGetUserId (NameIdentifier -> sub fallback)
    M->>DB: SELECT FlicksyMovies WHERE UserId=@id AND Type='Watchlist'
    M-->>U: 200 OK [ { tmdbMovieId, addedAt } ]
```

- **Token Claims Issued by `JwtTokenGenerator`:** `sub` (`UserId`), `email`, `jti`, `iat` (Unix seconds `Integer64`), `nbf`, `exp`, `iss`, and `aud`.
- **Shared Symmetric Secret:** `Auth.API` signs tokens using `Jwt:SecretKey` (`>= 32` bytes), and both `Auth.API` and `Movies.API` validate incoming Bearer tokens using the same `Jwt:SecretKey`, `Jwt:Issuer`, and `Jwt:Audience` with `ClockSkew = TimeSpan.Zero`.
- **Claim Extraction (`ClaimsPrincipalExtensions.TryGetUserId`):** Checks `ClaimTypes.NameIdentifier` first (ASP.NET Core's default inbound claim mapping for `sub`), falling back to raw `JwtRegisteredClaimNames.Sub`, and validates a non-empty `Guid`.

---

## 5. Watchlist & Watch History Flows

Both features share the `FlicksyMovies` table (`Type = 'Watchlist'` or `'History'`) in `FlicksyDb`, owned by `MoviesService`:

- **Watchlist:**
  - `WatchlistService.AddToWatchlistAsync` checks for an existing row and also catches `DuplicateWatchlistItemException` translated by `UserMoviesRepository` from SQL Server unique-index violations (`2601`/`2627` on `IX_FlicksyMovies_UserId_TMDBMovieId_Watchlist`), returning HTTP `409 Conflict`.
  - `MyListPage` renders saved movies by querying `GET /api/watchlist` and resolving movie details from `GET /api/movies/{tmdbMovieId}`.
- **Watch History:**
  - Recorded automatically in `TrailerPreviewModal` when an authenticated user opens a playable trailer (`useWatchHistory.recordWatch`), without failing playback if history logging fails.
  - Multiple watches of the same movie are allowed (`History` has no unique movie-per-user index) and are returned newest-first (`ORDER BY WatchedAt DESC`).
  - `HistoryPage` loads saved `(tmdbMovieId, watchedAt)` entries independently from TMDB, deduplicates IDs, throttles detail lookups via `withDetailConcurrencyLimit` (max `3` concurrent calls), and falls back gracefully (`Movie #{id}`, watched timestamp, `"Metadata temporarily unavailable"`, per-card `Retry`, and fallback `Play Trailer` / `Remove`) if any TMDB metadata request fails.

---

## 6. TMDB API & YouTube Trailer Integration

- **Typed Client & Pooling (`Movies.BLL/DependencyInjection.cs`):** `TmdbService` uses `IHttpClientFactory` backed by a configured `SocketsHttpHandler` (`PooledConnectionLifetime = 2m`, `PooledConnectionIdleTimeout = 30s`, `ConnectTimeout = 10s`, `MaxConnectionsPerServer = 6`, `SetHandlerLifetime = InfiniteTimeSpan`) to avoid stale keep-alive socket resets and limit concurrent outbound sockets.
- **Transient Retries (`TmdbService.GetFromTmdbAsync`):** Performs up to `2` retries (`3` total attempts) with exponential backoff + jitter (`200ms`/`500ms` + `25..124ms`) for transient failures (`HttpRequestException`, per-attempt HttpClient timeouts, HTTP `408`, `5xx`, and `429` honoring `Retry-After` up to `5s`). Never retries caller cancellations, configuration errors, JSON errors, or `400`/`401`/`403`/`404` responses.
- **YouTube Playback (`TrailerPreviewModal.tsx`):** Calls `GET /api/movies/{id}/videos`, picks the best YouTube video (`Trailer + official` → `Trailer` → `Teaser` → first valid YouTube key matching `/^[A-Za-z0-9_-]{6,32}$/`), renders `https://www.youtube.com/embed/{key}?autoplay=1&rel=0&playsinline=1`, and resets `iframe.src = 'about:blank'` immediately on close (`X`, `Escape`, or backdrop click) to halt playback with no trailing audio.
