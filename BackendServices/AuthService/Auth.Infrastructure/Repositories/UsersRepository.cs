using Auth.Core.Entities;
using Auth.Core.Exceptions;
using Auth.Core.RepositoryContracts;
using Auth.Infrastructure.Context;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace Auth.Infrastructure.Repositories;

// Handles all SQL Server queries and updates for ApplicationUser records via EF Core.
public class UsersRepository : IUsersRepository
{
    private readonly ApplicationDbContext _dbContext;

    public UsersRepository(ApplicationDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    // Read-only query uses AsNoTracking() to skip change-tracking overhead since we do not modify the entity here.
    public async Task<ApplicationUser?> GetUserByIdAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        return await _dbContext.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.UserId == userId, cancellationToken);
    }

    // Normalizes the lookup email so "Test@Site.com" matches "test@site.com".
    public async Task<ApplicationUser?> GetUserByEmailAsync(string email, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(email))
        {
            return null;
        }

        string normalizedEmail = NormalizeEmail(email);

        return await _dbContext.Users
            .AsNoTracking()
            .FirstOrDefaultAsync(u => u.Email == normalizedEmail, cancellationToken);
    }

    // Saves a new user and translates SQL unique index violations into DuplicateEmailException.
    public async Task<ApplicationUser> AddUserAsync(ApplicationUser user, CancellationToken cancellationToken = default)
    {
        ArgumentNullException.ThrowIfNull(user);

        if (user.UserId == Guid.Empty)
        {
            user.UserId = Guid.NewGuid();
        }

        user.Email = NormalizeEmail(user.Email);

        await _dbContext.Users.AddAsync(user, cancellationToken);

        try
        {
            await _dbContext.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException ex) when (IsUniqueEmailViolation(ex))
        {
            // Detach the rejected entity so EF Core's DbContext stays clean, then raise a clear domain error.
            _dbContext.Entry(user).State = EntityState.Detached;
            throw new DuplicateEmailException(user.Email, ex);
        }

        return user;
    }

    // Checks SQL Server error codes 2601 and 2627 for a duplicate email on IX_FlicksyUsers_Email.
    private static bool IsUniqueEmailViolation(DbUpdateException exception)
    {
        return exception.InnerException is SqlException sqlException
            && (sqlException.Number == 2601 || sqlException.Number == 2627)
            && sqlException.Message.Contains("IX_FlicksyUsers_Email", StringComparison.OrdinalIgnoreCase);
    }

    private static string NormalizeEmail(string email)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(email);
        return email.Trim().ToLowerInvariant();
    }

    // Queries with EF tracking enabled so modifying PersonName persists on SaveChangesAsync.
    public async Task<ApplicationUser?> UpdatePersonNameAsync(
        Guid userId,
        string? personName,
        CancellationToken cancellationToken = default)
    {
        ApplicationUser? user = await _dbContext.Users
            .FirstOrDefaultAsync(u => u.UserId == userId, cancellationToken);

        if (user is null)
        {
            return null;
        }

        user.PersonName = personName;
        await _dbContext.SaveChangesAsync(cancellationToken);
        return user;
    }

    // Removes the user row; FlicksyMovies entries are deleted automatically via cascade delete.
    public async Task<bool> DeleteUserAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        ApplicationUser? user = await _dbContext.Users
            .FirstOrDefaultAsync(u => u.UserId == userId, cancellationToken);

        if (user is null)
        {
            return false;
        }

        _dbContext.Users.Remove(user);
        await _dbContext.SaveChangesAsync(cancellationToken);
        return true;
    }
}
