namespace Movies.BLL.DTOs.Requests;

// Input model for logging a trailer watch; validated by AddToHistoryRequestValidator.
public class AddToHistoryRequestDto
{
    public int TmdbMovieId { get; set; }
}
