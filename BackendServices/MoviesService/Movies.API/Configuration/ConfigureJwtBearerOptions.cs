using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace Movies.API.Configuration;

// Configures ASP.NET Core to validate incoming JWT tokens issued by Auth.API on protected endpoints.
public sealed class ConfigureJwtBearerOptions : IConfigureNamedOptions<JwtBearerOptions>
{
    private readonly JwtValidationOptions _jwtOptions;

    public ConfigureJwtBearerOptions(IOptions<JwtValidationOptions> jwtOptions)
    {
        _jwtOptions = jwtOptions.Value;
    }

    public void Configure(string? name, JwtBearerOptions options)
    {
        if (!string.Equals(name, JwtBearerDefaults.AuthenticationScheme, StringComparison.Ordinal))
        {
            return;
        }

        // Ensure JWT configuration is valid before building validation rules.
        _jwtOptions.Validate();

        options.TokenValidationParameters = new TokenValidationParameters
        {
            // Reject tokens issued by another server or meant for a different app.
            ValidateIssuer = true,
            ValidIssuer = _jwtOptions.Issuer,
            ValidateAudience = true,
            ValidAudience = _jwtOptions.Audience,
            // Verify the HMAC signature using the same secret key used by Auth.API.
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtOptions.SecretKey)),
            // Reject expired tokens immediately with no extra grace period.
            ValidateLifetime = true,
            ClockSkew = TimeSpan.Zero
        };
    }

    public void Configure(JwtBearerOptions options)
    {
        Configure(JwtBearerDefaults.AuthenticationScheme, options);
    }
}
