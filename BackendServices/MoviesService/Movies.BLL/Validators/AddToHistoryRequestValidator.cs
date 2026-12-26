using FluentValidation;
using Movies.BLL.DTOs.Requests;

namespace Movies.BLL.Validators;

// Rejects non-positive TMDB movie IDs before HistoryController.AddToHistory runs (returns HTTP 400).
public class AddToHistoryRequestValidator : AbstractValidator<AddToHistoryRequestDto>
{
    public AddToHistoryRequestValidator()
    {
        RuleFor(x => x.TmdbMovieId)
            .GreaterThan(0).WithMessage("TMDB movie ID must be greater than zero.");
    }
}
