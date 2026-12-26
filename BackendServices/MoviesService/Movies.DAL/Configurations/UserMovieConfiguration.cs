using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Movies.BLL.Entities;

namespace Movies.DAL.Configurations;

// Defines the SQL Server table mapping, check constraint, and indexes for the existing FlicksyMovies table.
// Foreign-key referential integrity and cascade delete to FlicksyUsers remain enforced by SQL Server.
public class UserMovieConfiguration : IEntityTypeConfiguration<UserMovie>
{
    public void Configure(EntityTypeBuilder<UserMovie> builder)
    {
        // Store both Watchlist and History rows in one table, enforced by a database check constraint.
        builder.ToTable("FlicksyMovies", tableBuilder =>
        {
            tableBuilder.HasCheckConstraint(
                "CK_FlicksyMovies_Type",
                "[Type] IN ('Watchlist', 'History')");
        });

        builder.HasKey(um => um.Id);

        builder.Property(um => um.UserId)
            .IsRequired();

        builder.Property(um => um.TMDBMovieId)
            .IsRequired();

        builder.Property(um => um.Type)
            .IsRequired()
            .HasMaxLength(20);

        // Keep UTC DateTimeKind intact when reading nullable timestamps back from SQL Server.
        builder.Property(um => um.AddedAt)
            .IsRequired(false)
            .HasConversion(UtcDateTimeConverters.NullableUtcDateTime);

        builder.Property(um => um.WatchedAt)
            .IsRequired(false)
            .HasConversion(UtcDateTimeConverters.NullableUtcDateTime);

        // Filtered unique index: a user cannot watchlist the same movie twice, while History can repeat movies.
        builder.HasIndex(um => new { um.UserId, um.TMDBMovieId })
            .IsUnique()
            .HasFilter("[Type] = 'Watchlist'")
            .HasDatabaseName("IX_FlicksyMovies_UserId_TMDBMovieId_Watchlist");

        // Speeds up queries that filter a user's Watchlist or History entries.
        builder.HasIndex(um => new { um.UserId, um.Type })
            .HasDatabaseName("IX_FlicksyMovies_UserId_Type");
    }
}
