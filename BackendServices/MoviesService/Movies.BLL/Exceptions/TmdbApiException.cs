namespace Movies.BLL.Exceptions;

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
