using Microsoft.EntityFrameworkCore;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Interfaces;
using RoomBooking.Api.Domain.Entities;
using RoomBooking.Api.Domain.Enums;
using RoomBooking.Api.Domain.Exceptions;
using RoomBooking.Api.Infrastructure.Persistence;

namespace RoomBooking.Api.Application.Services;

public class BookingService : IBookingService
{
    private readonly RoomBookingDbContext _db;

    public BookingService(RoomBookingDbContext db) => _db = db;

    public async Task<List<BookingDto>> GetCalendarAsync(BookingCalendarParams p, CancellationToken ct = default)
    {
        var query = _db.Bookings.AsNoTracking()
            .Include(b => b.Room)
            .Include(b => b.User)
            .Include(b => b.Department)
            .AsQueryable();

        if (p.Start.HasValue)
            query = query.Where(b => b.EndTime >= p.Start.Value);
        if (p.End.HasValue)
            query = query.Where(b => b.StartTime <= p.End.Value);
        if (p.RoomId.HasValue)
            query = query.Where(b => b.RoomId == p.RoomId.Value);
        if (p.DepartmentId.HasValue)
            query = query.Where(b => b.DepartmentId == p.DepartmentId.Value);
        if (!string.IsNullOrEmpty(p.Status))
            query = query.Where(b => b.Status.ToString() == p.Status);

        var bookings = await query.OrderBy(b => b.StartTime).ToListAsync(ct);
        return bookings.Select(MapToDto).ToList();
    }

    public async Task<List<BookingDto>> GetBookingsAsync(
        int userId, bool isAdmin, string? status = null, int? roomId = null, CancellationToken ct = default)
    {
        var query = _db.Bookings.AsNoTracking()
            .Include(b => b.Room)
            .Include(b => b.User)
            .Include(b => b.Department)
            .AsQueryable();

        if (!isAdmin)
            query = query.Where(b => b.UserId == userId);
        if (!string.IsNullOrEmpty(status))
            query = query.Where(b => b.Status.ToString() == status);
        if (roomId.HasValue)
            query = query.Where(b => b.RoomId == roomId.Value);

        var bookings = await query.OrderByDescending(b => b.StartTime).ToListAsync(ct);
        return bookings.Select(MapToDto).ToList();
    }

    public async Task<BookingDto> GetByIdAsync(int id, int userId, bool isAdmin, CancellationToken ct = default)
    {
        var booking = await GetBookingWithIncludesAsync(id, ct)
            ?? throw new EntityNotFoundException("Booking tidak ditemukan.");

        if (!isAdmin && booking.UserId != userId)
            throw new ForbiddenException("Anda tidak memiliki akses ke booking ini.");

        return MapToDto(booking);
    }

    public async Task<BookingDto> CreateAsync(CreateBookingRequest request, int userId, int departmentId, CancellationToken ct = default)
    {
        var room = await _db.Rooms.AsNoTracking().FirstOrDefaultAsync(r => r.Id == request.RoomId, ct)
            ?? throw new EntityNotFoundException("Ruangan tidak ditemukan.");

        if (!room.IsActive)
            throw new BusinessRuleViolationException("Ruangan tidak aktif.");

        // Collision detection (PRD section 11):
        // NewStart < ExistingEnd AND NewEnd > ExistingStart
        // Only Pending & Approved bookings block the slot.
        var hasCollision = await _db.Bookings.AnyAsync(b =>
            b.RoomId == request.RoomId &&
            (b.Status == BookingStatus.Pending || b.Status == BookingStatus.Approved) &&
            request.StartTime < b.EndTime &&
            request.EndTime > b.StartTime, ct);

        if (hasCollision)
            throw new BookingConflictException(
                "Room sudah digunakan pada waktu tersebut. Silakan pilih waktu atau ruangan lain.");

        var booking = new Booking
        {
            RoomId = request.RoomId,
            UserId = userId,
            DepartmentId = departmentId,
            StartTime = request.StartTime,
            EndTime = request.EndTime,
            Purpose = request.Purpose.Trim(),
            Status = BookingStatus.Pending
        };

        _db.Bookings.Add(booking);
        await _db.SaveChangesAsync(ct);

        var created = await GetBookingWithIncludesAsync(booking.Id, ct)
            ?? throw new EntityNotFoundException("Booking tidak ditemukan.");
        return MapToDto(created);
    }

    public async Task<BookingDto> UpdateStatusAsync(int id, UpdateBookingStatusRequest request, CancellationToken ct = default)
    {
        var booking = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == id, ct)
            ?? throw new EntityNotFoundException("Booking tidak ditemukan.");

        var newStatus = Enum.Parse<BookingStatus>(request.Status);

        if (booking.Status == BookingStatus.Cancelled || booking.Status == BookingStatus.Rejected)
            throw new BusinessRuleViolationException(
                $"Booking berstatus {booking.Status} tidak dapat diubah.");

        if (newStatus == BookingStatus.Rejected && string.IsNullOrWhiteSpace(request.Reason))
            throw new BusinessRuleViolationException("Alasan penolakan wajib diisi.");

        // When approving, re-check collision against other active bookings
        // (slot may have been taken while this one was pending).
        if (newStatus == BookingStatus.Approved)
        {
            var hasCollision = await _db.Bookings.AnyAsync(b =>
                b.Id != id &&
                b.RoomId == booking.RoomId &&
                (b.Status == BookingStatus.Pending || b.Status == BookingStatus.Approved) &&
                booking.StartTime < b.EndTime &&
                booking.EndTime > b.StartTime, ct);

            if (hasCollision)
                throw new BookingConflictException(
                    "Room sudah digunakan pada waktu tersebut. Silakan pilih waktu atau ruangan lain.");
        }

        booking.Status = newStatus;
        booking.RejectionReason = newStatus == BookingStatus.Rejected ? request.Reason!.Trim() : null;
        booking.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        var updated = await GetBookingWithIncludesAsync(booking.Id, ct)
            ?? throw new EntityNotFoundException("Booking tidak ditemukan.");
        return MapToDto(updated);
    }

    public async Task<BookingDto> CancelAsync(int id, int userId, bool isAdmin, CancellationToken ct = default)
    {
        var booking = await _db.Bookings.FirstOrDefaultAsync(b => b.Id == id, ct)
            ?? throw new EntityNotFoundException("Booking tidak ditemukan.");

        if (!isAdmin && booking.UserId != userId)
            throw new ForbiddenException("Anda hanya dapat membatalkan booking milik sendiri.");

        if (booking.Status == BookingStatus.Rejected)
            throw new BusinessRuleViolationException("Booking yang sudah ditolak tidak dapat dibatalkan.");

        if (booking.Status == BookingStatus.Cancelled)
            throw new BusinessRuleViolationException("Booking sudah dibatalkan.");

        booking.Status = BookingStatus.Cancelled;
        booking.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);

        var updated = await GetBookingWithIncludesAsync(booking.Id, ct)
            ?? throw new EntityNotFoundException("Booking tidak ditemukan.");
        return MapToDto(updated);
    }

    private Task<Booking?> GetBookingWithIncludesAsync(int id, CancellationToken ct)
        => _db.Bookings.AsNoTracking()
            .Include(b => b.Room)
            .Include(b => b.User)
            .Include(b => b.Department)
            .FirstOrDefaultAsync(b => b.Id == id, ct);

    private static BookingDto MapToDto(Booking b) => new(
        b.Id, b.RoomId, b.Room?.Name ?? string.Empty,
        b.UserId, b.User?.Name ?? string.Empty,
        b.DepartmentId, b.Department?.Name ?? string.Empty,
        b.StartTime, b.EndTime, b.Status.ToString(), b.Purpose, b.RejectionReason);
}
