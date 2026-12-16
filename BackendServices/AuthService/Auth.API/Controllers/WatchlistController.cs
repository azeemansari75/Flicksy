using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Auth.Core.DTOs.Requests;
using Auth.Core.DTOs.Responses;
using Auth.Core.ServiceContracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Auth.API.Controllers;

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

    [HttpPost]
    [ProducesResponseType(typeof(WatchlistItemResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> AddToWatchlist(
        [FromBody] AddToWatchlistRequestDto request,
        CancellationToken cancellationToken)
    {
        if (!TryGetAuthenticatedUserId(out Guid userId))
        {
            return Unauthorized();
        }

        if (request.TmdbMovieId <= 0)
        {
            return BadRequest(new { message = "TMDB movie ID must be greater than zero." });
        }

        AddToWatchlistResult result = await _watchlistService.AddToWatchlistAsync(
            userId,
            request.TmdbMovieId,
            cancellationToken);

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

    private bool TryGetAuthenticatedUserId(out Guid userId)
    {
        string? claimValue = User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        return Guid.TryParse(claimValue, out userId) && userId != Guid.Empty;
    }
}
