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
    private readonly IMapper _mapper;

    public AuthService(
        IUsersRepository usersRepository,
        IPasswordHasher<ApplicationUser> passwordHasher,
        IMapper mapper)
    {
        _usersRepository = usersRepository;
        _passwordHasher = passwordHasher;
        _mapper = mapper;
    }

    public async Task<RegisterResult> RegisterAsync(RegisterRequestDto request, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(request);

        string normalizedEmail = request.Email.Trim().ToLowerInvariant();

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
}
