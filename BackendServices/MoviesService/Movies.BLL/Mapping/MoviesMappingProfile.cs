using AutoMapper;
using Movies.BLL.DTOs;
using Movies.DAL.Entities;

namespace Movies.BLL.Mapping;

public class MoviesMappingProfile : Profile
{
    public MoviesMappingProfile()
    {
        CreateMap<MovieDetailsDto, Movie>()
            .ForMember(dest => dest.TMDBMovieId, opt => opt.MapFrom(src => src.Id))
            .ForMember(dest => dest.MovieRecordId, opt => opt.Ignore());
    }
}
