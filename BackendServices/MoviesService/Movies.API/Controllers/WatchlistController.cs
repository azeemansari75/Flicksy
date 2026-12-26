using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Movies.API.Extensions;
using Movies.API.ModelBinding;
using Movies.BLL.DTOs.Requests;
using Movies.BLL.DTOs.Responses;
using Movies.BLL.ServiceContracts;

namespace Movies.API.Controllers;

// Manages the signed-in user's saved Watchlist movies; all endpoints require a valid JWT.
[Route("api/watchlist")]
[ApiController]
[Authorize]
public class WatchlistController : ControllerBase
{
    private readonly IWatchlistService _watchlistService;

    public WatchlistController(IWatchlistService watchlistService)
    {
        _watchlistService = watchlistService;
    }

    // Adds a TMDB movie ID to the authenticated user's Watchlist.
    [HttpPost]
    public async Task<IActionResult> AddToWatchlist(
        [FromBody] AddToWatchlistRequestDto request,
        CancellationToken cancellationToken)
    {
        // Scope all database changes strictly to the user ID inside the verified JWT.
        if (!User.TryGetUserId(out Guid userId))
        {
            return Unauthorized();
        }

        AddToWatchlistResult result = await _watchlistService.AddToWatchlistAsync(
            userId,
            request.TmdbMovieId,
            cancellationToken);

        // Return 409 Conflict if the movie is already on this user's Watchlist.
        if (result.IsDuplicate)
        {
            return Conflict(new { message = result.ErrorMessage });
        }

        if (!result.Succeeded || result.Item is null)
        {
            return BadRequest(new { message = result.ErrorMessage ?? "Unable to add movie to watchlist." });
        }

        return StatusCode(StatusCodes.Status201Created, result.Item);
    }

    // Returns only the authenticated user's Watchlist items.
    [HttpGet]
    public async Task<IActionResult> GetWatchlist(CancellationToken cancellationToken)
    {
        if (!User.TryGetUserId(out Guid userId))
        {
            return Unauthorized();
        }

        IReadOnlyList<WatchlistItemResponseDto> items = await _watchlistService.GetWatchlistAsync(userId, cancellationToken);
        return Ok(items);
    }

    // Removes a movie from the authenticated user's Watchlist, or returns 404 if absent.
    [HttpDelete("{tmdbMovieId:int}")]
    public async Task<IActionResult> RemoveFromWatchlist(
        [ModelBinder(BinderType = typeof(MovieRequestModelBinder))] MovieRequestDto request,
        CancellationToken cancellationToken)
    {
        if (!User.TryGetUserId(out Guid userId))
        {
            return Unauthorized();
        }

        bool removed = await _watchlistService.RemoveFromWatchlistAsync(userId, request.TmdbMovieId, cancellationToken);
        if (!removed)
        {
            return NotFound(new { message = "Watchlist item not found." });
        }

        return NoContent();
    }
}
