using Microsoft.EntityFrameworkCore;
using Movies.BLL.Entities;

namespace Movies.DAL.Context;

// EF Core database session connecting MoviesService to the FlicksyMovies table in FlicksyDb.
public class MoviesDbContext : DbContext
{
    public MoviesDbContext(DbContextOptions<MoviesDbContext> options)
        : base(options)
    {
    }

    public DbSet<UserMovie> UserMovies => Set<UserMovie>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        // Automatically loads Fluent API table rules (UserMovieConfiguration).
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(MoviesDbContext).Assembly);
    }
}
