# API Reference

Flicksy exposes HTTP/JSON REST endpoints across two backend services:

- **Auth.API:** Base URL `http://localhost:5246` (route prefix `/api/auth`)
- **Movies.API:** Base URL `http://localhost:5098` (route prefixes `/api/movies`, `/api/watchlist`, `/api/history`)

> **CORS Policy (`FrontendCorsPolicy`):** Allows methods `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS` and headers `Authorization`, `Content-Type` from origins configured in `Cors:AllowedOrigins` (`http://localhost:5173` in development).

---

## Common Error Formats

### Validation Errors (`400 Bad Request`)
Produced automatically by `FluentValidationActionFilter` or ASP.NET Core `[ApiController]` model binding:

```json
{
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "Email": ["A valid email address is required."]
  }
}
```

### Application / Exception Errors
- Business-outcome responses (such as duplicate conflicts, wrong login credentials, or missing records) return `{ "message": "..." }`.
- Unhandled server errors and TMDB failures return RFC-7807 `ProblemDetails` from `GlobalExceptionHandler` with an additional `message` property:

| Exception / `TmdbErrorKind` | HTTP Status | Response `title` |
|---|---|---|
| `TmdbErrorKind.NotFound` | `404` | `Movie resource not found.` |
| `TmdbErrorKind.RateLimited` | `429` | `TMDB rate limit exceeded.` |
| `TmdbErrorKind.ConfigurationMissing` | `503` | `TMDB service unavailable.` |
| `TmdbErrorKind.NetworkError` | `503` | `TMDB service unavailable.` |
| `TmdbErrorKind.Timeout` | `504` | `TMDB request timed out.` |
| `TmdbErrorKind.InvalidApiKey` / `UpstreamServerError` / `UpstreamError` / `DeserializationError` | `502` | `TMDB upstream error.` |
| Unhandled exceptions (`Auth.API` & `Movies.API`) | `500` | `An unexpected error occurred.` |

- **Client-Aborted Requests (`499 ClientClosedRequest`):** When `HttpContext.RequestAborted.IsCancellationRequested` is triggered before a response has started, `GlobalExceptionHandler` in both `Auth.API` and `Movies.API` stops processing and sets status `499` (`StatusCodes.Status499ClientClosedRequest`) with no JSON body instead of returning `500`.

---

## Auth.API (`AuthController` — `/api/auth`)

### `POST /api/auth/register`
Creates a new user account with normalized email and salted PBKDF2 password hash.

- **Authentication:** Public
- **Request Body (`RegisterRequestDto`):**
  ```json
  {
    "email": "user@example.com",
    "password": "Password123!",
    "personName": "Sample User"
  }
  ```
- **Validation (`RegisterRequestValidator`):**
  - `email`: Required (`NotEmpty`), max `256` characters, valid email format.
  - `password`: Required (`NotEmpty`), `8`–`500` characters.
  - `personName`: Optional (`string?`), max `100` characters when provided.
- **Responses:**
  - `201 Created` (`UserResponseDto`):
    ```json
    {
      "userId": "00000000-0000-0000-0000-000000000000",
      "email": "user@example.com",
      "personName": "Sample User",
      "createdAt": "2026-12-27T00:00:00Z"
    }
    ```
  - `400 Bad Request`: Validation failure (`ValidationProblemDetails`) or failed registration `{ "message": "..." }`.
  - `409 Conflict`: Email already registered `{ "message": "A user with this email already exists." }`.

---

### `POST /api/auth/login`
Authenticates email/password credentials and issues an HMAC-SHA256 JWT access token.

- **Authentication:** Public
- **Request Body (`LoginRequestDto`):**
  ```json
  {
    "email": "user@example.com",
    "password": "Password123!"
  }
  ```
- **Validation (`LoginRequestValidator`):**
  - `email`: Required (`NotEmpty`), max `256` characters, valid email format.
  - `password`: Required (`NotEmpty`), max `500` characters.
- **Responses:**
  - `200 OK` (`LoginResponseDto`):
    ```json
    {
      "accessToken": "<jwt-token>",
      "expiresAt": "2026-12-27T01:00:00Z",
      "user": {
        "userId": "00000000-0000-0000-0000-000000000000",
        "email": "user@example.com",
        "personName": "Sample User",
        "createdAt": "2026-12-27T00:00:00Z"
      }
    }
    ```
  - `400 Bad Request`: Validation failure.
  - `401 Unauthorized`: `{ "message": "Invalid email or password." }`.

---

### `GET /api/auth/me`
Retrieves the authenticated user's profile based strictly on the JWT `NameIdentifier` / `sub` claim.

- **Authentication:** Required (`[Authorize]` Bearer JWT)
- **Responses:**
  - `200 OK`: `UserResponseDto`
  - `401 Unauthorized`: Missing, invalid, expired token, or missing/empty user GUID claim.
  - `404 Not Found`: `{ "message": "User not found." }` (e.g., user deleted after token issuance).

---

### `PUT /api/auth/profile`
Updates only the authenticated user's `personName` (blank/whitespace input clears `personName` to `null`).

- **Authentication:** Required (`[Authorize]` Bearer JWT)
- **Request Body (`UpdateProfileRequestDto`):**
  ```json
  {
    "personName": "Updated Name"
  }
  ```
- **Validation (`UpdateProfileRequestValidator`):**
  - `personName`: Optional (`string?`), max `100` characters when provided.
- **Responses:**
  - `200 OK`: Updated `UserResponseDto`
  - `400 Bad Request`: Validation failure.
  - `401 Unauthorized`: Missing or invalid JWT.
  - `404 Not Found`: `{ "message": "User not found." }`.

---

## Movies.API — Discovery (`MoviesController` — `/api/movies`)

> **Removed Endpoints:** `Upcoming`, `Trending`, and a generic `/api/movies` listing endpoint were intentionally removed and return `404 Not Found`.

### `GET /api/movies/search`
Searches TMDB movies by text query.

- **Authentication:** Public
- **Query Parameters (`SearchMoviesRequestDto`):**
  - `query` (`string`, required via `SearchMoviesRequestValidator`)
  - `page` (`int?`, optional; must be `1`–`500` when supplied)
  - `language` (`string?`, optional, forwarded to TMDB)
- **Responses:**
  - `200 OK` (`PagedMoviesResponseDto`):
    ```json
    {
      "page": 1,
      "total_pages": 1,
      "total_results": 1,
      "results": [
        {
          "id": 27205,
          "title": "Inception",
          "original_title": "Inception",
          "overview": "...",
          "poster_path": "/...",
          "backdrop_path": "/...",
          "release_date": "2010-07-15",
          "vote_average": 8.4,
          "vote_count": 35000,
          "popularity": 100.5,
          "original_language": "en",
          "adult": false,
          "genre_ids": [28, 878, 12]
        }
      ]
    }
    ```
  - `400 Bad Request`: Missing/blank `query` or `page` outside `1`–`500`.
  - `429` / `502` / `503` / `504`: Mapped TMDB errors (`ProblemDetails`).

---

### `GET /api/movies/popular`
Returns a page of popular movies from TMDB.

- **Authentication:** Public
- **Query Parameters (`PagedMoviesRequestDto`):**
  - `page` (`int?`, optional; `1`–`500` when supplied)
  - `language` (`string?`, optional)
- **Responses:**
  - `200 OK`: `PagedMoviesResponseDto`
  - `400 Bad Request`: `page` outside `1`–`500`.
  - `429` / `502` / `503` / `504`: Mapped TMDB errors (`ProblemDetails`).

---

### `GET /api/movies/{tmdbMovieId:int}`
Fetches full movie details from TMDB.

- **Authentication:** Public
- **Parameters (`MovieRequestDto` bound by `MovieRequestModelBinder`):**
  - Route `tmdbMovieId` (`int`, must be `> 0` via `MovieRequestValidator`; non-integer segments fail the `:int` route constraint with `404`)
  - Query `language` (`string?`, optional)
- **Responses:**
  - `200 OK` (`MovieDetailsDto`): Includes `id`, `title`, `original_title`, `overview`, `tagline`, `poster_path`, `backdrop_path`, `release_date`, `runtime`, `status`, `vote_average`, `vote_count`, `popularity`, `original_language`, `adult`, `budget`, `revenue`, `homepage`, `imdb_id`, and `genres` (`[{ "id", "name" }]`).
  - `400 Bad Request`: `tmdbMovieId <= 0`.
  - `404 Not Found`: Movie ID not found on TMDB (`ProblemDetails`) or non-integer route segment.
  - `429` / `502` / `503` / `504`: Mapped TMDB errors (`ProblemDetails`).

---

### `GET /api/movies/{tmdbMovieId:int}/videos`
Fetches trailers and promotional video entries for a TMDB movie.

- **Authentication:** Public
- **Parameters (`MovieRequestDto`):** Route `tmdbMovieId` (`> 0`), optional query `language`.
- **Responses:**
  - `200 OK`: Array of `MovieVideoDto`:
    ```json
    [
      {
        "id": "533ec654c3a36854480003eb",
        "name": "Official Trailer",
        "key": "dfeUzm6KF4g",
        "site": "YouTube",
        "type": "Trailer",
        "official": true,
        "published_at": "2014-09-25T00:00:00Z",
        "iso_639_1": "en",
        "iso_3166_1": "US",
        "youTubeUrl": "https://www.youtube.com/watch?v=dfeUzm6KF4g"
      }
    ]
    ```
  - `400 Bad Request`: `tmdbMovieId <= 0`.
  - `404 Not Found`: Movie not found on TMDB or non-integer route.

---

## Movies.API — Watchlist (`WatchlistController` — `/api/watchlist`)

All Watchlist endpoints require `[Authorize]` and scope records strictly to the authenticated user's JWT `UserId`.

### `POST /api/watchlist`
Adds a movie to the authenticated user's Watchlist.

- **Authentication:** Required (`[Authorize]`)
- **Request Body (`AddToWatchlistRequestDto`):**
  ```json
  {
    "tmdbMovieId": 550
  }
  ```
- **Validation (`AddToWatchlistRequestValidator`):** `tmdbMovieId > 0`.
- **Responses:**
  - `201 Created` (`WatchlistItemResponseDto`):
    ```json
    {
      "tmdbMovieId": 550,
      "addedAt": "2026-12-27T00:00:00Z"
    }
    ```
  - `400 Bad Request`: `tmdbMovieId <= 0`.
  - `401 Unauthorized`: Missing or invalid JWT.
  - `409 Conflict`: `{ "message": "Movie is already in your watchlist." }`.

---

### `GET /api/watchlist`
Retrieves all Watchlist entries for the authenticated user, ordered newest `addedAt` first.

- **Authentication:** Required (`[Authorize]`)
- **Responses:**
  - `200 OK`: Array of `WatchlistItemResponseDto` (`[{ "tmdbMovieId", "addedAt" }]`).
  - `401 Unauthorized`: Missing or invalid JWT.

---

### `DELETE /api/watchlist/{tmdbMovieId:int}`
Removes the specified movie from the authenticated user's Watchlist without affecting Watch History entries.

- **Authentication:** Required (`[Authorize]`)
- **Parameters (`MovieRequestDto`):** Route `tmdbMovieId` (`> 0` via `MovieRequestValidator`; non-integer segments fail the `:int` route constraint and return `404` before model binding).
- **Responses:**
  - `204 No Content`: Removed successfully.
  - `400 Bad Request`: `tmdbMovieId <= 0`.
  - `401 Unauthorized`: Missing or invalid JWT.
  - `404 Not Found`: `{ "message": "Watchlist item not found." }` (including if the item belongs to another user), or non-integer route segment failing the `:int` constraint.

---

## Movies.API — Watch History (`HistoryController` — `/api/history`)

All Watch History endpoints require `[Authorize]` and scope records strictly to the authenticated user's JWT `UserId`.

### `POST /api/history`
Logs a movie watch event for the authenticated user. Repeated entries for the same `tmdbMovieId` are allowed.

- **Authentication:** Required (`[Authorize]`)
- **Request Body (`AddToHistoryRequestDto`):**
  ```json
  {
    "tmdbMovieId": 550
  }
  ```
- **Validation (`AddToHistoryRequestValidator`):** `tmdbMovieId > 0`.
- **Responses:**
  - `201 Created` (`WatchHistoryItemResponseDto`):
    ```json
    {
      "tmdbMovieId": 550,
      "watchedAt": "2026-12-27T00:00:00Z"
    }
    ```
  - `400 Bad Request`: `tmdbMovieId <= 0`.
  - `401 Unauthorized`: Missing or invalid JWT.

---

### `GET /api/history`
Retrieves the authenticated user's Watch History ordered newest `watchedAt` first.

- **Authentication:** Required (`[Authorize]`)
- **Responses:**
  - `200 OK`: Array of `WatchHistoryItemResponseDto` (`[{ "tmdbMovieId", "watchedAt" }]`).
  - `401 Unauthorized`: Missing or invalid JWT.

---

### `DELETE /api/history/{tmdbMovieId:int}`
Deletes all Watch History entries matching `tmdbMovieId` for the authenticated user while leaving Watchlist rows untouched.

- **Authentication:** Required (`[Authorize]`)
- **Parameters (`MovieRequestDto`):** Route `tmdbMovieId` (`> 0` via `MovieRequestValidator`; non-integer segments fail the `:int` route constraint and return `404` before model binding).
- **Responses:**
  - `204 No Content`: One or more matching entries deleted.
  - `400 Bad Request`: `tmdbMovieId <= 0`.
  - `401 Unauthorized`: Missing or invalid JWT.
  - `404 Not Found`: `{ "message": "History entries for the specified movie were not found." }`, or non-integer route segment failing the `:int` constraint.

---

### `DELETE /api/history`
Deletes every Watch History entry belonging to the authenticated user while leaving Watchlist rows untouched.

- **Authentication:** Required (`[Authorize]`)
- **Responses:**
  - `204 No Content`: History cleared (also returns `204` if history was already empty).
  - `401 Unauthorized`: Missing or invalid JWT.
