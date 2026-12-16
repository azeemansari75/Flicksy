namespace Auth.Core.DTOs.Responses;

public sealed record JwtTokenResult(string AccessToken, DateTime ExpiresAt);
