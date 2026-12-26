using FluentValidation;
using Movies.BLL.DTOs.Requests;

namespace Movies.BLL.Validators;

// Rejects non-positive TMDB movie IDs before WatchlistController.AddToWatchlist runs (returns HTTP 400).
public class AddToWatchlistRequestValidator : AbstractValidator<AddToWatchlistRequestDto>
{
    public AddToWatchlistRequestValidator()
    {
        RuleFor(x => x.TmdbMovieId)
            .GreaterThan(0).WithMessage("TMDB movie ID must be greater than zero.");
    }
}
