using Microsoft.EntityFrameworkCore;
using RoomBooking.Api.Domain.Entities;
using RoomBooking.Api.Domain.Enums;
using RoomBooking.Api.Application.Interfaces;

namespace RoomBooking.Api.Infrastructure.Persistence;

public static class DbInitializer
{
    public static async Task InitializeAsync(RoomBookingDbContext db, IPasswordHasher passwordHasher)
    {
        await db.Database.MigrateAsync();

        if (await db.Users.AnyAsync())
            return;

        // Departments (PRD section 40)
        var it = new Department { Name = "IT" };
        var hr = new Department { Name = "HR" };
        var finance = new Department { Name = "Finance" };
        var ga = new Department { Name = "GA" };
        db.Departments.AddRange(it, hr, finance, ga);
        await db.SaveChangesAsync();

        // Rooms (PRD section 40)
        db.Rooms.AddRange(
            new Room { Name = "Meeting Room A", Capacity = 12, Facilities = new[] { "Projector", "TV", "Whiteboard" } },
            new Room { Name = "Meeting Room B", Capacity = 8, Facilities = new[] { "TV", "Whiteboard" } },
            new Room { Name = "Training Room", Capacity = 20, Facilities = new[] { "Projector", "Whiteboard", "Sound System" } },
            new Room { Name = "Board Room", Capacity = 6, Facilities = new[] { "TV", "Conference Phone" } });
        await db.SaveChangesAsync();

        // Users (PRD section 40)
        db.Users.AddRange(
            new User
            {
                Name = "Admin Sistem",
                Email = "admin@example.com",
                PasswordHash = passwordHasher.HashPassword("Admin123!"),
                Role = UserRole.Admin,
                DepartmentId = it.Id,
                IsActive = true
            },
            new User
            {
                Name = "User Satu",
                Email = "user1@example.com",
                PasswordHash = passwordHasher.HashPassword("User123!"),
                Role = UserRole.User,
                DepartmentId = hr.Id,
                IsActive = true
            },
            new User
            {
                Name = "User Dua",
                Email = "user2@example.com",
                PasswordHash = passwordHasher.HashPassword("User123!"),
                Role = UserRole.User,
                DepartmentId = finance.Id,
                IsActive = true
            });

        await db.SaveChangesAsync();
    }
}
