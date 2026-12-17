using Auth.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Auth.Infrastructure.Configurations;

public class UserMovieConfiguration : IEntityTypeConfiguration<UserMovie>
{
    public void Configure(EntityTypeBuilder<UserMovie> builder)
    {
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

        builder.Property(um => um.AddedAt)
            .IsRequired(false)
            .HasConversion(UtcDateTimeConverters.NullableUtcDateTime);

        builder.Property(um => um.WatchedAt)
            .IsRequired(false)
            .HasConversion(UtcDateTimeConverters.NullableUtcDateTime);

        builder.HasIndex(um => new { um.UserId, um.TMDBMovieId })
            .IsUnique()
            .HasFilter("[Type] = 'Watchlist'")
            .HasDatabaseName("IX_FlicksyMovies_UserId_TMDBMovieId_Watchlist");

        builder.HasIndex(um => new { um.UserId, um.Type })
            .HasDatabaseName("IX_FlicksyMovies_UserId_Type");

        builder.HasOne(um => um.ApplicationUser)
            .WithMany(u => u.UserMovies)
            .HasForeignKey(um => um.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
