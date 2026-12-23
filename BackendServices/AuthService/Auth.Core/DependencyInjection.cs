using System.Text;
using Auth.Core.Configuration;
using Auth.Core.Entities;
using Auth.Core.ServiceContracts;
using Auth.Core.Services;
using Auth.Core.Validators;
using FluentValidation;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace Auth.Core;

// Registers Auth.Core configuration, business services, password hasher, and FluentValidation rules.
public static class DependencyInjection
{
    public static IServiceCollection AddCore(this IServiceCollection services, IConfiguration configuration)
    {
        // Bind and validate JwtOptions at application startup so missing secrets fail immediately.
        services.AddOptions<JwtOptions>()
            .Bind(configuration.GetSection(JwtOptions.SectionName))
            .Validate(options =>
            {
                if (string.IsNullOrWhiteSpace(options.SecretKey) ||
                    Encoding.UTF8.GetByteCount(options.SecretKey) < JwtOptions.MinimumSecretKeyBytes ||
                    string.IsNullOrWhiteSpace(options.Issuer) ||
                    string.IsNullOrWhiteSpace(options.Audience) ||
                    options.ExpirationMinutes <= 0)
                {
                    return false;
                }

                return true;
            }, "JWT configuration is missing or invalid. Ensure Jwt:SecretKey (>= 32 bytes), Jwt:Issuer, Jwt:Audience, and Jwt:ExpirationMinutes (> 0) are configured.")
            .ValidateOnStart();

        services.AddSingleton<IJwtTokenGenerator, JwtTokenGenerator>();
        // Uses ASP.NET Core Identity's salted PBKDF2 password hasher instead of custom hashing.
        services.AddScoped<IPasswordHasher<ApplicationUser>, PasswordHasher<ApplicationUser>>();
        services.AddScoped<IAuthService, Services.AuthService>();
        services.AddScoped<IWatchlistService, WatchlistService>();
        services.AddScoped<IHistoryService, HistoryService>();
        // Automatically finds and registers all FluentValidation validators in Auth.Core.
        services.AddValidatorsFromAssemblyContaining<RegisterRequestValidator>();

        return services;
    }
}
