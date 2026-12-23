using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;

namespace Auth.Core.ServiceContracts;

// Generates signed JWT access tokens for authenticated users.
public interface IJwtTokenGenerator
{
    JwtTokenResult GenerateToken(ApplicationUser user);
}
