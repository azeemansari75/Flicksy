using Movies.DAL.Entities;

namespace Movies.DAL.RepositoryContracts;

public interface IMoviesRepository
{
    Task<Movie?> GetByMovieRecordIdAsync(Guid movieRecordId, CancellationToken cancellationToken = default);

    Task<Movie?> GetByTmdbMovieIdAsync(int tmdbMovieId, CancellationToken cancellationToken = default);

    Task<Movie> AddAsync(Movie movie, CancellationToken cancellationToken = default);

    Task<Movie> GetOrCreateAsync(Movie movie, CancellationToken cancellationToken = default);

    Task<Movie> GetOrCreateByTmdbMovieIdAsync(int tmdbMovieId, CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(Guid movieRecordId, CancellationToken cancellationToken = default);
}
