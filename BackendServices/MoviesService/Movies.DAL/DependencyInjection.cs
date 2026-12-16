using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Movies.DAL.Context;
using Movies.DAL.Repositories;
using Movies.DAL.RepositoryContracts;

namespace Movies.DAL;

public static class DependencyInjection
{
    public static IServiceCollection AddMoviesDataAccess(this IServiceCollection services, IConfiguration configuration)
    {
        string? connectionString = configuration.GetConnectionString("DbConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("Connection string 'DbConnection' is not configured.");
        }

        services.AddDbContext<MoviesDbContext>(options =>
            options.UseSqlServer(connectionString));

        services.AddScoped<IMoviesRepository, MoviesRepository>();

        return services;
    }
}
