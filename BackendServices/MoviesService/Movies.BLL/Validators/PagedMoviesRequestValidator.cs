using FluentValidation;
using Movies.BLL.DTOs.Requests;

namespace Movies.BLL.Validators;

public class PagedMoviesRequestValidator : AbstractValidator<PagedMoviesRequestDto>
{
    public PagedMoviesRequestValidator()
    {
        RuleFor(x => x.Page)
            .InclusiveBetween(1, 500).WithMessage("Query parameter 'page' must be between 1 and 500.")
            .When(x => x.Page.HasValue);
    }
}
