using Microsoft.EntityFrameworkCore;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Interfaces;
using RoomBooking.Api.Domain.Enums;
using RoomBooking.Api.Infrastructure.Persistence;

namespace RoomBooking.Api.Application.Services;

public class DashboardService : IDashboardService
{
    private readonly RoomBookingDbContext _db;

    public DashboardService(RoomBookingDbContext db) => _db = db;

    public async Task<DashboardSummaryDto> GetSummaryAsync(int userId, bool isAdmin, CancellationToken ct = default)
    {
        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var monthEnd = monthStart.AddMonths(1);

        var query = _db.Bookings.AsNoTracking().AsQueryable();
        if (!isAdmin)
            query = query.Where(b => b.UserId == userId);

        var monthBookings = await query.Where(b => b.StartTime >= monthStart && b.StartTime < monthEnd).ToListAsync(ct);

        var total = monthBookings.Count;
        var approved = monthBookings.Count(b => b.Status == BookingStatus.Approved);
        var pending = monthBookings.Count(b => b.Status == BookingStatus.Pending);
        var rejected = monthBookings.Count(b => b.Status == BookingStatus.Rejected);
        var cancelled = monthBookings.Count(b => b.Status == BookingStatus.Cancelled);

        // Room occupancy: sum of booked minutes vs total available minutes in month
        var activeRooms = await _db.Rooms.AsNoTracking().Where(r => r.IsActive).CountAsync(ct);
        var totalMinutes = monthBookings
            .Where(b => b.Status == BookingStatus.Approved || b.Status == BookingStatus.Pending)
            .Sum(b => Math.Max(0, (b.EndTime - b.StartTime).TotalMinutes));
        var availableMinutes = activeRooms * (monthEnd - monthStart).TotalMinutes;
        var occupancyRate = availableMinutes > 0 ? Math.Round(totalMinutes / availableMinutes * 100, 1) : 0;

        // Chart: booking stats by status
        var bookingStats = new List<StatusCountDto>
        {
            new(nameof(BookingStatus.Approved), approved),
            new(nameof(BookingStatus.Pending), pending),
            new(nameof(BookingStatus.Rejected), rejected),
            new(nameof(BookingStatus.Cancelled), cancelled)
        };

        // Chart: room occupancy (computed in memory for Npgsql compatibility)
        var rooms = await _db.Rooms.AsNoTracking()
            .Where(r => r.IsActive)
            .Select(r => new { r.Id, r.Name })
            .ToListAsync(ct);

        var monthlyBookings = await _db.Bookings.AsNoTracking()
            .Where(b => b.StartTime >= monthStart && b.StartTime < monthEnd)
            .Select(b => new { b.RoomId, b.DepartmentId, b.StartTime, b.EndTime, b.Status })
            .ToListAsync(ct);

        var roomOccupancyDto = rooms
            .Select(r =>
            {
                var roomBookings = monthlyBookings.Where(b => b.RoomId == r.Id).ToList();
                var bookedMinutes = roomBookings
                    .Where(b => b.Status == BookingStatus.Approved || b.Status == BookingStatus.Pending)
                    .Sum(b => Math.Max(0, (b.EndTime - b.StartTime).TotalMinutes));
                return new RoomOccupancyDto(
                    r.Id,
                    r.Name,
                    roomBookings.Count,
                    availableMinutes > 0 ? Math.Round(bookedMinutes / availableMinutes * 100, 1) : 0);
            })
            .Where(x => x.TotalBookings > 0)
            .OrderByDescending(x => x.TotalBookings)
            .ToList();

// Chart: department usage (computed in memory for Npgsql compatibility)
        var departments = await _db.Departments.AsNoTracking()
            .Select(d => new { d.Id, d.Name })
            .ToListAsync(ct);

        var departmentUsage = departments
            .Select(d =>
            {
                var count = monthlyBookings.Count(b => b.DepartmentId == d.Id);
                return new DepartmentUsageDto(d.Id, d.Name, count);
            })
            .Where(x => x.TotalBookings > 0)
            .OrderByDescending(x => x.TotalBookings)
            .ToList();

        return new DashboardSummaryDto(
            total, approved, pending, rejected, cancelled,
            occupancyRate, bookingStats, roomOccupancyDto, departmentUsage);
    }
}
