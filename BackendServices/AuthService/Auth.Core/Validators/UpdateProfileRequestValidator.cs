using Auth.Core.DTOs.Requests;
using FluentValidation;

namespace Auth.Core.Validators;

// Validates profile updates (name is optional, but cannot exceed the database 100-character limit).
public class UpdateProfileRequestValidator : AbstractValidator<UpdateProfileRequestDto>
{
    public UpdateProfileRequestValidator()
    {
        RuleFor(x => x.PersonName)
            .MaximumLength(100).WithMessage("Person name cannot exceed 100 characters.")
            .When(x => x.PersonName is not null);
    }
}
