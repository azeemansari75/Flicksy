namespace Movies.BLL.Configuration;

// Holds TMDB API settings loaded from configuration (ApiKey comes from User Secrets or environment variables).
public sealed class TmdbOptions
{
    public const string SectionName = "TMDB";

    public string BaseUrl { get; set; } = "https://api.themoviedb.org/3/";

    public string ApiKey { get; set; } = string.Empty;

    public int TimeoutSeconds { get; set; } = 15;
}
