using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Movies.BLL.RepositoryContracts;
using Movies.DAL.Context;
using Movies.DAL.Repositories;

namespace Movies.DAL;

// Registers EF Core SQL Server access and MoviesService repositories.
public static class DependencyInjection
{
    public static IServiceCollection AddMoviesDataAccess(this IServiceCollection services, IConfiguration configuration)
    {
        // Load the shared FlicksyDb SQL Server connection string from configuration or User Secrets.
        string? connectionString = configuration.GetConnectionString("DbConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("Connection string 'DbConnection' is not configured.");
        }

        // Register MoviesDbContext as scoped (one database context per HTTP request)
        // with SQL Server transient failure retries for managed/cloud database resilience.
        services.AddDbContext<MoviesDbContext>(options =>
            options.UseSqlServer(connectionString, sqlOptions =>
                sqlOptions.EnableRetryOnFailure(
                    maxRetryCount: 5,
                    maxRetryDelay: TimeSpan.FromSeconds(15),
                    errorNumbersToAdd: null)));

        services.AddScoped<IUserMoviesRepository, UserMoviesRepository>();

        return services;
    }
}
