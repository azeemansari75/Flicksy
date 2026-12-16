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

public static class DependencyInjection
{
    public static IServiceCollection AddMoviesBusinessLogic(this IServiceCollection services, IConfiguration configuration)
    {
        services.Configure<TmdbOptions>(configuration.GetSection(TmdbOptions.SectionName));

        services.AddHttpClient<ITmdbService, TmdbService>((serviceProvider, client) =>
        {
            TmdbOptions options = serviceProvider.GetRequiredService<IOptions<TmdbOptions>>().Value;

            string baseUrl = string.IsNullOrWhiteSpace(options.BaseUrl)
                ? "https://api.themoviedb.org/3/"
                : options.BaseUrl.Trim();

            if (!baseUrl.EndsWith('/'))
            {
                baseUrl += "/";
            }

            client.BaseAddress = new Uri(baseUrl, UriKind.Absolute);
            client.Timeout = TimeSpan.FromSeconds(options.TimeoutSeconds > 0 ? options.TimeoutSeconds : 15);
            client.DefaultRequestHeaders.Accept.Clear();
            client.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
        });

        services.AddScoped<IMoviesService, Services.MoviesService>();
        services.AddValidatorsFromAssemblyContaining<SearchMoviesRequestValidator>();

        return services;
    }
}
