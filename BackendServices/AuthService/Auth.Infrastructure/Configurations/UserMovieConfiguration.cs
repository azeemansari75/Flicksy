using Auth.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Auth.Infrastructure.Configurations;

// Defines the SQL Server schema rules, foreign key, and indexes for the shared FlicksyMovies table.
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

        // Link each movie entry to its owner and automatically delete all their entries if the user is deleted.
        builder.HasOne(um => um.ApplicationUser)
            .WithMany(u => u.UserMovies)
            .HasForeignKey(um => um.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
