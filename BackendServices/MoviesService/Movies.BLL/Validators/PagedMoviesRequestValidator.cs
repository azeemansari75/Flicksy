using FluentValidation;
using Movies.BLL.DTOs.Requests;

namespace Movies.BLL.Validators;

// Rejects invalid page numbers (TMDB allows pages 1 to 500) before calling Popular endpoints.
public class PagedMoviesRequestValidator : AbstractValidator<PagedMoviesRequestDto>
{
    public PagedMoviesRequestValidator()
    {
        RuleFor(x => x.Page)
            .InclusiveBetween(1, 500).WithMessage("Query parameter 'page' must be between 1 and 500.")
            .When(x => x.Page.HasValue);
    }
}
