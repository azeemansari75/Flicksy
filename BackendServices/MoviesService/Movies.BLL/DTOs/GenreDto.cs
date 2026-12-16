using System.Text.Json.Serialization;

namespace Movies.BLL.DTOs;

public class GenreDto
{
    [JsonPropertyName("id")]
    public int Id { get; set; }

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;
}
