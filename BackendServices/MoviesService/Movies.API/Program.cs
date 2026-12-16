using Movies.BLL;
using Movies.DAL;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddMoviesDataAccess(builder.Configuration);
builder.Services.AddMoviesBusinessLogic(builder.Configuration);

var app = builder.Build();

app.MapControllers();

app.Run();
