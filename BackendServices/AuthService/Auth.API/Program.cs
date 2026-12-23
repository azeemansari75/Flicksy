using Auth.API.Configuration;
using Auth.API.ExceptionHandling;
using Auth.API.Filters;
using Auth.Core;
using Auth.Core.Configuration;
using Auth.Core.Mapping;
using Auth.Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Options;

// Configures which frontend origins can call this API from a browser.
const string frontendCorsPolicyName = "FrontendCorsPolicy";

var builder = WebApplication.CreateBuilder(args);

// Read allowed frontend URLs (such as Vite on http://localhost:5173) from configuration.
string[] allowedOrigins = (builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [])
    .Where(origin => !string.IsNullOrWhiteSpace(origin))
    .Select(origin => origin.Trim().TrimEnd('/'))
    .Distinct(StringComparer.OrdinalIgnoreCase)
    .ToArray();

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

// Register controllers and run FluentValidation automatically before each action.
builder.Services.AddControllers(options =>
{
    options.Filters.Add<FluentValidationActionFilter>();
});
// Register ProblemDetails formatting and our centralized global exception handler.
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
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

// Fail fast at startup if JWT secret, issuer, audience, or expiration settings are missing or invalid.
app.Services.GetRequiredService<IOptions<JwtOptions>>().Value.Validate();

// Middleware order matters: catch errors first, apply CORS, identify user (auth), check access, then run endpoints.
app.UseExceptionHandler();
app.UseCors(frontendCorsPolicyName);
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
