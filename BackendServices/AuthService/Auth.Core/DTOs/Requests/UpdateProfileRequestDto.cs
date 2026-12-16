using System.ComponentModel.DataAnnotations;

namespace Auth.Core.DTOs.Requests;

public class UpdateProfileRequestDto
{
    [MaxLength(100, ErrorMessage = "Person name cannot exceed 100 characters.")]
    public string? PersonName { get; set; }
}
