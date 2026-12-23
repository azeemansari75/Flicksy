using Auth.Core.RepositoryContracts;
using Auth.Infrastructure.Context;
using Auth.Infrastructure.Repositories;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Auth.Infrastructure;

// Registers EF Core SQL Server access and AuthService database repositories.
public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        // Load the LocalDB/SQL Server connection string from configuration or User Secrets.
        string? connectionString = configuration.GetConnectionString("DbConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("Connection string 'DbConnection' is not configured.");
        }

        // Register ApplicationDbContext as scoped (one database context per HTTP request).
        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseSqlServer(connectionString));

        services.AddScoped<IUsersRepository, UsersRepository>();
        services.AddScoped<IUserMoviesRepository, UserMoviesRepository>();

        return services;
    }
}
