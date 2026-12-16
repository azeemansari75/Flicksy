namespace Movies.DAL.Entities;

public class Movie
{
    public Guid MovieRecordId { get; set; } = Guid.NewGuid();

    public int TMDBMovieId { get; set; }
}
