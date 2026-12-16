using System.Globalization;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Auth.Core.Configuration;
using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;
using Auth.Core.ServiceContracts;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace Auth.Core.Services;

public class JwtTokenGenerator : IJwtTokenGenerator
{
    private readonly JwtOptions _options;

    public JwtTokenGenerator(IOptions<JwtOptions> options)
    {
        _options = options.Value;
        _options.Validate();
    }

    public JwtTokenResult GenerateToken(ApplicationUser user)
    {
        ArgumentNullException.ThrowIfNull(user);

        DateTime utcNow = DateTime.UtcNow;
        DateTime expiresAt = utcNow.AddMinutes(_options.ExpirationMinutes);
        long issuedAtUnixSeconds = new DateTimeOffset(utcNow).ToUnixTimeSeconds();

        Claim[] claims =
        [
            new Claim(JwtRegisteredClaimNames.Sub, user.UserId.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
            new Claim(JwtRegisteredClaimNames.Iat, issuedAtUnixSeconds.ToString(CultureInfo.InvariantCulture), ClaimValueTypes.Integer64)
        ];

        SymmetricSecurityKey signingKey = new(Encoding.UTF8.GetBytes(_options.SecretKey));
        SigningCredentials credentials = new(signingKey, SecurityAlgorithms.HmacSha256);

        JwtSecurityToken token = new(
            issuer: _options.Issuer,
            audience: _options.Audience,
            claims: claims,
            notBefore: utcNow,
            expires: expiresAt,
            signingCredentials: credentials);

        string accessToken = new JwtSecurityTokenHandler().WriteToken(token);
        return new JwtTokenResult(accessToken, expiresAt);
    }
}
