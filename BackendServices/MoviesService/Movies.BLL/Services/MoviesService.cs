using AutoMapper;
using Movies.BLL.DTOs;
using Movies.BLL.ServiceContracts;
using Movies.DAL.Entities;
using Movies.DAL.RepositoryContracts;

namespace Movies.BLL.Services;

public class MoviesService : IMoviesService
{
    private readonly ITmdbService _tmdbService;
    private readonly IMoviesRepository _moviesRepository;
    private readonly IMapper _mapper;

    public MoviesService(
        ITmdbService tmdbService,
        IMoviesRepository moviesRepository,
        IMapper mapper)
    {
        _tmdbService = tmdbService;
        _moviesRepository = moviesRepository;
        _mapper = mapper;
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

    public async Task<MovieDetailsDto> GetMovieDetailsAsync(
        int tmdbMovieId,
        string? language = null,
        CancellationToken cancellationToken = default)
    {
        MovieDetailsDto details = await _tmdbService.GetMovieDetailsAsync(tmdbMovieId, language, cancellationToken);

        Movie movieIdentity = _mapper.Map<Movie>(details);
        await _moviesRepository.GetOrCreateAsync(movieIdentity, cancellationToken);

        return details;
    }
}
