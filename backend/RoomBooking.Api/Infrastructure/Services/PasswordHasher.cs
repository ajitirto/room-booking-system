using Microsoft.AspNetCore.Identity;
using RoomBooking.Api.Application.Interfaces;

namespace RoomBooking.Api.Infrastructure.Services;

/// <summary>
/// Password hashing wrapper using ASP.NET Core Identity's PBKDF2 hasher.
/// </summary>
public class PasswordHasher : IPasswordHasher
{
    private readonly PasswordHasher<object> _hasher = new();

    public string HashPassword(string password)
        => _hasher.HashPassword(new object(), password);

    public bool VerifyPassword(string password, string passwordHash)
        => _hasher.VerifyHashedPassword(new object(), passwordHash, password) != PasswordVerificationResult.Failed;
}
