using Movies.BLL.DTOs;
using Movies.BLL.Exceptions;
using Movies.BLL.ServiceContracts;
using Microsoft.AspNetCore.Mvc;

namespace Movies.API.Controllers;

[Route("api/movies")]
[ApiController]
public class MoviesController : ControllerBase
{
    private const int MaxTmdbPage = 500;
    private readonly IMoviesService _moviesService;

    public MoviesController(IMoviesService moviesService)
    {
        _moviesService = moviesService;
    }

    [HttpGet("search")]
    [ProducesResponseType(typeof(PagedMoviesResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Search(
        [FromQuery] string? query,
        [FromQuery] int? page,
        [FromQuery] string? language,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(query))
        {
            return BadRequest(new { message = "Query parameter 'query' is required." });
        }

        if (!IsValidPage(page))
        {
            return BadRequest(new { message = $"Query parameter 'page' must be between 1 and {MaxTmdbPage}." });
        }

        return await ExecuteTmdbAsync(
            () => _moviesService.SearchMoviesAsync(query, page, language, cancellationToken));
    }

    [HttpGet("popular")]
    [ProducesResponseType(typeof(PagedMoviesResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Popular(
        [FromQuery] int? page,
        [FromQuery] string? language,
        CancellationToken cancellationToken)
    {
        if (!IsValidPage(page))
        {
            return BadRequest(new { message = $"Query parameter 'page' must be between 1 and {MaxTmdbPage}." });
        }

        return await ExecuteTmdbAsync(
            () => _moviesService.GetPopularMoviesAsync(page, language, cancellationToken));
    }

    [HttpGet("upcoming")]
    [ProducesResponseType(typeof(PagedMoviesResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Upcoming(
        [FromQuery] int? page,
        [FromQuery] string? language,
        CancellationToken cancellationToken)
    {
        if (!IsValidPage(page))
        {
            return BadRequest(new { message = $"Query parameter 'page' must be between 1 and {MaxTmdbPage}." });
        }

        return await ExecuteTmdbAsync(
            () => _moviesService.GetUpcomingMoviesAsync(page, language, cancellationToken));
    }

    [HttpGet("{tmdbMovieId:int}")]
    [ProducesResponseType(typeof(MovieDetailsDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(
        int tmdbMovieId,
        [FromQuery] string? language,
        CancellationToken cancellationToken)
    {
        if (tmdbMovieId <= 0)
        {
            return BadRequest(new { message = "TMDB movie ID must be greater than zero." });
        }

        return await ExecuteTmdbAsync(
            () => _moviesService.GetMovieDetailsAsync(tmdbMovieId, language, cancellationToken));
    }

    [HttpGet("{tmdbMovieId:int}/videos")]
    [ProducesResponseType(typeof(IReadOnlyList<MovieVideoDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetVideos(
        int tmdbMovieId,
        [FromQuery] string? language,
        CancellationToken cancellationToken)
    {
        if (tmdbMovieId <= 0)
        {
            return BadRequest(new { message = "TMDB movie ID must be greater than zero." });
        }

        return await ExecuteTmdbAsync(
            () => _moviesService.GetMovieVideosAsync(tmdbMovieId, language, cancellationToken));
    }

    private static bool IsValidPage(int? page) => !page.HasValue || (page.Value >= 1 && page.Value <= MaxTmdbPage);

    private async Task<IActionResult> ExecuteTmdbAsync<T>(Func<Task<T>> operation)
    {
        try
        {
            T result = await operation();
            return Ok(result);
        }
        catch (TmdbApiException ex)
        {
            int statusCode = ex.ErrorKind switch
            {
                TmdbErrorKind.NotFound => StatusCodes.Status404NotFound,
                TmdbErrorKind.RateLimited => StatusCodes.Status429TooManyRequests,
                TmdbErrorKind.ConfigurationMissing => StatusCodes.Status503ServiceUnavailable,
                TmdbErrorKind.NetworkError => StatusCodes.Status503ServiceUnavailable,
                TmdbErrorKind.Timeout => StatusCodes.Status504GatewayTimeout,
                _ => StatusCodes.Status502BadGateway
            };

            return StatusCode(statusCode, new { message = ex.Message });
        }
    }
}
