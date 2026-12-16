using System.ComponentModel.DataAnnotations;

namespace Auth.Core.DTOs.Requests;

public class RegisterRequestDto
{
    [Required]
    [EmailAddress]
    [MaxLength(256)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(8, ErrorMessage = "Password must be at least 8 characters long.")]
    public string Password { get; set; } = string.Empty;

    [MaxLength(100)]
    public string? PersonName { get; set; }
}
