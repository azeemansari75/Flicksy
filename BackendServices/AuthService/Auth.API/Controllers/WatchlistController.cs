using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Auth.Core.DTOs.Requests;
using Auth.Core.DTOs.Responses;
using Auth.Core.ServiceContracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Auth.API.Controllers;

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
    [ProducesResponseType(typeof(WatchlistItemResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> AddToWatchlist(
        [FromBody] AddToWatchlistRequestDto request,
        CancellationToken cancellationToken)
    {
        // Scope all database changes strictly to the user ID inside the verified JWT.
        if (!TryGetAuthenticatedUserId(out Guid userId))
        {
            return Unauthorized();
        }

        // Extra safety check alongside DataAnnotations [Range] validation before calling the service.
        if (request.TmdbMovieId <= 0)
        {
            return BadRequest(new { message = "TMDB movie ID must be greater than zero." });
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
    [ProducesResponseType(typeof(IReadOnlyList<WatchlistItemResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetWatchlist(CancellationToken cancellationToken)
    {
        if (!TryGetAuthenticatedUserId(out Guid userId))
        {
            return Unauthorized();
        }

        IReadOnlyList<WatchlistItemResponseDto> items = await _watchlistService.GetWatchlistAsync(userId, cancellationToken);
        return Ok(items);
    }

    // Removes a movie from the authenticated user's Watchlist, or returns 404 if absent.
    [HttpDelete("{tmdbMovieId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> RemoveFromWatchlist(
        int tmdbMovieId,
        CancellationToken cancellationToken)
    {
        if (!TryGetAuthenticatedUserId(out Guid userId))
        {
            return Unauthorized();
        }

        // Route parameters do not use a request DTO validator, so validate the ID manually here.
        if (tmdbMovieId <= 0)
        {
            return BadRequest(new { message = "TMDB movie ID must be greater than zero." });
        }

        bool removed = await _watchlistService.RemoveFromWatchlistAsync(userId, tmdbMovieId, cancellationToken);
        if (!removed)
        {
            return NotFound(new { message = "Watchlist item not found." });
        }

        return NoContent();
    }

    // Check NameIdentifier first because ASP.NET Core remaps "sub" to it by default, with "sub" as fallback.
    private bool TryGetAuthenticatedUserId(out Guid userId)
    {
        string? claimValue = User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        return Guid.TryParse(claimValue, out userId) && userId != Guid.Empty;
    }
}
