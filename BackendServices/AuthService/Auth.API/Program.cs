using Auth.Core;
using Auth.Core.Mapping;
using Auth.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddCore();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddAutoMapper(typeof(AuthMappingProfile).Assembly);

var app = builder.Build();

app.MapControllers();

app.Run();
