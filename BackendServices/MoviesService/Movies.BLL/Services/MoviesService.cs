using Movies.BLL.DTOs;
using Movies.BLL.ServiceContracts;

namespace Movies.BLL.Services;

public class MoviesService : IMoviesService
{
    private readonly ITmdbService _tmdbService;

    public MoviesService(ITmdbService tmdbService)
    {
        _tmdbService = tmdbService;
    }

    public Task<PagedMoviesResponseDto> SearchMoviesAsync(
        string query,
        int? page = null,
        string? language = null,
        CancellationToken cancellationToken = default)
    {
        return _tmdbService.SearchMoviesAsync(query, page, language, cancellationToken);
    }

    public Task<PagedMoviesResponseDto> GetPopularMoviesAsync(
        int? page = null,
        string? language = null,
        CancellationToken cancellationToken = default)
    {
        return _tmdbService.GetPopularMoviesAsync(page, language, cancellationToken);
    }

    public Task<PagedMoviesResponseDto> GetUpcomingMoviesAsync(
        int? page = null,
        string? language = null,
        CancellationToken cancellationToken = default)
    {
        return _tmdbService.GetUpcomingMoviesAsync(page, language, cancellationToken);
    }

    public Task<MovieDetailsDto> GetMovieDetailsAsync(
        int tmdbMovieId,
        string? language = null,
        CancellationToken cancellationToken = default)
    {
        return _tmdbService.GetMovieDetailsAsync(tmdbMovieId, language, cancellationToken);
    }

    public Task<IReadOnlyList<MovieVideoDto>> GetMovieVideosAsync(
        int tmdbMovieId,
        string? language = null,
        CancellationToken cancellationToken = default)
    {
        return _tmdbService.GetMovieVideosAsync(tmdbMovieId, language, cancellationToken);
    }
}
