using System.Text.Json.Serialization;

namespace Movies.BLL.DTOs;

// Represents a movie trailer or video from TMDB; [JsonPropertyName] maps TMDB snake_case fields to C# properties.
public class MovieVideoDto
{
    [JsonPropertyName("id")]
    public string Id { get; set; } = string.Empty;

    [JsonPropertyName("name")]
    public string Name { get; set; } = string.Empty;

    [JsonPropertyName("key")]
    public string Key { get; set; } = string.Empty;

    [JsonPropertyName("site")]
    public string Site { get; set; } = string.Empty;

    [JsonPropertyName("type")]
    public string Type { get; set; } = string.Empty;

    [JsonPropertyName("official")]
    public bool Official { get; set; }

    [JsonPropertyName("published_at")]
    public DateTimeOffset? PublishedAt { get; set; }

    [JsonPropertyName("iso_639_1")]
    public string? Iso6391 { get; set; }

    [JsonPropertyName("iso_3166_1")]
    public string? Iso31661 { get; set; }

    // Builds the full watch URL from the YouTube key on demand instead of storing video URLs in our database.
    public string? YouTubeUrl =>
        string.Equals(Site, "YouTube", StringComparison.OrdinalIgnoreCase) && !string.IsNullOrWhiteSpace(Key)
            ? $"https://www.youtube.com/watch?v={Uri.EscapeDataString(Key)}"
            : null;
}
