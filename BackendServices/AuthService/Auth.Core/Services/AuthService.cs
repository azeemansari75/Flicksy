using Auth.Core.DTOs.Requests;
using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;
using Auth.Core.Exceptions;
using Auth.Core.RepositoryContracts;
using Auth.Core.ServiceContracts;
using AutoMapper;
using Microsoft.AspNetCore.Identity;

namespace Auth.Core.Services;

public class AuthService : IAuthService
{
    private readonly IUsersRepository _usersRepository;
    private readonly IPasswordHasher<ApplicationUser> _passwordHasher;
    private readonly IJwtTokenGenerator _jwtTokenGenerator;
    private readonly IMapper _mapper;

    public AuthService(
        IUsersRepository usersRepository,
        IPasswordHasher<ApplicationUser> passwordHasher,
        IJwtTokenGenerator jwtTokenGenerator,
        IMapper mapper)
    {
        _usersRepository = usersRepository;
        _passwordHasher = passwordHasher;
        _jwtTokenGenerator = jwtTokenGenerator;
        _mapper = mapper;
    }

    public async Task<RegisterResult> RegisterAsync(RegisterRequestDto request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        string normalizedEmail = NormalizeEmail(request.Email);

        ApplicationUser? existingUser = await _usersRepository.GetUserByEmailAsync(normalizedEmail, cancellationToken);
        if (existingUser is not null)
        {
            return RegisterResult.DuplicateEmail();
        }

        ApplicationUser user = new()
        {
            Email = normalizedEmail,
            PersonName = string.IsNullOrWhiteSpace(request.PersonName)
                ? null
                : request.PersonName.Trim(),
            CreatedAt = DateTime.UtcNow
        };

        user.PasswordHash = _passwordHasher.HashPassword(user, request.Password);

        ApplicationUser savedUser;
        try
        {
            savedUser = await _usersRepository.AddUserAsync(user, cancellationToken);
        }
        catch (DuplicateEmailException)
        {
            return RegisterResult.DuplicateEmail();
        }

        UserResponseDto responseDto = _mapper.Map<UserResponseDto>(savedUser);

        return RegisterResult.Success(responseDto);
    }

    public async Task<LoginResult> LoginAsync(LoginRequestDto request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Password))
        {
            return LoginResult.Failure();
        }

        string normalizedEmail = NormalizeEmail(request.Email);

        ApplicationUser? user = await _usersRepository.GetUserByEmailAsync(normalizedEmail, cancellationToken);
        if (user is null)
        {
            return LoginResult.Failure();
        }

        PasswordVerificationResult verificationResult = _passwordHasher.VerifyHashedPassword(
            user,
            user.PasswordHash,
            request.Password);

        if (verificationResult == PasswordVerificationResult.Failed)
        {
            return LoginResult.Failure();
        }

        UserResponseDto userDto = _mapper.Map<UserResponseDto>(user);
        JwtTokenResult tokenResult = _jwtTokenGenerator.GenerateToken(user);

        LoginResponseDto responseDto = new()
        {
            AccessToken = tokenResult.AccessToken,
            ExpiresAt = tokenResult.ExpiresAt,
            User = userDto
        };

        return LoginResult.Success(responseDto);
    }

    public async Task<UserResponseDto?> GetCurrentUserProfileAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId cannot be empty.", nameof(userId));
        }

        ApplicationUser? user = await _usersRepository.GetUserByIdAsync(userId, cancellationToken);
        return user is null ? null : _mapper.Map<UserResponseDto>(user);
    }

    public async Task<UserResponseDto?> UpdateProfileAsync(
        Guid userId,
        UpdateProfileRequestDto request,
        CancellationToken cancellationToken = default)
    {
        if (userId == Guid.Empty)
        {
            throw new ArgumentException("UserId cannot be empty.", nameof(userId));
        }

        ArgumentNullException.ThrowIfNull(request);

        string? normalizedPersonName = string.IsNullOrWhiteSpace(request.PersonName)
            ? null
            : request.PersonName.Trim();

        if (normalizedPersonName is not null && normalizedPersonName.Length > 100)
        {
            throw new ArgumentException("Person name cannot exceed 100 characters.", nameof(request));
        }

        ApplicationUser? updatedUser = await _usersRepository.UpdatePersonNameAsync(
            userId,
            normalizedPersonName,
            cancellationToken);

        return updatedUser is null ? null : _mapper.Map<UserResponseDto>(updatedUser);
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}
