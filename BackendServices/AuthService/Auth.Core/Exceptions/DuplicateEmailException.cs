namespace Auth.Core.Exceptions;

public sealed class DuplicateEmailException : Exception
{
    public DuplicateEmailException(string email, Exception? innerException = null)
        : base($"A user with email '{email}' already exists.", innerException)
    {
    }
}
