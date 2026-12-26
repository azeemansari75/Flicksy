namespace Movies.BLL.Entities;

// Allowed record types stored in the shared FlicksyMovies table.
public static class UserMovieTypes
{
    public const string Watchlist = "Watchlist";
    public const string History = "History";

    public static bool IsValid(string? type) =>
        string.Equals(type, Watchlist, StringComparison.Ordinal) ||
        string.Equals(type, History, StringComparison.Ordinal);
}
