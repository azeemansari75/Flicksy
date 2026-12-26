using Auth.Core.DTOs.Requests;
using FluentValidation;

namespace Auth.Core.Validators;

// Validates user registration inputs before AuthController.Register executes (returns HTTP 400 if invalid).
public class RegisterRequestValidator : AbstractValidator<RegisterRequestDto>
{
    public RegisterRequestValidator()
    {
        // ApplyConditionTo.CurrentValidator skips format/length checks when empty so NotEmpty reports only one error.
        RuleFor(x => x.Email)
            .NotEmpty().WithMessage("Email is required.")
            .MaximumLength(256).WithMessage("Email cannot exceed 256 characters.")
            .EmailAddress().WithMessage("A valid email address is required.")
            .When(x => !string.IsNullOrWhiteSpace(x.Email), ApplyConditionTo.CurrentValidator);

        // Skip length checks when password is empty/whitespace so NotEmpty reports only one error.
        RuleFor(x => x.Password)
            .NotEmpty().WithMessage("Password is required.")
            .MinimumLength(8).WithMessage("Password must be at least 8 characters long.")
            .When(x => !string.IsNullOrWhiteSpace(x.Password), ApplyConditionTo.CurrentValidator)
            .MaximumLength(500).WithMessage("Password cannot exceed 500 characters.")
            .When(x => !string.IsNullOrWhiteSpace(x.Password), ApplyConditionTo.CurrentValidator);

        RuleFor(x => x.PersonName)
            .MaximumLength(100).WithMessage("Person name cannot exceed 100 characters.")
            .When(x => x.PersonName is not null);
    }
}
