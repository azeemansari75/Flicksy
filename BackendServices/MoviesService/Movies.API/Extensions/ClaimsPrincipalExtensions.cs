using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;

namespace Movies.API.Extensions;

// Extracts the authenticated user's GUID from verified JWT claims.
public static class ClaimsPrincipalExtensions
{
    public static bool TryGetUserId(this ClaimsPrincipal user, out Guid userId)
    {
        // Check NameIdentifier first because ASP.NET Core remaps "sub" to it by default, with "sub" as fallback.
        string? claimValue = user.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? user.FindFirstValue(JwtRegisteredClaimNames.Sub);

        return Guid.TryParse(claimValue, out userId) && userId != Guid.Empty;
    }
}
