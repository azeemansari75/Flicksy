namespace Movies.BLL.DTOs.Requests;

public class PagedMoviesRequestDto
{
    public int? Page { get; set; }

    public string? Language { get; set; }
}
