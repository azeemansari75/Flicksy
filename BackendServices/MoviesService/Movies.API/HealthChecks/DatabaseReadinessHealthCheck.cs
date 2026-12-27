using Microsoft.Extensions.Diagnostics.HealthChecks;
using Movies.DAL.Context;

namespace Movies.API.HealthChecks;

// Verifies SQL Server connectivity without exposing connection details or internal exception messages.
public sealed class DatabaseReadinessHealthCheck : IHealthCheck
{
    private readonly MoviesDbContext _dbContext;

    public DatabaseReadinessHealthCheck(MoviesDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<HealthCheckResult> CheckHealthAsync(
        HealthCheckContext context,
        CancellationToken cancellationToken = default)
    {
        try
        {
            bool canConnect = await _dbContext.Database.CanConnectAsync(cancellationToken);
            return canConnect
                ? HealthCheckResult.Healthy("Database is reachable.")
                : HealthCheckResult.Unhealthy("Database is unreachable.");
        }
        catch (Exception) when (!cancellationToken.IsCancellationRequested)
        {
            return HealthCheckResult.Unhealthy("Database connectivity check failed.");
        }
    }
}
