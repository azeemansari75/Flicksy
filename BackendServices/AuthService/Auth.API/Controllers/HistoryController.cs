using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Auth.Core.DTOs.Requests;
using Auth.Core.DTOs.Responses;
using Auth.Core.ServiceContracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Auth.API.Controllers;

// Manages the signed-in user's trailer watch history; all endpoints require a valid JWT.
[Route("api/history")]
[ApiController]
[Authorize]
public class HistoryController : ControllerBase
{
    private readonly IHistoryService _historyService;

    public HistoryController(IHistoryService historyService)
    {
        _historyService = historyService;
    }

    // Records a movie watch event for the authenticated user (duplicates are allowed).
    [HttpPost]
    [ProducesResponseType(typeof(WatchHistoryItemResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> AddToHistory(
        [FromBody] AddToHistoryRequestDto request,
        CancellationToken cancellationToken)
    {
        // Identify the user from JWT claims rather than trusting client-supplied IDs.
        if (!TryGetAuthenticatedUserId(out Guid userId))
        {
            return Unauthorized();
        }

        // Extra safety check alongside DataAnnotations [Range] validation before calling the service.
        if (request.TmdbMovieId <= 0)
        {
            return BadRequest(new { message = "TMDB movie ID must be greater than zero." });
        }

        WatchHistoryItemResponseDto item = await _historyService.AddToHistoryAsync(
            userId,
            request.TmdbMovieId,
            cancellationToken);

        return StatusCode(StatusCodes.Status201Created, item);
    }

    // Returns the authenticated user's watch history, newest entries first.
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<WatchHistoryItemResponseDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> GetHistory(CancellationToken cancellationToken)
    {
        if (!TryGetAuthenticatedUserId(out Guid userId))
        {
            return Unauthorized();
        }

        IReadOnlyList<WatchHistoryItemResponseDto> items = await _historyService.GetHistoryAsync(userId, cancellationToken);
        return Ok(items);
    }

    // Deletes all history entries matching a movie ID for this user, leaving Watchlist rows untouched.
    [HttpDelete("{tmdbMovieId:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> RemoveFromHistory(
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

        bool removed = await _historyService.RemoveFromHistoryAsync(userId, tmdbMovieId, cancellationToken);
        if (!removed)
        {
            return NotFound(new { message = "History entries for the specified movie were not found." });
        }

        return NoContent();
    }

    // Clears every history entry belonging to the authenticated user.
    [HttpDelete]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> ClearHistory(CancellationToken cancellationToken)
    {
        if (!TryGetAuthenticatedUserId(out Guid userId))
        {
            return Unauthorized();
        }

        await _historyService.ClearHistoryAsync(userId, cancellationToken);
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
