using Microsoft.AspNetCore.Mvc.ModelBinding;
using Movies.BLL.DTOs.Requests;

namespace Movies.API.ModelBinding;

public sealed class MovieRequestModelBinder : IModelBinder
{
    public Task BindModelAsync(ModelBindingContext bindingContext)
    {
        ArgumentNullException.ThrowIfNull(bindingContext);

        ValueProviderResult idResult = bindingContext.ValueProvider.GetValue("tmdbMovieId");
        int tmdbMovieId = 0;

        if (idResult != ValueProviderResult.None && !string.IsNullOrWhiteSpace(idResult.FirstValue))
        {
            if (!int.TryParse(idResult.FirstValue, out tmdbMovieId))
            {
                bindingContext.ModelState.TryAddModelError(
                    nameof(MovieRequestDto.TmdbMovieId),
                    "TMDB movie ID must be a valid integer.");
            }
        }

        ValueProviderResult languageResult = bindingContext.ValueProvider.GetValue("language");
        string? language = languageResult != ValueProviderResult.None ? languageResult.FirstValue : null;

        MovieRequestDto model = new()
        {
            TmdbMovieId = tmdbMovieId,
            Language = language
        };

        bindingContext.Result = ModelBindingResult.Success(model);
        return Task.CompletedTask;
    }
}
