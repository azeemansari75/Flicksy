using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;
using AutoMapper;

namespace Auth.Core.Mapping;

public class AuthMappingProfile : Profile
{
    public AuthMappingProfile()
    {
        CreateMap<ApplicationUser, UserResponseDto>();

        CreateMap<UserMovie, WatchlistItemResponseDto>()
            .ForMember(dest => dest.TmdbMovieId, opt => opt.MapFrom(src => src.TMDBMovieId))
            .ForMember(dest => dest.AddedAt, opt => opt.MapFrom(src => GetRequiredAddedAt(src)));

        CreateMap<UserMovie, WatchHistoryItemResponseDto>()
            .ForMember(dest => dest.TmdbMovieId, opt => opt.MapFrom(src => src.TMDBMovieId))
            .ForMember(dest => dest.WatchedAt, opt => opt.MapFrom(src => GetRequiredWatchedAt(src)));
    }

    private static DateTime GetRequiredAddedAt(UserMovie source)
    {
        return source.AddedAt ?? throw new InvalidOperationException(
            $"Watchlist item '{source.Id}' has an unexpected null AddedAt value.");
    }

    private static DateTime GetRequiredWatchedAt(UserMovie source)
    {
        return source.WatchedAt ?? throw new InvalidOperationException(
            $"Watch history item '{source.Id}' has an unexpected null WatchedAt value.");
    }
}
