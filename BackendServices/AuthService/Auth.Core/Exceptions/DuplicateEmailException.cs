namespace Auth.Core.Exceptions;

// Domain exception thrown when SQL Server rejects a duplicate email address.
public sealed class DuplicateEmailException : Exception
{
    public DuplicateEmailException(string email, Exception? innerException = null)
        : base($"A user with email '{email}' already exists.", innerException)
    {
    }
}
