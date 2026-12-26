using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Options;
using Movies.API.Configuration;
using Movies.API.ExceptionHandling;
using Movies.API.Filters;
using Movies.BLL;
using Movies.DAL;

// Configures which frontend origins can call Movies.API from a browser.
const string frontendCorsPolicyName = "FrontendCorsPolicy";

var builder = WebApplication.CreateBuilder(args);

// Read allowed frontend URLs (such as Vite on http://localhost:5173) from configuration.
string[] allowedOrigins = (builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [])
    .Where(origin => !string.IsNullOrWhiteSpace(origin))
    .Select(origin => origin.Trim().TrimEnd('/'))
    .Distinct(StringComparer.OrdinalIgnoreCase)
    .ToArray();

// Browsers block API calls across different ports unless CORS explicitly permits the frontend origin.
builder.Services.AddCors(options =>
{
    options.AddPolicy(frontendCorsPolicyName, policy =>
    {
        if (allowedOrigins.Length > 0)
        {
            policy.WithOrigins(allowedOrigins);
        }

        policy.WithMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
              .WithHeaders("Authorization", "Content-Type");
    });
});

// Register controllers and run FluentValidation automatically before each action executes.
builder.Services.AddControllers(options =>
{
    options.Filters.Add<FluentValidationActionFilter>();
});
// Register ProblemDetails formatting, centralized exception handling, business logic, and data access.
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddMoviesBusinessLogic(builder.Configuration);
builder.Services.AddMoviesDataAccess(builder.Configuration);

// Validate JWT configuration at startup so missing or weak keys fail fast.
builder.Services.AddOptions<JwtValidationOptions>()
    .Bind(builder.Configuration.GetSection(JwtValidationOptions.SectionName))
    .Validate(options =>
    {
        if (string.IsNullOrWhiteSpace(options.SecretKey) ||
            Encoding.UTF8.GetByteCount(options.SecretKey) < JwtValidationOptions.MinimumSecretKeyBytes ||
            string.IsNullOrWhiteSpace(options.Issuer) ||
            string.IsNullOrWhiteSpace(options.Audience))
        {
            return false;
        }

        return true;
    }, "JWT configuration is missing or invalid. Ensure Jwt:SecretKey (>= 32 bytes), Jwt:Issuer, and Jwt:Audience are configured.")
    .ValidateOnStart();

// Enable JWT Bearer validation for protected Watchlist and History controllers (MoviesController stays public).
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer();
builder.Services.ConfigureOptions<ConfigureJwtBearerOptions>();
builder.Services.AddAuthorization();

var app = builder.Build();

app.Services.GetRequiredService<IOptions<JwtValidationOptions>>().Value.Validate();

// Middleware order: handle exceptions globally first, apply CORS headers, authenticate JWT, authorize access, then route to controllers.
app.UseExceptionHandler();
app.UseCors(frontendCorsPolicyName);
app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
