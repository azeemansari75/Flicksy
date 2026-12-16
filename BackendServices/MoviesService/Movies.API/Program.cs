using Movies.DAL;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddMoviesDataAccess(builder.Configuration);

var app = builder.Build();

app.Run();
