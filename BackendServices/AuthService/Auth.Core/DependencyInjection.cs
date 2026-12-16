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

public static class DependencyInjection
{
    public static IServiceCollection AddCore(this IServiceCollection services, IConfiguration configuration)
    {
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
        services.AddScoped<IPasswordHasher<ApplicationUser>, PasswordHasher<ApplicationUser>>();
        services.AddScoped<IAuthService, Services.AuthService>();
        services.AddScoped<IWatchlistService, WatchlistService>();
        services.AddScoped<IHistoryService, HistoryService>();
        services.AddValidatorsFromAssemblyContaining<RegisterRequestValidator>();

        return services;
    }
}
