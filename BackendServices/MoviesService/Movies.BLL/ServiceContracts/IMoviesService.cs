using Movies.BLL.DTOs;

namespace Movies.BLL.ServiceContracts;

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

    Task<PagedMoviesResponseDto> GetUpcomingMoviesAsync(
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
