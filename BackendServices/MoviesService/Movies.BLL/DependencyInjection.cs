using System.Net.Http.Headers;
using FluentValidation;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Options;
using Movies.BLL.Configuration;
using Movies.BLL.ServiceContracts;
using Movies.BLL.Services;
using Movies.BLL.Validators;

namespace Movies.BLL;

// Registers TMDB options, a configured HttpClient, movie services, and FluentValidation rules.
public static class DependencyInjection
{
    public static IServiceCollection AddMoviesBusinessLogic(this IServiceCollection services, IConfiguration configuration)
    {
        // Bind settings from the "TMDB" configuration section (BaseUrl, ApiKey, TimeoutSeconds).
        services.Configure<TmdbOptions>(configuration.GetSection(TmdbOptions.SectionName));

        // Register ITmdbService with a managed HttpClient preconfigured with TMDB's base URL, pooling, and timeout.
        services.AddHttpClient<ITmdbService, TmdbService>((serviceProvider, client) =>
        {
            TmdbOptions options = serviceProvider.GetRequiredService<IOptions<TmdbOptions>>().Value;

            string baseUrl = string.IsNullOrWhiteSpace(options.BaseUrl)
                ? "https://api.themoviedb.org/3/"
                : options.BaseUrl.Trim();

            // HttpClient drops the trailing "/3" path segment on relative URLs unless BaseAddress ends with '/'.
            if (!baseUrl.EndsWith('/'))
            {
                baseUrl += "/";
            }

            client.BaseAddress = new Uri(baseUrl, UriKind.Absolute);
            client.Timeout = TimeSpan.FromSeconds(options.TimeoutSeconds > 0 ? options.TimeoutSeconds : 15);
            client.DefaultRequestHeaders.Accept.Clear();
            client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        })
        // Recycle pooled TCP connections proactively before TMDB/CDN closes idle sockets, and cap burst concurrency.
        .ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler
        {
            PooledConnectionLifetime = TimeSpan.FromMinutes(2),
            PooledConnectionIdleTimeout = TimeSpan.FromSeconds(30),
            ConnectTimeout = TimeSpan.FromSeconds(10),
            MaxConnectionsPerServer = 6
        })
        .SetHandlerLifetime(Timeout.InfiniteTimeSpan);

        services.AddScoped<IMoviesService, Services.MoviesService>();
        services.AddScoped<IWatchlistService, WatchlistService>();
        services.AddScoped<IHistoryService, HistoryService>();
        // Automatically finds and registers all FluentValidation validators in Movies.BLL.
        services.AddValidatorsFromAssemblyContaining<SearchMoviesRequestValidator>();

        return services;
    }
}
