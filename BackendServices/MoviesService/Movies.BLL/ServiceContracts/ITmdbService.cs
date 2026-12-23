using Movies.BLL.DTOs;

namespace Movies.BLL.ServiceContracts;

// Defines operations for calling the external TMDB movie API.
public interface ITmdbService
{
    Task<PagedMoviesResponseDto> SearchMoviesAsync(
        string query,
        int? page = null,
        string? language = null,
        CancellationToken cancellationToken = default);

    Task<PagedMoviesResponseDto> GetPopularMoviesAsync(
        int? page = null,
        string? language = null,
        CancellationToken cancellationToken = default);

    Task<MovieDetailsDto> GetMovieDetailsAsync(
        int tmdbMovieId,
        string? language = null,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<MovieVideoDto>> GetMovieVideosAsync(
        int tmdbMovieId,
        string? language = null,
        CancellationToken cancellationToken = default);
}
