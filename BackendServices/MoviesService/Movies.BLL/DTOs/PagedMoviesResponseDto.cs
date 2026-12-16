using System.Text.Json.Serialization;

namespace Movies.BLL.DTOs;

public class PagedMoviesResponseDto
{
    [JsonPropertyName("page")]
    public int Page { get; set; }

    [JsonPropertyName("total_pages")]
    public int TotalPages { get; set; }

    [JsonPropertyName("total_results")]
    public int TotalResults { get; set; }

    [JsonPropertyName("results")]
    public IReadOnlyList<MovieSummaryDto> Results { get; set; } = Array.Empty<MovieSummaryDto>();
}
