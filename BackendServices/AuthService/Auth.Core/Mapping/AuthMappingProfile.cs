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
            .ForMember(dest => dest.AddedAt, opt => opt.MapFrom(src => src.AddedAt ?? DateTime.UtcNow));
    }
}
