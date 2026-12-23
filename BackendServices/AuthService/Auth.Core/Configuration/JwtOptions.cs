using System.Text;

namespace Auth.Core.Configuration;

// Holds JWT settings loaded from configuration (User Secrets or environment variables).
public sealed class JwtOptions
{
    public const string SectionName = "Jwt";
    // HMAC-SHA256 requires a secret key of at least 32 bytes (256 bits).
    public const int MinimumSecretKeyBytes = 32;

    public string SecretKey { get; set; } = string.Empty;

    public string Issuer { get; set; } = string.Empty;

    public string Audience { get; set; } = string.Empty;

    public int ExpirationMinutes { get; set; }

    // Ensures all required JWT settings exist and meet minimum security length before tokens are created or validated.
    public void Validate()
    {
        if (string.IsNullOrWhiteSpace(SecretKey))
        {
            throw new InvalidOperationException(
                "JWT SecretKey is not configured. Configure 'Jwt:SecretKey' via User Secrets or environment variables.");
        }

        if (Encoding.UTF8.GetByteCount(SecretKey) < MinimumSecretKeyBytes)
        {
            throw new InvalidOperationException(
                $"JWT SecretKey must be at least {MinimumSecretKeyBytes} bytes (256 bits) for HMAC-SHA256.");
        }

        if (string.IsNullOrWhiteSpace(Issuer))
        {
            throw new InvalidOperationException("JWT Issuer is not configured.");
        }

        if (string.IsNullOrWhiteSpace(Audience))
        {
            throw new InvalidOperationException("JWT Audience is not configured.");
        }

        if (ExpirationMinutes <= 0)
        {
            throw new InvalidOperationException("JWT ExpirationMinutes must be greater than zero.");
        }
    }
}
