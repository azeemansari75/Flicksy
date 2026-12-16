using Microsoft.AspNetCore.Mvc;
using Movies.API.ModelBinding;
using Movies.BLL.DTOs;
using Movies.BLL.DTOs.Requests;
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
        PagedMoviesResponseDto result = await _moviesService.SearchMoviesAsync(
            request.Query!,
            request.Page,
            request.Language,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("popular")]
    [ProducesResponseType(typeof(PagedMoviesResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Popular(
        [FromQuery] PagedMoviesRequestDto request,
        CancellationToken cancellationToken)
    {
        PagedMoviesResponseDto result = await _moviesService.GetPopularMoviesAsync(
            request.Page,
            request.Language,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("upcoming")]
    [ProducesResponseType(typeof(PagedMoviesResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    public async Task<IActionResult> Upcoming(
        [FromQuery] PagedMoviesRequestDto request,
        CancellationToken cancellationToken)
    {
        PagedMoviesResponseDto result = await _moviesService.GetUpcomingMoviesAsync(
            request.Page,
            request.Language,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("{tmdbMovieId:int}")]
    [ProducesResponseType(typeof(MovieDetailsDto), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetById(
        [ModelBinder(BinderType = typeof(MovieRequestModelBinder))] MovieRequestDto request,
        CancellationToken cancellationToken)
    {
        MovieDetailsDto result = await _moviesService.GetMovieDetailsAsync(
            request.TmdbMovieId,
            request.Language,
            cancellationToken);

        return Ok(result);
    }

    [HttpGet("{tmdbMovieId:int}/videos")]
    [ProducesResponseType(typeof(IReadOnlyList<MovieVideoDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetVideos(
        [ModelBinder(BinderType = typeof(MovieRequestModelBinder))] MovieRequestDto request,
        CancellationToken cancellationToken)
    {
        IReadOnlyList<MovieVideoDto> result = await _moviesService.GetMovieVideosAsync(
            request.TmdbMovieId,
            request.Language,
            cancellationToken);

        return Ok(result);
    }
}
