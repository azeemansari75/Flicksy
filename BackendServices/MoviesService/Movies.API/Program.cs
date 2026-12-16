using Movies.API.Filters;
using Movies.BLL;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers(options =>
{
    options.Filters.Add<FluentValidationActionFilter>();
});
builder.Services.AddMoviesBusinessLogic(builder.Configuration);

var app = builder.Build();

app.MapControllers();

app.Run();
