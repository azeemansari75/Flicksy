using Auth.Core.DTOs.Responses;
using Auth.Core.Entities;
using AutoMapper;

namespace Auth.Core.Mapping;

// Maps database entities into safe API response DTOs using AutoMapper.
public class AuthMappingProfile : Profile
{
    public AuthMappingProfile()
    {
        // Maps ApplicationUser to UserResponseDto (PasswordHash is excluded from the DTO).
        CreateMap<ApplicationUser, UserResponseDto>();
    }
}
