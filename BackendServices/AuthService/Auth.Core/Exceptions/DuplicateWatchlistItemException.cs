namespace Auth.Core.Exceptions;

public sealed class DuplicateWatchlistItemException : Exception
{
    public DuplicateWatchlistItemException(int tmdbMovieId, Exception? innerException = null)
        : base($"Movie '{tmdbMovieId}' is already in the user's watchlist.", innerException)
    {
    }
}
