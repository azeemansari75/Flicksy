using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Movies.BLL.Configuration;
using Movies.BLL.DTOs;
using Movies.BLL.Exceptions;
using Movies.BLL.ServiceContracts;

namespace Movies.BLL.Services;

// Calls The Movie Database (TMDB) v3 HTTP API and converts JSON responses into C# DTOs.
public class TmdbService : ITmdbService
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    private readonly HttpClient _httpClient;
    private readonly TmdbOptions _options;
    private readonly ILogger<TmdbService> _logger;

    public TmdbService(
        HttpClient httpClient,
        IOptions<TmdbOptions> options,
        ILogger<TmdbService> logger)
    {
        _httpClient = httpClient;
        _options = options.Value;
        _logger = logger;
    }

    public Task<PagedMoviesResponseDto> SearchMoviesAsync(
        string query,
        int? page = null,
        string? language = null,
        CancellationToken cancellationToken = default)
    {
        // Guard against null or blank search strings before calling the external TMDB API directly.
        ArgumentException.ThrowIfNullOrWhiteSpace(query);

        Dictionary<string, string?> queryParams = BuildPagedQueryParams(page, language);
        queryParams["query"] = query.Trim();

        return GetFromTmdbAsync<PagedMoviesResponseDto>("search/movie", queryParams, cancellationToken);
    }

    public Task<PagedMoviesResponseDto> GetPopularMoviesAsync(
        int? page = null,
        string? language = null,
        CancellationToken cancellationToken = default)
    {
        Dictionary<string, string?> queryParams = BuildPagedQueryParams(page, language);
        return GetFromTmdbAsync<PagedMoviesResponseDto>("movie/popular", queryParams, cancellationToken);
    }

    public Task<MovieDetailsDto> GetMovieDetailsAsync(
        int tmdbMovieId,
        string? language = null,
        CancellationToken cancellationToken = default)
    {
        Dictionary<string, string?> queryParams = BuildMovieQueryParams(tmdbMovieId, language);
        return GetFromTmdbAsync<MovieDetailsDto>($"movie/{tmdbMovieId}", queryParams, cancellationToken);
    }

    // Calls TMDB's movie videos endpoint and extracts the list of trailers/videos (used by the YouTube player).
    public async Task<IReadOnlyList<MovieVideoDto>> GetMovieVideosAsync(
        int tmdbMovieId,
        string? language = null,
        CancellationToken cancellationToken = default)
    {
        Dictionary<string, string?> queryParams = BuildMovieQueryParams(tmdbMovieId, language);

        TmdbVideosResponse response = await GetFromTmdbAsync<TmdbVideosResponse>(
            $"movie/{tmdbMovieId}/videos",
            queryParams,
            cancellationToken);

        return response.Results ?? Array.Empty<MovieVideoDto>();
    }

    private static Dictionary<string, string?> BuildMovieQueryParams(int tmdbMovieId, string? language)
    {
        // Guard against non-positive movie IDs before calling TMDB outside HTTP validation.
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(tmdbMovieId);

        Dictionary<string, string?> queryParams = new();
        if (!string.IsNullOrWhiteSpace(language))
        {
            queryParams["language"] = language.Trim();
        }

        return queryParams;
    }

    private sealed class TmdbVideosResponse
    {
        [JsonPropertyName("results")]
        public IReadOnlyList<MovieVideoDto>? Results { get; set; }
    }

    private static Dictionary<string, string?> BuildPagedQueryParams(int? page, string? language)
    {
        Dictionary<string, string?> queryParams = new();

        if (page.HasValue)
        {
            queryParams["page"] = page.Value.ToString();
        }

        if (!string.IsNullOrWhiteSpace(language))
        {
            queryParams["language"] = language.Trim();
        }

        return queryParams;
    }

    // Shared HTTP helper with bounded retries for transient GET failures:
    // 1. Check that TMDB:ApiKey is configured.
    // 2. Build the TMDB URL with api_key and optional query parameters.
    // 3. Send the GET request and retry transient network/timeout/429/5xx failures with exponential backoff.
    // 4. Never retry caller cancellations, 400/401/403/404 responses, or JSON deserialization errors.
    private const int MaxTransientRetries = 2;
    private static readonly TimeSpan MaxRetryAfterDelay = TimeSpan.FromSeconds(5);

    private async Task<TResponse> GetFromTmdbAsync<TResponse>(
        string relativeEndpoint,
        IReadOnlyDictionary<string, string?> queryParams,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(_options.ApiKey))
        {
            _logger.LogWarning("TMDB request aborted for {Endpoint}: TMDB:ApiKey is missing.", relativeEndpoint);
            throw new TmdbApiException(
                TmdbErrorKind.ConfigurationMissing,
                "TMDB API key is not configured.");
        }

        string requestUri = BuildRequestUri(relativeEndpoint, queryParams, _options.ApiKey.Trim());

        for (int attempt = 0; ; attempt++)
        {
            cancellationToken.ThrowIfCancellationRequested();

            try
            {
                // ResponseHeadersRead starts streaming early instead of buffering huge payloads first.
                using HttpResponseMessage response = await _httpClient.GetAsync(
                    requestUri,
                    HttpCompletionOption.ResponseHeadersRead,
                    cancellationToken);

                if (!response.IsSuccessStatusCode)
                {
                    if (attempt < MaxTransientRetries &&
                        TryGetTransientStatusDelay(response, attempt, out TimeSpan statusDelay))
                    {
                        _logger.LogWarning(
                            "TMDB returned transient status {StatusCode} for {Endpoint}; retrying attempt {Attempt} in {DelayMs}ms.",
                            (int)response.StatusCode,
                            relativeEndpoint,
                            attempt + 1,
                            (int)statusDelay.TotalMilliseconds);
                        await Task.Delay(statusDelay, cancellationToken);
                        continue;
                    }

                    throw CreateExceptionForStatusCode(relativeEndpoint, response.StatusCode);
                }

                // System.Text.Json reads TMDB's JSON fields using [JsonPropertyName] attributes on DTOs.
                TResponse? payload = await response.Content.ReadFromJsonAsync<TResponse>(JsonOptions, cancellationToken);
                if (payload is null)
                {
                    _logger.LogWarning("TMDB returned null JSON payload for {Endpoint}.", relativeEndpoint);
                    throw new TmdbApiException(
                        TmdbErrorKind.DeserializationError,
                        "TMDB returned an empty response.");
                }

                return payload;
            }
            catch (OperationCanceledException) when (cancellationToken.IsCancellationRequested)
            {
                // The HTTP client disconnected; let the exception propagate so it is not reported as a TMDB timeout.
                _logger.LogInformation("TMDB request cancelled by caller for {Endpoint}.", relativeEndpoint);
                throw;
            }
            catch (OperationCanceledException ex)
            {
                if (attempt < MaxTransientRetries)
                {
                    TimeSpan delay = GetExponentialBackoffDelay(attempt);
                    _logger.LogWarning(
                        "TMDB request timed out for {Endpoint}; retrying attempt {Attempt} in {DelayMs}ms.",
                        relativeEndpoint,
                        attempt + 1,
                        (int)delay.TotalMilliseconds);
                    await Task.Delay(delay, cancellationToken);
                    continue;
                }

                // No caller cancellation means HttpClient's own timeout expired.
                _logger.LogWarning("TMDB request timed out for {Endpoint} after {Attempts} attempts.", relativeEndpoint, attempt + 1);
                throw new TmdbApiException(
                    TmdbErrorKind.Timeout,
                    "The request to TMDB timed out.",
                    innerException: ex);
            }
            catch (HttpRequestException ex)
            {
                if (attempt < MaxTransientRetries)
                {
                    TimeSpan delay = GetExponentialBackoffDelay(attempt);
                    _logger.LogWarning(
                        "TMDB network failure ({ErrorType}) for {Endpoint}; retrying attempt {Attempt} in {DelayMs}ms.",
                        ex.HttpRequestError,
                        relativeEndpoint,
                        attempt + 1,
                        (int)delay.TotalMilliseconds);
                    await Task.Delay(delay, cancellationToken);
                    continue;
                }

                _logger.LogError(
                    "TMDB network failure for {Endpoint} after {Attempts} attempts. HttpRequestError={ErrorType}",
                    relativeEndpoint,
                    attempt + 1,
                    ex.HttpRequestError);
                throw new TmdbApiException(
                    TmdbErrorKind.NetworkError,
                    "Unable to communicate with TMDB service.",
                    innerException: ex);
            }
            catch (Exception ex) when (ex is JsonException or NotSupportedException)
            {
                _logger.LogError(
                    "Failed to deserialize TMDB JSON response for {Endpoint}. ExceptionType={ExceptionType}",
                    relativeEndpoint,
                    ex.GetType().Name);
                throw new TmdbApiException(
                    TmdbErrorKind.DeserializationError,
                    "Failed to deserialize response from TMDB.",
                    innerException: ex);
            }
        }
    }

    private static bool TryGetTransientStatusDelay(
        HttpResponseMessage response,
        int attempt,
        out TimeSpan delay)
    {
        if (response.StatusCode == HttpStatusCode.TooManyRequests)
        {
            TimeSpan? retryAfter = response.Headers.RetryAfter?.Delta
                ?? (response.Headers.RetryAfter?.Date is DateTimeOffset retryDate
                    ? retryDate - DateTimeOffset.UtcNow
                    : null);

            if (retryAfter.HasValue)
            {
                if (retryAfter.Value > MaxRetryAfterDelay)
                {
                    delay = TimeSpan.Zero;
                    return false;
                }

                delay = retryAfter.Value > TimeSpan.Zero
                    ? retryAfter.Value
                    : GetExponentialBackoffDelay(attempt);
                return true;
            }

            delay = GetExponentialBackoffDelay(attempt);
            return true;
        }

        int code = (int)response.StatusCode;
        if (response.StatusCode == HttpStatusCode.RequestTimeout || code >= 500)
        {
            delay = GetExponentialBackoffDelay(attempt);
            return true;
        }

        delay = TimeSpan.Zero;
        return false;
    }

    private static TimeSpan GetExponentialBackoffDelay(int attempt)
    {
        int baseMs = attempt == 0 ? 200 : 500;
        int jitterMs = Random.Shared.Next(25, 125);
        return TimeSpan.FromMilliseconds(baseMs + jitterMs);
    }

    // Translates TMDB HTTP error status codes into structured TmdbApiException categories.
    private TmdbApiException CreateExceptionForStatusCode(string relativeEndpoint, HttpStatusCode statusCode)
    {
        int code = (int)statusCode;
        _logger.LogWarning("TMDB returned status {StatusCode} for {Endpoint}.", code, relativeEndpoint);

        return statusCode switch
        {
            HttpStatusCode.Unauthorized or HttpStatusCode.Forbidden => new TmdbApiException(
                TmdbErrorKind.InvalidApiKey,
                "TMDB authentication failed. Please check the configured TMDB API key.",
                code),
            HttpStatusCode.NotFound => new TmdbApiException(
                TmdbErrorKind.NotFound,
                "The requested movie resource was not found on TMDB.",
                code),
            HttpStatusCode.TooManyRequests => new TmdbApiException(
                TmdbErrorKind.RateLimited,
                "TMDB rate limit exceeded. Please try again later.",
                code),
            _ when code >= 500 => new TmdbApiException(
                TmdbErrorKind.UpstreamServerError,
                "TMDB service is currently experiencing server errors.",
                code),
            _ => new TmdbApiException(
                TmdbErrorKind.UpstreamError,
                "TMDB rejected the request.",
                code)
        };
    }

    // Appends the secret API key and safely URL-encodes optional query parameters.
    private static string BuildRequestUri(
        string relativeEndpoint,
        IReadOnlyDictionary<string, string?> queryParams,
        string apiKey)
    {
        StringBuilder sb = new(relativeEndpoint);
        sb.Append("?api_key=").Append(Uri.EscapeDataString(apiKey));

        foreach (KeyValuePair<string, string?> pair in queryParams)
        {
            if (string.IsNullOrWhiteSpace(pair.Value))
            {
                continue;
            }

            sb.Append('&')
              .Append(Uri.EscapeDataString(pair.Key))
              .Append('=')
              .Append(Uri.EscapeDataString(pair.Value));
        }

        return sb.ToString();
    }
}
