namespace Movies.BLL.Exceptions;

// Classifies TMDB API errors so GlobalExceptionHandler can return the right HTTP status code.
public enum TmdbErrorKind
{
    ConfigurationMissing,
    InvalidApiKey,
    NotFound,
    RateLimited,
    UpstreamServerError,
    UpstreamError,
    NetworkError,
    Timeout,
    DeserializationError
}

// Represents a failed call to the external TMDB API.
public sealed class TmdbApiException : Exception
{
    public TmdbErrorKind ErrorKind { get; }

    public int? UpstreamStatusCode { get; }

    public TmdbApiException(TmdbErrorKind errorKind, string message, int? upstreamStatusCode = null, Exception? innerException = null)
        : base(message, innerException)
    {
        ErrorKind = errorKind;
        UpstreamStatusCode = upstreamStatusCode;
    }
}
