namespace Movies.BLL.Exceptions;

// Domain exception thrown when SQL Server rejects adding the same movie twice to a user's Watchlist.
public sealed class DuplicateWatchlistItemException : Exception
{
    public DuplicateWatchlistItemException(int tmdbMovieId, Exception? innerException = null)
        : base($"Movie '{tmdbMovieId}' is already in the user's watchlist.", innerException)
    {
    }
}
