using Auth.Core.DTOs.Requests;
using Auth.Core.DTOs.Responses;

namespace Auth.Core.ServiceContracts;

public interface IAuthService
{
    Task<RegisterResult> RegisterAsync(RegisterRequestDto request, CancellationToken cancellationToken = default);

    Task<LoginResult> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default);

    Task<UserResponseDto?> GetCurrentUserProfileAsync(Guid userId, CancellationToken cancellationToken = default);

    Task<UserResponseDto?> UpdateProfileAsync(
        Guid userId,
        UpdateProfileRequestDto request,
        CancellationToken cancellationToken = default);
}
