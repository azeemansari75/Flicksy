namespace Movies.BLL.DTOs.Responses;

// Represents the outcome of adding a movie to the watchlist (success or duplicate conflict).
public class AddToWatchlistResult
{
    public bool Succeeded { get; init; }

    public bool IsDuplicate { get; init; }

    public string? ErrorMessage { get; init; }

    public WatchlistItemResponseDto? Item { get; init; }

    public static AddToWatchlistResult Success(WatchlistItemResponseDto item) => new()
    {
        Succeeded = true,
        Item = item
    };

    public static AddToWatchlistResult Duplicate(string message = "Movie is already in your watchlist.") => new()
    {
        Succeeded = false,
        IsDuplicate = true,
        ErrorMessage = message
    };
}
