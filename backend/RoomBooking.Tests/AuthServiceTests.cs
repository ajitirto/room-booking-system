using FluentAssertions;
using Microsoft.Extensions.Options;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Services;
using RoomBooking.Api.Infrastructure.Services;

namespace RoomBooking.Tests;

public class AuthServiceTests
{
    private readonly TestDb _db;
    private readonly AuthService _service;
    private readonly PasswordHasher _hasher = new();

    public AuthServiceTests()
    {
        _db = new TestDb();

        // Hash real passwords for seeded users
        _db.Admin.PasswordHash = _hasher.HashPassword("Admin123!");
        _db.User1.PasswordHash = _hasher.HashPassword("User123!");
        _db.Context.SaveChanges();

        var jwt = Options.Create(new JwtOptions
        {
            Secret = "TestSecretKey_AtLeast_32_Characters_Long_0001",
            Issuer = "TestIssuer",
            Audience = "TestAudience",
            ExpirationMinutes = 60
        });
        _service = new AuthService(_db.Context, _hasher, jwt);
    }

    [Fact]
    public async Task Login_WithValidCredentials_ReturnsToken()
    {
        var result = await _service.LoginAsync(new LoginRequest("user1@test.com", "User123!"));

        result.AccessToken.Should().NotBeNullOrWhiteSpace();
        result.User.Email.Should().Be("user1@test.com");
        result.User.Role.Should().Be("User");
    }

    [Fact]
    public async Task Login_WithWrongPassword_ThrowsUnauthorized()
    {
        var act = async () => await _service.LoginAsync(new LoginRequest("user1@test.com", "wrong"));

        await act.Should().ThrowAsync<UnauthorizedAccessException>();
    }

    [Fact]
    public async Task Login_WithUnknownEmail_ThrowsUnauthorized()
    {
        var act = async () => await _service.LoginAsync(new LoginRequest("ghost@test.com", "User123!"));

        await act.Should().ThrowAsync<UnauthorizedAccessException>();
    }

    [Fact]
    public async Task Login_WithInactiveUser_ThrowsUnauthorized()
    {
        _db.User2.IsActive = false;
        _db.User2.PasswordHash = _hasher.HashPassword("User123!");
        await _db.Context.SaveChangesAsync();

        var act = async () => await _service.LoginAsync(new LoginRequest("user2@test.com", "User123!"));

        await act.Should().ThrowAsync<UnauthorizedAccessException>()
            .WithMessage("*nonaktif*");
    }

    [Fact]
    public async Task GetCurrentUser_ReturnsProfile()
    {
        var user = await _service.GetCurrentUserAsync(_db.User1.Id);

        user.Name.Should().Be("User Satu");
        user.DepartmentName.Should().Be("HR");
    }
}
