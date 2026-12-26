using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Movies.API.Extensions;
using Movies.API.ModelBinding;
using Movies.BLL.DTOs.Requests;
using Movies.BLL.DTOs.Responses;
using Movies.BLL.ServiceContracts;

namespace Movies.API.Controllers;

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
    public async Task<IActionResult> AddToHistory(
        [FromBody] AddToHistoryRequestDto request,
        CancellationToken cancellationToken)
    {
        // Identify the user from JWT claims rather than trusting client-supplied IDs.
        if (!User.TryGetUserId(out Guid userId))
        {
            return Unauthorized();
        }

        WatchHistoryItemResponseDto item = await _historyService.AddToHistoryAsync(
            userId,
            request.TmdbMovieId,
            cancellationToken);

        return StatusCode(StatusCodes.Status201Created, item);
    }

    // Returns the authenticated user's watch history, newest entries first.
    [HttpGet]
    public async Task<IActionResult> GetHistory(CancellationToken cancellationToken)
    {
        if (!User.TryGetUserId(out Guid userId))
        {
            return Unauthorized();
        }

        IReadOnlyList<WatchHistoryItemResponseDto> items = await _historyService.GetHistoryAsync(userId, cancellationToken);
        return Ok(items);
    }

    // Deletes all history entries matching a movie ID for this user, leaving Watchlist rows untouched.
    [HttpDelete("{tmdbMovieId:int}")]
    public async Task<IActionResult> RemoveFromHistory(
        [ModelBinder(BinderType = typeof(MovieRequestModelBinder))] MovieRequestDto request,
        CancellationToken cancellationToken)
    {
        if (!User.TryGetUserId(out Guid userId))
        {
            return Unauthorized();
        }

        bool removed = await _historyService.RemoveFromHistoryAsync(userId, request.TmdbMovieId, cancellationToken);
        if (!removed)
        {
            return NotFound(new { message = "History entries for the specified movie were not found." });
        }

        return NoContent();
    }

    // Clears every history entry belonging to the authenticated user.
    [HttpDelete]
    public async Task<IActionResult> ClearHistory(CancellationToken cancellationToken)
    {
        if (!User.TryGetUserId(out Guid userId))
        {
            return Unauthorized();
        }

        await _historyService.ClearHistoryAsync(userId, cancellationToken);
        return NoContent();
    }
}
