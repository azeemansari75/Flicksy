using FluentValidation;
using Movies.BLL.DTOs.Requests;

namespace Movies.BLL.Validators;

// Rejects non-positive movie IDs before calling MoviesController.GetById or GetVideos.
public class MovieRequestValidator : AbstractValidator<MovieRequestDto>
{
    public MovieRequestValidator()
    {
        RuleFor(x => x.TmdbMovieId)
            .GreaterThan(0).WithMessage("TMDB movie ID must be greater than zero.");
    }
}
