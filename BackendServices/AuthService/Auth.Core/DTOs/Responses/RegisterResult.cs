namespace Auth.Core.DTOs.Responses;

// Represents the outcome of registration so the controller can choose 201 Created, 400 Bad Request, or 409 Conflict.
public class RegisterResult
{
    public bool Succeeded { get; init; }

    public bool IsDuplicateEmail { get; init; }

    public string? ErrorMessage { get; init; }

    public UserResponseDto? User { get; init; }

    public static RegisterResult Success(UserResponseDto user) => new()
    {
        Succeeded = true,
        User = user
    };

    public static RegisterResult DuplicateEmail(string message = "A user with this email already exists.") => new()
    {
        Succeeded = false,
        IsDuplicateEmail = true,
        ErrorMessage = message
    };
}
