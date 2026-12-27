using System.Globalization;
using System.Net;
using System.Threading.RateLimiting;
using Auth.API.Configuration;
using Auth.API.ExceptionHandling;
using Auth.API.Filters;
using Auth.API.HealthChecks;
using Auth.Core;
using Auth.Core.Configuration;
using Auth.Core.Mapping;
using Auth.Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;

// Configures which frontend origins can call this API from a browser.
const string frontendCorsPolicyName = "FrontendCorsPolicy";
const string authLoginRateLimitPolicy = "AuthLoginPolicy";
const string authRegisterRateLimitPolicy = "AuthRegisterPolicy";

var builder = WebApplication.CreateBuilder(args);

// Read and validate explicit CORS origins (wildcards are always rejected).
string[] allowedOrigins = ParseAndValidateCorsOrigins(builder.Configuration);

// Configure forwarded headers for TLS-terminating reverse proxies while trusting only loopback and configured proxies.
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.ForwardLimit = 1;

    foreach (string proxyIp in builder.Configuration.GetSection("ForwardedHeaders:KnownProxies").Get<string[]>() ?? [])
    {
        if (string.IsNullOrWhiteSpace(proxyIp))
        {
            continue;
        }

        if (!IPAddress.TryParse(proxyIp.Trim(), out IPAddress? parsedIp))
        {
            throw new InvalidOperationException(
                $"Invalid IP address '{proxyIp}' configured in 'ForwardedHeaders:KnownProxies'.");
        }

        options.KnownProxies.Add(parsedIp);
    }

    foreach (string cidr in builder.Configuration.GetSection("ForwardedHeaders:KnownIPNetworks").Get<string[]>() ?? [])
    {
        if (string.IsNullOrWhiteSpace(cidr))
        {
            continue;
        }

        if (!System.Net.IPNetwork.TryParse(cidr.Trim(), out System.Net.IPNetwork parsedNetwork))
        {
            throw new InvalidOperationException(
                $"Invalid CIDR network '{cidr}' configured in 'ForwardedHeaders:KnownIPNetworks'.");
        }

        options.KnownIPNetworks.Add(parsedNetwork);
    }
});

builder.Services.AddHsts(options =>
{
    options.Preload = false;
    options.IncludeSubDomains = false;
    options.MaxAge = TimeSpan.FromDays(365);
});

// Browsers block requests from another port or domain unless CORS explicitly allows them.
builder.Services.AddCors(options =>
{
    options.AddPolicy(frontendCorsPolicyName, policy =>
    {
        if (allowedOrigins.Length > 0)
        {
            policy.WithOrigins(allowedOrigins);
        }

        // Allow REST methods plus Authorization header for JWT bearer tokens.
        policy.WithMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
              .WithHeaders("Authorization", "Content-Type");
    });
});

// Configure per-IP fixed-window rate limits for authentication endpoints.
int loginPermitLimit = GetPositiveIntSetting(builder.Configuration, "RateLimiting:LoginPermitLimit", 10);
int loginWindowSeconds = GetPositiveIntSetting(builder.Configuration, "RateLimiting:LoginWindowSeconds", 60);
int registerPermitLimit = GetPositiveIntSetting(builder.Configuration, "RateLimiting:RegisterPermitLimit", 5);
int registerWindowSeconds = GetPositiveIntSetting(builder.Configuration, "RateLimiting:RegisterWindowSeconds", 60);

builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    options.AddPolicy(authLoginRateLimitPolicy, httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: GetClientIpPartitionKey(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = loginPermitLimit,
                Window = TimeSpan.FromSeconds(loginWindowSeconds),
                QueueLimit = 0,
                AutoReplenishment = true
            }));

    options.AddPolicy(authRegisterRateLimitPolicy, httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: GetClientIpPartitionKey(httpContext),
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = registerPermitLimit,
                Window = TimeSpan.FromSeconds(registerWindowSeconds),
                QueueLimit = 0,
                AutoReplenishment = true
            }));

    options.OnRejected = async (context, cancellationToken) =>
    {
        if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out TimeSpan retryAfter))
        {
            context.HttpContext.Response.Headers.RetryAfter =
                Math.Ceiling(retryAfter.TotalSeconds).ToString(CultureInfo.InvariantCulture);
        }

        const string message = "Too many requests. Please try again later.";
        ProblemDetails problemDetails = new()
        {
            Status = StatusCodes.Status429TooManyRequests,
            Title = "Too many requests.",
            Detail = message,
            Instance = context.HttpContext.Request.Path
        };
        problemDetails.Extensions["message"] = message;

        context.HttpContext.Response.StatusCode = StatusCodes.Status429TooManyRequests;
        await context.HttpContext.Response.WriteAsJsonAsync(problemDetails, cancellationToken);
    };
});

// Register controllers and run FluentValidation automatically before each action.
builder.Services.AddControllers(options =>
{
    options.Filters.Add<FluentValidationActionFilter>();
});
// Register ProblemDetails formatting, centralized global exception handler, and liveness/readiness health checks.
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddHealthChecks()
    .AddCheck<DatabaseReadinessHealthCheck>("database", tags: ["ready"]);

// Register application services, validators, repositories, database context, and AutoMapper.
builder.Services.AddCore(builder.Configuration);
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddAutoMapper(typeof(AuthMappingProfile).Assembly);

// Enable JWT Bearer authentication and load token validation settings from ConfigureJwtBearerOptions.
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer();
builder.Services.ConfigureOptions<ConfigureJwtBearerOptions>();
builder.Services.AddAuthorization();

var app = builder.Build();

// Fail fast at startup if JWT or required non-development settings are missing or invalid.
if (!EF.IsDesignTime)
{
    app.Services.GetRequiredService<IOptions<JwtOptions>>().Value.Validate();
    ValidateProductionConfiguration(app.Environment, builder.Configuration, allowedOrigins);
}

// Middleware order: resolve trusted proxy scheme/IP first, enforce HTTPS/HSTS outside Development,
// catch errors, apply CORS before rate limiting so 429 responses carry CORS headers, then auth & endpoints.
app.UseForwardedHeaders();
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

app.UseExceptionHandler();

if (!app.Environment.IsDevelopment())
{
    app.UseWhen(
        context => !context.Request.Path.StartsWithSegments("/health"),
        branch => branch.UseHttpsRedirection());
}

app.UseCors(frontendCorsPolicyName);
app.UseRateLimiter();
app.UseAuthentication();
app.UseAuthorization();

app.MapHealthChecks("/health/live", new HealthCheckOptions
{
    Predicate = _ => false,
    ResponseWriter = HealthCheckResponseWriter.WriteResponseAsync
}).DisableRateLimiting();

app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("ready"),
    ResponseWriter = HealthCheckResponseWriter.WriteResponseAsync
}).DisableRateLimiting();

app.MapControllers();

app.Run();

static string[] ParseAndValidateCorsOrigins(IConfiguration configuration)
{
    string[] rawOrigins = configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
    List<string> validated = [];

    foreach (string rawOrigin in rawOrigins)
    {
        if (string.IsNullOrWhiteSpace(rawOrigin))
        {
            continue;
        }

        string normalized = rawOrigin.Trim().TrimEnd('/');
        if (normalized.Contains('*', StringComparison.Ordinal))
        {
            throw new InvalidOperationException(
                "Wildcard origins ('*') are not allowed in 'Cors:AllowedOrigins'. Configure explicit origins instead.");
        }

        if (!Uri.TryCreate(normalized, UriKind.Absolute, out Uri? uri) ||
            (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            throw new InvalidOperationException(
                $"Invalid CORS origin '{rawOrigin}' in 'Cors:AllowedOrigins'. Provide an absolute http:// or https:// origin.");
        }

        validated.Add(normalized);
    }

    return validated
        .Distinct(StringComparer.OrdinalIgnoreCase)
        .ToArray();
}

static void ValidateProductionConfiguration(
    IHostEnvironment environment,
    IConfiguration configuration,
    string[] allowedOrigins)
{
    if (environment.IsDevelopment())
    {
        return;
    }

    string? allowedHosts = configuration["AllowedHosts"];
    if (string.IsNullOrWhiteSpace(allowedHosts) ||
        string.Equals(allowedHosts.Trim(), "*", StringComparison.Ordinal))
    {
        throw new InvalidOperationException(
            "AllowedHosts configuration is missing or unrestricted ('*'). Configure explicit allowed hostnames via 'AllowedHosts' for non-development environments.");
    }

    if (allowedOrigins.Length == 0)
    {
        throw new InvalidOperationException(
            "CORS configuration is missing. Configure at least one explicit origin in 'Cors:AllowedOrigins' for non-development environments.");
    }
}

static int GetPositiveIntSetting(IConfiguration configuration, string key, int defaultValue)
{
    int? configured = configuration.GetValue<int?>(key);
    return configured.HasValue && configured.Value > 0 ? configured.Value : defaultValue;
}

static string GetClientIpPartitionKey(HttpContext httpContext)
{
    IPAddress? remoteIp = httpContext.Connection.RemoteIpAddress;
    if (remoteIp is null)
    {
        return "unknown";
    }

    if (remoteIp.IsIPv4MappedToIPv6)
    {
        remoteIp = remoteIp.MapToIPv4();
    }

    return remoteIp.ToString();
}
