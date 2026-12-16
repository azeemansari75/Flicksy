using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;
using AutoMapper;

namespace Auth.Core.Mapping;

public class AuthMappingProfile : Profile
{
    public AuthMappingProfile()
    {
        CreateMap<ApplicationUser, UserResponseDto>();
    }
}
