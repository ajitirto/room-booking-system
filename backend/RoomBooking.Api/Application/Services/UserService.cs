using Microsoft.EntityFrameworkCore;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Interfaces;
using RoomBooking.Api.Domain.Entities;
using RoomBooking.Api.Domain.Enums;
using RoomBooking.Api.Domain.Exceptions;
using RoomBooking.Api.Infrastructure.Persistence;

namespace RoomBooking.Api.Application.Services;

public class UserService : IUserService
{
    private readonly RoomBookingDbContext _db;
    private readonly IPasswordHasher _passwordHasher;

    public UserService(RoomBookingDbContext db, IPasswordHasher passwordHasher)
    {
        _db = db;
        _passwordHasher = passwordHasher;
    }

    public async Task<List<UserDto>> GetAllAsync(CancellationToken ct = default)
    {
        var users = await _db.Users.AsNoTracking()
            .Include(u => u.Department)
            .OrderBy(u => u.Name)
            .ToListAsync(ct);
        return users.Select(MapToDto).ToList();
    }

    public async Task<UserDto> GetByIdAsync(int id, CancellationToken ct = default)
    {
        var user = await _db.Users.AsNoTracking()
            .Include(u => u.Department)
            .FirstOrDefaultAsync(u => u.Id == id, ct)
            ?? throw new EntityNotFoundException("User tidak ditemukan.");
        return MapToDto(user);
    }

    public async Task<UserDto> CreateAsync(CreateUserRequest request, CancellationToken ct = default)
    {
        var email = request.Email.Trim().ToLower();
        if (await _db.Users.AnyAsync(u => u.Email == email, ct))
            throw new BusinessRuleViolationException("Email sudah digunakan.");

        if (!await _db.Departments.AnyAsync(d => d.Id == request.DepartmentId, ct))
            throw new EntityNotFoundException("Departemen tidak ditemukan.");

        var user = new User
        {
            Name = request.Name.Trim(),
            Email = email,
            PasswordHash = _passwordHasher.HashPassword(request.Password),
            Role = Enum.Parse<UserRole>(request.Role),
            DepartmentId = request.DepartmentId,
            IsActive = true
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync(ct);
        return MapToDto(user);
    }

    public async Task<UserDto> UpdateAsync(int id, UpdateUserRequest request, CancellationToken ct = default)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id, ct)
            ?? throw new EntityNotFoundException("User tidak ditemukan.");

        var email = request.Email.Trim().ToLower();
        if (await _db.Users.AnyAsync(u => u.Id != id && u.Email == email, ct))
            throw new BusinessRuleViolationException("Email sudah digunakan.");

        if (!await _db.Departments.AnyAsync(d => d.Id == request.DepartmentId, ct))
            throw new EntityNotFoundException("Departemen tidak ditemukan.");

        user.Name = request.Name.Trim();
        user.Email = email;
        user.Role = Enum.Parse<UserRole>(request.Role);
        user.DepartmentId = request.DepartmentId;
        user.IsActive = request.IsActive;
        user.UpdatedAt = DateTime.UtcNow;

        if (!string.IsNullOrEmpty(request.Password))
            user.PasswordHash = _passwordHasher.HashPassword(request.Password);

        await _db.SaveChangesAsync(ct);
        return MapToDto(user);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var user = await _db.Users.FirstOrDefaultAsync(u => u.Id == id, ct)
            ?? throw new EntityNotFoundException("User tidak ditemukan.");

        user.DeletedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
    }

    private static UserDto MapToDto(User u) => new(
        u.Id, u.Name, u.Email, u.Role.ToString(), u.DepartmentId,
        u.Department?.Name ?? string.Empty, u.IsActive);
}
