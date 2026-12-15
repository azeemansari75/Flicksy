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

        builder.Property(w => w.TMDBMovieId)
            .IsRequired();

        builder.Property(w => w.AddedAt)
            .IsRequired();

        builder.HasIndex(w => new { w.UserId, w.TMDBMovieId })
            .IsUnique();

        builder.HasOne(w => w.ApplicationUser)
            .WithMany(u => u.WatchlistItems)
            .HasForeignKey(w => w.UserId)
            .OnDelete(DeleteBehavior.Cascade);
    }
}
