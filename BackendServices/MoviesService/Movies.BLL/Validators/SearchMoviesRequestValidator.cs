using FluentValidation;
using Movies.BLL.DTOs.Requests;

namespace Movies.BLL.Validators;

public class SearchMoviesRequestValidator : AbstractValidator<SearchMoviesRequestDto>
{
    public SearchMoviesRequestValidator()
    {
        RuleFor(x => x.Query)
            .NotEmpty().WithMessage("Query parameter 'query' is required.");

        RuleFor(x => x.Page)
            .InclusiveBetween(1, 500).WithMessage("Query parameter 'page' must be between 1 and 500.")
            .When(x => x.Page.HasValue);
    }
}
