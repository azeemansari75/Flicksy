using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Auth.Core.DTOs.Requests;
using Auth.Core.DTOs.Responses;
using Auth.Core.ServiceContracts;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Auth.API.Controllers;

// Exposes HTTP endpoints for registration, login, and the signed-in user's profile.
[Route("api/auth")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly IAuthService _authService;

    // Receive IAuthService via dependency injection instead of creating it manually.
    public AuthController(IAuthService authService)
    {
        _authService = authService;
    }

    // Creates a new user account and returns 201 Created, 400 Bad Request, or 409 Conflict.
    [HttpPost("register")]
    [ProducesResponseType(typeof(UserResponseDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto request, CancellationToken cancellationToken)
    {
        // Pass validated request data down to AuthService to hash the password and save the user.
        RegisterResult result = await _authService.RegisterAsync(request, cancellationToken);

        // HTTP 409 Conflict means an account with that email already exists.
        if (result.IsDuplicateEmail)
        {
            return Conflict(new { message = result.ErrorMessage });
        }

        if (!result.Succeeded || result.User is null)
        {
            return BadRequest(new { message = result.ErrorMessage ?? "User registration failed." });
        }

        return StatusCode(StatusCodes.Status201Created, result.User);
    }

    // Checks email and password and returns a signed JWT access token on success.
    [HttpPost("login")]
    [ProducesResponseType(typeof(LoginResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto request, CancellationToken cancellationToken)
    {
        LoginResult result = await _authService.LoginAsync(request, cancellationToken);

        // Return a generic 401 Unauthorized without revealing whether email or password was wrong.
        if (!result.Succeeded || result.Response is null)
        {
            return Unauthorized(new { message = result.ErrorMessage ?? "Invalid email or password." });
        }

        return Ok(result.Response);
    }

    // [Authorize] blocks unauthenticated requests (401) before this method runs.
    [Authorize]
    [HttpGet("me")]
    [ProducesResponseType(typeof(UserResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> GetCurrentUser(CancellationToken cancellationToken)
    {
        // Identify the user from their verified JWT claims, never from client query/body input.
        if (!TryGetAuthenticatedUserId(out Guid userId))
        {
            return Unauthorized();
        }

        UserResponseDto? user = await _authService.GetCurrentUserProfileAsync(userId, cancellationToken);
        if (user is null)
        {
            return NotFound(new { message = "User not found." });
        }

        return Ok(user);
    }

    // Updates only the signed-in user's display name.
    [Authorize]
    [HttpPut("profile")]
    [ProducesResponseType(typeof(UserResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> UpdateProfile(
        [FromBody] UpdateProfileRequestDto request,
        CancellationToken cancellationToken)
    {
        if (!TryGetAuthenticatedUserId(out Guid userId))
        {
            return Unauthorized();
        }

        UserResponseDto? updatedUser = await _authService.UpdateProfileAsync(userId, request, cancellationToken);
        if (updatedUser is null)
        {
            return NotFound(new { message = "User not found." });
        }

        return Ok(updatedUser);
    }

    // Check NameIdentifier first because ASP.NET Core remaps "sub" to it by default, with "sub" as fallback.
    private bool TryGetAuthenticatedUserId(out Guid userId)
    {
        string? claimValue = User.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? User.FindFirstValue(JwtRegisteredClaimNames.Sub);

        return Guid.TryParse(claimValue, out userId) && userId != Guid.Empty;
    }
}
