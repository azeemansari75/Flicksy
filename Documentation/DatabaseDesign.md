# Database Design

Flicksy uses a **single shared SQL Server database** (`FlicksyDb`) hosted on SQL Server LocalDB (`(localdb)\MSSQLLocalDB`) via Entity Framework Core `11.0.1` (`ConnectionStrings:DbConnection`).

Both backend services connect to `FlicksyDb` with separate scoped `DbContext`s aligned to their domain boundaries:
- **`Auth.Infrastructure.Context.ApplicationDbContext`** → `DbSet<ApplicationUser> Users` mapped to `FlicksyUsers`.
- **`Movies.DAL.Context.MoviesDbContext`** → `DbSet<UserMovie> UserMovies` mapped to `FlicksyMovies`.

Full movie metadata (titles, posters, overviews, videos) is **not** persisted in `FlicksyDb`; it is fetched on demand from TMDB, while `FlicksyMovies` stores only user-to-TMDB-ID relationships.

---

## 1. Entity Relationship Diagram

```mermaid
erDiagram
    FlicksyUsers ||--o{ FlicksyMovies : "owns (ON DELETE CASCADE)"

    FlicksyUsers {
        uniqueidentifier UserId PK
        nvarchar_256 Email "NOT NULL, UNIQUE (IX_FlicksyUsers_Email)"
        nvarchar_500 PasswordHash "NOT NULL"
        nvarchar_100 PersonName "NULL"
        datetime2 CreatedAt "NOT NULL (UTC)"
    }

    FlicksyMovies {
        uniqueidentifier Id PK
        uniqueidentifier UserId FK "NOT NULL -> FlicksyUsers.UserId"
        int TMDBMovieId "NOT NULL"
        nvarchar_20 Type "NOT NULL ('Watchlist' | 'History')"
        datetime2 AddedAt "NULL (UTC, used by Watchlist)"
        datetime2 WatchedAt "NULL (UTC, used by History)"
    }
```

---

## 2. Tables & EF Core Configurations

### `FlicksyUsers`
Configured in `Auth.Infrastructure/Configurations/ApplicationUserConfiguration.cs` for entity `Auth.Core.Entities.ApplicationUser`.

| Column | CLR Property & Default | SQL Type | Nullability & Constraints |
|---|---|---|---|
| `UserId` | `Guid UserId` (`Guid.NewGuid()`) | `uniqueidentifier` | Primary Key (`PK_FlicksyUsers`) |
| `Email` | `string Email` | `nvarchar(256)` | Required, Unique (`IX_FlicksyUsers_Email`); normalized with `Trim().ToLowerInvariant()` |
| `PasswordHash` | `string PasswordHash` | `nvarchar(500)` | Required; salted PBKDF2 hash from `PasswordHasher<ApplicationUser>` |
| `PersonName` | `string? PersonName` | `nvarchar(100)` | Nullable |
| `CreatedAt` | `DateTime CreatedAt` (`DateTime.UtcNow`) | `datetime2` | Required; converted via `UtcDateTimeConverters.UtcDateTime` |

- **Unique Violation Handling (`UsersRepository`):** Catches `DbUpdateException` wrapping `SqlException` numbers `2601` / `2627` referencing `IX_FlicksyUsers_Email`, detaches the failed entity from EF Core's change tracker, and throws `DuplicateEmailException` so `AuthService` returns a `409 Conflict` outcome even under concurrent signups.

---

### `FlicksyMovies`
Configured in `Movies.DAL/Configurations/UserMovieConfiguration.cs` for entity `Movies.BLL.Entities.UserMovie`.

| Column | CLR Property & Default | SQL Type | Nullability & Constraints |
|---|---|---|---|
| `Id` | `Guid Id` (`Guid.NewGuid()`) | `uniqueidentifier` | Primary Key (`PK_FlicksyMovies`) |
| `UserId` | `Guid UserId` | `uniqueidentifier` | Required, Foreign Key → `FlicksyUsers.UserId` (`FK_FlicksyMovies_FlicksyUsers_UserId`, `ON DELETE CASCADE`) |
| `TMDBMovieId` | `int TMDBMovieId` | `int` | Required |
| `Type` | `string Type` | `nvarchar(20)` | Required; check constraint `CK_FlicksyMovies_Type`: `[Type] IN ('Watchlist', 'History')` (`UserMovieTypes`) |
| `AddedAt` | `DateTime? AddedAt` | `datetime2` | Nullable; populated for `Watchlist` rows (`UtcDateTimeConverters.NullableUtcDateTime`) |
| `WatchedAt` | `DateTime? WatchedAt` | `datetime2` | Nullable; populated for `History` rows (`UtcDateTimeConverters.NullableUtcDateTime`) |

#### Indexes on `FlicksyMovies`
1. **`IX_FlicksyMovies_UserId_TMDBMovieId_Watchlist`** (Unique filtered index on `(UserId, TMDBMovieId)` where `[Type] = 'Watchlist'`):
   - Guarantees a user cannot add the same TMDB movie to their Watchlist twice, while permitting unlimited repeated `History` rows for the same movie.
   - `UserMoviesRepository.AddAsync` catches `DbUpdateException` for SQL errors `2601` / `2627` on this index, detaches the entity, and throws `DuplicateWatchlistItemException` (`409 Conflict`).
   - *SQL Tooling Note:* Because `FlicksyMovies` has a filtered index, direct SQL `DELETE` statements via `sqlcmd` must enable `QUOTED_IDENTIFIER` (`sqlcmd -I`).
2. **`IX_FlicksyMovies_UserId_Type`** (Composite non-unique index on `(UserId, Type)`):
   - Optimizes `GetByUserIdAndTypeAsync` queries for Watchlist (`ORDER BY AddedAt DESC`) and History (`ORDER BY WatchedAt DESC`).

---

## 3. UTC Timestamp Serialization

SQL Server `datetime2` does not store timezone/kind metadata. Both `Auth.Infrastructure/Configurations/UtcDateTimeConverters.cs` and `Movies.DAL/Configurations/UtcDateTimeConverters.cs` apply EF Core `ValueConverter`s that normalize written timestamps to UTC and re-tag materialized values with `DateTimeKind.Utc` on read so `System.Text.Json` consistently emits ISO-8601 UTC timestamps ending with `Z`.

---

## 4. Migrations & Schema Ownership Note

- **Migration Location:** `BackendServices/AuthService/Auth.Infrastructure/Migrations/`
  - `20261216173922_InitialFlicksySchema.cs`: Initial schema migration creating `FlicksyUsers`, `FlicksyMovies`, `FK_FlicksyMovies_FlicksyUsers_UserId` (`ReferentialAction.Cascade`), `CK_FlicksyMovies_Type`, and all three indexes, recorded in `__EFMigrationsHistory`.
- **Cross-Service Ownership Note:** `20261216173922_InitialFlicksySchema` created both tables originally inside `Auth.Infrastructure`. Watchlist and History runtime ownership was later moved to `MoviesService` (`MoviesDbContext` / `UserMoviesRepository`), while preserving the existing physical `FlicksyDb` schema, migration history, and SQL Server foreign-key cascade behavior unchanged. `Movies.DAL` intentionally contains no separate migrations.
