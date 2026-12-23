using Movies.BLL.DTOs;

namespace Movies.BLL.ServiceContracts;

// Defines movie discovery, details, search, and trailer operations exposed to MoviesController.
public interface IMoviesService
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
