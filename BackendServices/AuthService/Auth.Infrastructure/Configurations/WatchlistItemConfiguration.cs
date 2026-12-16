using Auth.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Auth.Infrastructure.Configurations;

public class WatchlistItemConfiguration : IEntityTypeConfiguration<WatchlistItem>
{
    public void Configure(EntityTypeBuilder<WatchlistItem> builder)
    {
        builder.ToTable("WatchlistItems");

        builder.HasKey(w => w.WatchlistItemId);

        builder.Property(w => w.UserId)
            .IsRequired();

        builder.Property(w => w.MovieRecordId)
            .IsRequired();

        builder.Property(w => w.AddedAt)
            .IsRequired();

        builder.HasIndex(w => new { w.UserId, w.MovieRecordId })
            .IsUnique();

        builder.HasOne(w => w.ApplicationUser)
            .WithMany(u => u.WatchlistItems)
            .HasForeignKey(w => w.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasOne(w => w.Movie)
            .WithMany(m => m.WatchlistItems)
            .HasForeignKey(w => w.MovieRecordId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
