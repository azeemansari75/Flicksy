using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;

namespace Auth.Core.ServiceContracts;

public interface IJwtTokenGenerator
{
    JwtTokenResult GenerateToken(ApplicationUser user);
}
