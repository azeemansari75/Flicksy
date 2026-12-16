using Microsoft.EntityFrameworkCore;
using Movies.DAL.Context;
using Movies.DAL.Entities;
using Movies.DAL.RepositoryContracts;

namespace Movies.DAL.Repositories;

public class MoviesRepository : IMoviesRepository
{
    private readonly MoviesDbContext _dbContext;

    public MoviesRepository(MoviesDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    public async Task<Movie?> GetByMovieRecordIdAsync(Guid movieRecordId, CancellationToken cancellationToken = default)
    {
        return await _dbContext.Movies
            .AsNoTracking()
            .FirstOrDefaultAsync(m => m.MovieRecordId == movieRecordId, cancellationToken);
    }

    public async Task<Movie?> GetByTmdbMovieIdAsync(int tmdbMovieId, CancellationToken cancellationToken = default)
    {
        return await _dbContext.Movies
            .AsNoTracking()
            .FirstOrDefaultAsync(m => m.TMDBMovieId == tmdbMovieId, cancellationToken);
    }

    public async Task<Movie> AddAsync(Movie movie, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(movie);

        if (movie.MovieRecordId == Guid.Empty)
        {
            movie.MovieRecordId = Guid.NewGuid();
        }

        await _dbContext.Movies.AddAsync(movie, cancellationToken);
        await _dbContext.SaveChangesAsync(cancellationToken);
        return movie;
    }

    public async Task<bool> DeleteAsync(Guid movieRecordId, CancellationToken cancellationToken = default)
    {
        Movie? movie = await _dbContext.Movies
            .FirstOrDefaultAsync(m => m.MovieRecordId == movieRecordId, cancellationToken);

        if (movie is null)
        {
            return false;
        }

        _dbContext.Movies.Remove(movie);
        await _dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }
}
