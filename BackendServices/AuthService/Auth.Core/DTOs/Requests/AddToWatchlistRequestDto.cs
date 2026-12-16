using System.ComponentModel.DataAnnotations;

namespace Auth.Core.DTOs.Requests;

public class AddToWatchlistRequestDto
{
    [Range(1, int.MaxValue, ErrorMessage = "TMDB movie ID must be greater than zero.")]
    public int TmdbMovieId { get; set; }
}
