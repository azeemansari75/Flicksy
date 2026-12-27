using System.Text.Json;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Movies.API.HealthChecks;

// Writes minimal JSON health status without leaking credentials, server info, or stack traces.
public static class HealthCheckResponseWriter
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web);

    public static Task WriteResponseAsync(HttpContext context, HealthReport report)
    {
        context.Response.ContentType = "application/json; charset=utf-8";

        var payload = new
        {
            status = report.Status.ToString(),
            checks = report.Entries.Select(entry => new
            {
                name = entry.Key,
                status = entry.Value.Status.ToString()
            })
        };

        return context.Response.WriteAsJsonAsync(payload, JsonOptions);
    }
}
