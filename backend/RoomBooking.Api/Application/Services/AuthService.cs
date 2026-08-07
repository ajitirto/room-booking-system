using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Interfaces;
using RoomBooking.Api.Domain.Entities;
using RoomBooking.Api.Domain.Enums;
using RoomBooking.Api.Domain.Exceptions;
using RoomBooking.Api.Infrastructure.Persistence;

namespace RoomBooking.Api.Application.Services;

public class AuthService : IAuthService
{
    private readonly RoomBookingDbContext _db;
    private readonly IPasswordHasher _passwordHasher;
    private readonly JwtOptions _jwt;

    public AuthService(RoomBookingDbContext db, IPasswordHasher passwordHasher, IOptions<JwtOptions> jwt)
    {
        _db = db;
        _passwordHasher = passwordHasher;
        _jwt = jwt.Value;
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request, CancellationToken ct = default)
    {
        var user = await _db.Users
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Email == request.Email.Trim().ToLower(), ct)
            ?? throw new UnauthorizedAccessException("Email atau password salah.");

        if (!user.IsActive)
            throw new UnauthorizedAccessException("Akun Anda nonaktif. Hubungi administrator.");

        if (!_passwordHasher.VerifyPassword(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Email atau password salah.");

        var token = GenerateJwt(user);
        return new LoginResponse(token, MapToDto(user));
    }

    public async Task<UserDto> GetCurrentUserAsync(int userId, CancellationToken ct = default)
    {
        var user = await _db.Users
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Id == userId, ct)
            ?? throw new EntityNotFoundException("User tidak ditemukan.");

        return MapToDto(user);
    }

    private string GenerateJwt(User user)
    {
        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, user.Email),
            new Claim("name", user.Name),
            new Claim(ClaimTypes.Role, user.Role.ToString()),
            new Claim("departmentId", user.DepartmentId.ToString()),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Secret));
        var credentials = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _jwt.Issuer,
            audience: _jwt.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(_jwt.ExpirationMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static UserDto MapToDto(User u) => new(
        u.Id, u.Name, u.Email, u.Role.ToString(), u.DepartmentId,
        u.Department?.Name ?? string.Empty, u.IsActive);
}

public class JwtOptions
{
    public string Secret { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public int ExpirationMinutes { get; set; } = 480;
}
