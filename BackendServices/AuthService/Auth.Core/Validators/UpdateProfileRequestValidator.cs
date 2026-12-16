using Auth.Core.DTOs.Requests;
using FluentValidation;

namespace Auth.Core.Validators;

public class UpdateProfileRequestValidator : AbstractValidator<UpdateProfileRequestDto>
{
    public UpdateProfileRequestValidator()
    {
        RuleFor(x => x.PersonName)
            .MaximumLength(100).WithMessage("Person name cannot exceed 100 characters.")
            .When(x => x.PersonName is not null);
    }
}
