using Auth.Core.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Auth.Infrastructure.Configurations;

// Defines the SQL Server schema rules and constraints for the FlicksyUsers table.
public class ApplicationUserConfiguration : IEntityTypeConfiguration<ApplicationUser>
{
    public void Configure(EntityTypeBuilder<ApplicationUser> builder)
    {
        builder.ToTable("FlicksyUsers");

        builder.HasKey(u => u.UserId);

        builder.Property(u => u.Email)
            .IsRequired()
            .HasMaxLength(256);

        // Enforce unique emails at the database level to prevent duplicate accounts even under race conditions.
        builder.HasIndex(u => u.Email)
            .IsUnique();

        builder.Property(u => u.PasswordHash)
            .IsRequired()
            .HasMaxLength(500);

        builder.Property(u => u.PersonName)
            .IsRequired(false)
            .HasMaxLength(100);

        // Store and read CreatedAt as UTC so the frontend receives consistent ISO timestamps with 'Z'.
        builder.Property(u => u.CreatedAt)
            .IsRequired()
            .HasConversion(UtcDateTimeConverters.UtcDateTime);
    }
}
