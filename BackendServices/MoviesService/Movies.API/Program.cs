using Movies.BLL;
using Movies.BLL.Mapping;
using Movies.DAL;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddMoviesDataAccess(builder.Configuration);
builder.Services.AddMoviesBusinessLogic(builder.Configuration);
builder.Services.AddAutoMapper(typeof(MoviesMappingProfile).Assembly);

var app = builder.Build();

app.MapControllers();

app.Run();
