using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Auth.Infrastructure.Configurations;

// EF Core value converters ensuring SQL Server datetime2 values always serialize as UTC timestamps.
internal static class UtcDateTimeConverters
{
    public static readonly ValueConverter<DateTime, DateTime> UtcDateTime = new(
        v => NormalizeToUtc(v),
        // SQL Server datetime2 strips timezone info, so tag loaded values as DateTimeKind.Utc.
        v => DateTime.SpecifyKind(v, DateTimeKind.Utc));

    public static readonly ValueConverter<DateTime?, DateTime?> NullableUtcDateTime = new(
        v => v.HasValue ? NormalizeToUtc(v.Value) : null,
        v => v.HasValue ? DateTime.SpecifyKind(v.Value, DateTimeKind.Utc) : null);

    private static DateTime NormalizeToUtc(DateTime value) => value.Kind switch
    {
        DateTimeKind.Utc => value,
        DateTimeKind.Local => value.ToUniversalTime(),
        _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
    };
}
