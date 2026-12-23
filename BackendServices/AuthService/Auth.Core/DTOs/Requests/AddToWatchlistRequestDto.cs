using System.ComponentModel.DataAnnotations;

namespace Auth.Core.DTOs.Requests;

// Input model for adding a movie to the user's Watchlist; model validation checks the ID and invalid values return HTTP 400.
public class AddToWatchlistRequestDto
{
    [Range(1, int.MaxValue, ErrorMessage = "TMDB movie ID must be greater than zero.")]
    public int TmdbMovieId { get; set; }
}
