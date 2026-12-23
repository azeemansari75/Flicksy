using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Movies.BLL.Exceptions;

namespace Movies.API.ExceptionHandling;

// Converts TMDB failures and unexpected exceptions into standard ProblemDetails HTTP responses.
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
        // If the caller disconnected early, record 499 instead of treating it as a server failure.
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

        // Convert known TMDB errors to matching status codes, or fall back to a safe 500 response.
        (int statusCode, string title, string message) = MapException(httpContext, exception);

        // Once headers or body bytes start streaming to the client, status code and JSON body cannot be replaced.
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

    // Maps internal TmdbApiException categories to accurate HTTP status codes without leaking API keys.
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

        // Log only exception type, method, and path so internal stack traces never reach logs or clients.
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
