using Movies.BLL;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddMoviesBusinessLogic(builder.Configuration);

var app = builder.Build();

app.MapControllers();

app.Run();
