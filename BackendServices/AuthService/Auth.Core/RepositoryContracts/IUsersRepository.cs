using Auth.Core.Entities;

namespace Auth.Core.RepositoryContracts;

// Abstracts database queries and persistence for ApplicationUser records.
public interface IUsersRepository
{
    Task<ApplicationUser?> GetUserByIdAsync(Guid userId, CancellationToken cancellationToken = default);

    Task<ApplicationUser?> GetUserByEmailAsync(string email, CancellationToken cancellationToken = default);

    Task<ApplicationUser> AddUserAsync(ApplicationUser user, CancellationToken cancellationToken = default);

    Task<ApplicationUser?> UpdatePersonNameAsync(Guid userId, string? personName, CancellationToken cancellationToken = default);

    Task<bool> DeleteUserAsync(Guid userId, CancellationToken cancellationToken = default);
}
