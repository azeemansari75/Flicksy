using Microsoft.AspNetCore.Mvc;
using Movies.API.ModelBinding;
using Movies.BLL.DTOs;
using Movies.BLL.DTOs.Requests;
using Movies.BLL.Exceptions;
using Movies.BLL.ServiceContracts;

namespace Movies.API.Controllers;

[Route("api/movies")]
[ApiController]
public class MoviesController : ControllerBase
{
    private readonly IMoviesService _moviesService;

    public MoviesController(IMoviesService moviesService)
    {
        _moviesService = moviesService;
    }

    [HttpGet("search")]
    [ProducesResponseType(typeof(PagedMoviesResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Search(
        [FromQuery] SearchMoviesRequestDto request,
        CancellationToken cancellationToken)
    {
        return await ExecuteTmdbAsync(
            () => _moviesService.SearchMoviesAsync(request.Query!, request.Page, request.Language, cancellationToken));
    }

    [HttpGet("popular")]
    [ProducesResponseType(typeof(PagedMoviesResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Popular(
        [FromQuery] PagedMoviesRequestDto request,
        CancellationToken cancellationToken)
    {
        return await ExecuteTmdbAsync(
            () => _moviesService.GetPopularMoviesAsync(request.Page, request.Language, cancellationToken));
    }

    [HttpGet("upcoming")]
    [ProducesResponseType(typeof(PagedMoviesResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Upcoming(
        [FromQuery] PagedMoviesRequestDto request,
        CancellationToken cancellationToken)
    {
        return await ExecuteTmdbAsync(
            () => _moviesService.GetUpcomingMoviesAsync(request.Page, request.Language, cancellationToken));
    }

    [HttpGet("{tmdbMovieId:int}")]
    [ProducesResponseType(typeof(MovieDetailsDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(
        [ModelBinder(BinderType = typeof(MovieRequestModelBinder))] MovieRequestDto request,
        CancellationToken cancellationToken)
    {
        return await ExecuteTmdbAsync(
            () => _moviesService.GetMovieDetailsAsync(request.TmdbMovieId, request.Language, cancellationToken));
    }

    [HttpGet("{tmdbMovieId:int}/videos")]
    [ProducesResponseType(typeof(IReadOnlyList<MovieVideoDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetVideos(
        [ModelBinder(BinderType = typeof(MovieRequestModelBinder))] MovieRequestDto request,
        CancellationToken cancellationToken)
    {
        return await ExecuteTmdbAsync(
            () => _moviesService.GetMovieVideosAsync(request.TmdbMovieId, request.Language, cancellationToken));
    }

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
