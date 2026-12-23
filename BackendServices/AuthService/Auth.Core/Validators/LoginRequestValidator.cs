using Auth.Core.DTOs.Requests;
using FluentValidation;

namespace Auth.Core.Validators;

// Validates login inputs before AuthController.Login runs (returns HTTP 400 if missing or malformed).
public class LoginRequestValidator : AbstractValidator<LoginRequestDto>
{
    public LoginRequestValidator()
    {
        // ApplyConditionTo.CurrentValidator skips EmailAddress() when Email is empty to avoid duplicate errors.
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required.")
            .MaximumLength(256).WithMessage("Email cannot exceed 256 characters.")
            .EmailAddress().WithMessage("A valid email address is required.")
            .When(x => !string.IsNullOrWhiteSpace(x.Email), ApplyConditionTo.CurrentValidator);

        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required.")
            .MaximumLength(500).WithMessage("Password cannot exceed 500 characters.");
    }
}
