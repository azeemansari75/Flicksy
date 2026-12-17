using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Movies.BLL.Exceptions;

namespace Movies.API.ExceptionHandling;

public sealed class GlobalExceptionHandler : IExceptionHandler
{
    private readonly IProblemDetailsService _problemDetailsService;
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(
        IProblemDetailsService problemDetailsService,
        ILogger<GlobalExceptionHandler> logger)
    {
        _problemDetailsService = problemDetailsService;
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        if (httpContext.RequestAborted.IsCancellationRequested)
        {
            if (exception is OperationCanceledException)
            {
                _logger.LogInformation("Request was cancelled by the client for {Path}.", httpContext.Request.Path);
            }
            else
            {
                _logger.LogWarning(
                    "Client aborted connection while handling {ExceptionType} for {Path}.",
                    exception.GetType().Name,
                    httpContext.Request.Path);
            }

            if (!httpContext.Response.HasStarted)
            {
                httpContext.Response.StatusCode = StatusCodes.Status499ClientClosedRequest;
            }

            return true;
        }

        (int statusCode, string title, string message) = MapException(httpContext, exception);

        if (httpContext.Response.HasStarted)
        {
            return false;
        }

        ProblemDetails problemDetails = new()
        {
            Status = statusCode,
            Title = title,
            Detail = message,
            Instance = httpContext.Request.Path
        };
        problemDetails.Extensions["message"] = message;

        httpContext.Response.StatusCode = statusCode;
        return await _problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            Exception = exception,
            ProblemDetails = problemDetails
        });
    }

    private (int StatusCode, string Title, string Message) MapException(HttpContext httpContext, Exception exception)
    {
        if (exception is TmdbApiException tmdbException)
        {
            (int statusCode, string title) = tmdbException.ErrorKind switch
            {
                TmdbErrorKind.NotFound => (StatusCodes.Status404NotFound, "Movie resource not found."),
                TmdbErrorKind.RateLimited => (StatusCodes.Status429TooManyRequests, "TMDB rate limit exceeded."),
                TmdbErrorKind.ConfigurationMissing => (StatusCodes.Status503ServiceUnavailable, "TMDB service unavailable."),
                TmdbErrorKind.NetworkError => (StatusCodes.Status503ServiceUnavailable, "TMDB service unavailable."),
                TmdbErrorKind.Timeout => (StatusCodes.Status504GatewayTimeout, "TMDB request timed out."),
                TmdbErrorKind.InvalidApiKey => (StatusCodes.Status502BadGateway, "TMDB upstream error."),
                TmdbErrorKind.UpstreamServerError => (StatusCodes.Status502BadGateway, "TMDB upstream error."),
                TmdbErrorKind.UpstreamError => (StatusCodes.Status502BadGateway, "TMDB upstream error."),
                TmdbErrorKind.DeserializationError => (StatusCodes.Status502BadGateway, "TMDB upstream error."),
                _ => (StatusCodes.Status502BadGateway, "TMDB upstream error.")
            };

            _logger.LogWarning(
                "Handled TMDB exception for {Method} {Path}. ErrorKind={ErrorKind}, StatusCode={StatusCode}",
                httpContext.Request.Method,
                httpContext.Request.Path,
                tmdbException.ErrorKind,
                statusCode);

            return (statusCode, title, tmdbException.Message);
        }

        _logger.LogError(
            "Unhandled {ExceptionType} occurred while processing {Method} {Path}.",
            exception.GetType().Name,
            httpContext.Request.Method,
            httpContext.Request.Path);

        return (
            StatusCodes.Status500InternalServerError,
            "An unexpected error occurred.",
            "An unexpected error occurred while processing your request.");
    }
}
