using Microsoft.EntityFrameworkCore;
using RoomBooking.Api.Domain.Entities;
using RoomBooking.Api.Domain.Enums;
using RoomBooking.Api.Infrastructure.Persistence;

namespace RoomBooking.Tests;

/// <summary>
/// Test fixture backed by the real PostgreSQL provider (Npgsql) against a dedicated
/// test database. Schema is recreated per test for full isolation.
/// </summary>
public class TestDb
{
    private const string ConnectionString =
        "Host=localhost;Port=5432;Database=roombooking_test;Username=roombooking;Password=roombooking_dev_password";

    public RoomBookingDbContext Context { get; }
    public Department ItDept { get; }
    public Department HrDept { get; }
    public User Admin { get; }
    public User User1 { get; }
    public User User2 { get; }
    public Room ActiveRoom { get; }
    public Room InactiveRoom { get; }

    public TestDb()
    {
        var options = new DbContextOptionsBuilder<RoomBookingDbContext>()
            .UseNpgsql(ConnectionString)
            .Options;
        Context = new RoomBookingDbContext(options);

        Context.Database.EnsureDeleted();
        Context.Database.EnsureCreated();

        ItDept = new Department { Name = "IT" };
        HrDept = new Department { Name = "HR" };
        Context.Departments.AddRange(ItDept, HrDept);
        Context.SaveChanges();

        Admin = new User { Name = "Admin", Email = "admin@test.com", PasswordHash = "x", Role = UserRole.Admin, DepartmentId = ItDept.Id, IsActive = true };
        User1 = new User { Name = "User Satu", Email = "user1@test.com", PasswordHash = "x", Role = UserRole.User, DepartmentId = HrDept.Id, IsActive = true };
        User2 = new User { Name = "User Dua", Email = "user2@test.com", PasswordHash = "x", Role = UserRole.User, DepartmentId = ItDept.Id, IsActive = true };
        Context.Users.AddRange(Admin, User1, User2);
        Context.SaveChanges();

        ActiveRoom = new Room { Name = "Meeting Room A", Capacity = 10, Facilities = new[] { "Projector" }, IsActive = true };
        InactiveRoom = new Room { Name = "Archived Room", Capacity = 4, Facilities = Array.Empty<string>(), IsActive = false };
        Context.Rooms.AddRange(ActiveRoom, InactiveRoom);
        Context.SaveChanges();
    }

    public static DateTime Utc(int year, int month, int day, int hour, int minute = 0)
        => new(year, month, day, hour, minute, 0, DateTimeKind.Utc);

    public void Dispose() => Context.Dispose();
}
