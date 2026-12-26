namespace Movies.BLL.DTOs.Requests;

// Input model for adding a movie to the user's Watchlist; validated by AddToWatchlistRequestValidator.
public class AddToWatchlistRequestDto
{
    public int TmdbMovieId { get; set; }
}
