using Movies.API.ExceptionHandling;
using Movies.API.Filters;
using Movies.BLL;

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
// Register ProblemDetails formatting, centralized exception handling, and TMDB business services.
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddMoviesBusinessLogic(builder.Configuration);

var app = builder.Build();

// Middleware order: handle exceptions globally first, apply CORS headers, then route to controllers.
app.UseExceptionHandler();
app.UseCors(frontendCorsPolicyName);

app.MapControllers();

app.Run();
