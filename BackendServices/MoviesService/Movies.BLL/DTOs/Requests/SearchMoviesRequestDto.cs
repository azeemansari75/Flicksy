namespace Movies.BLL.DTOs.Requests;

public class SearchMoviesRequestDto
{
    public string? Query { get; set; }

    public int? Page { get; set; }

    public string? Language { get; set; }
}
