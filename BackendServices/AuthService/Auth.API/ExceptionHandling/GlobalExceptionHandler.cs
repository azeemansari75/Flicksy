using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace Auth.API.ExceptionHandling;

// Catches unhandled exceptions across Auth.API and returns a safe, uniform error response.
public sealed class GlobalExceptionHandler : IExceptionHandler
{
    private const string GenericErrorTitle = "An unexpected error occurred.";
    private const string GenericErrorMessage = "An unexpected error occurred while processing your request.";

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
        // If the browser or caller closed the connection early, stop processing instead of returning HTTP 500.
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

        // Log only the exception type, method, and path so sensitive data (SQL errors, secrets) never enters logs.
        _logger.LogError(
            "Unhandled {ExceptionType} occurred while processing {Method} {Path}.",
            exception.GetType().Name,
            httpContext.Request.Method,
            httpContext.Request.Path);

        // Once headers or body bytes start streaming to the client, status code and JSON body cannot be replaced.
        if (httpContext.Response.HasStarted)
        {
            return false;
        }

        // Build a sanitized ProblemDetails payload with no internal stack traces or database details.
        ProblemDetails problemDetails = new()
        {
            Status = StatusCodes.Status500InternalServerError,
            Title = GenericErrorTitle,
            Detail = GenericErrorMessage,
            Instance = httpContext.Request.Path
        };
        problemDetails.Extensions["message"] = GenericErrorMessage;

        httpContext.Response.StatusCode = StatusCodes.Status500InternalServerError;
        return await _problemDetailsService.TryWriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            Exception = exception,
            ProblemDetails = problemDetails
        });
    }
}
