using Auth.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Auth.Infrastructure.Configurations;

public class MovieConfiguration : IEntityTypeConfiguration<Movie>
{
    public void Configure(EntityTypeBuilder<Movie> builder)
    {
        builder.ToTable("Movies");

        builder.HasKey(m => m.MovieRecordId);

        builder.Property(m => m.TMDBMovieId)
            .IsRequired();

        builder.HasIndex(m => m.TMDBMovieId)
            .IsUnique();
    }
}
