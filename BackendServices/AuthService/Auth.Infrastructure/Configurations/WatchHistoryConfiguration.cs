using Auth.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Auth.Infrastructure.Configurations;

public class WatchHistoryConfiguration : IEntityTypeConfiguration<WatchHistory>
{
    public void Configure(EntityTypeBuilder<WatchHistory> builder)
    {
        builder.ToTable("WatchHistory");

        builder.HasKey(h => h.HistoryId);

        builder.Property(h => h.UserId)
            .IsRequired();

        builder.Property(h => h.TMDBMovieId)
            .IsRequired();

        builder.Property(h => h.WatchedAt)
            .IsRequired();

        builder.HasOne(h => h.ApplicationUser)
            .WithMany(u => u.WatchHistory)
            .HasForeignKey(h => h.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
