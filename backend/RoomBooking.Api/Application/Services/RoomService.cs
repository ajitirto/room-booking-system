using Microsoft.EntityFrameworkCore;
using System.Linq;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Interfaces;
using RoomBooking.Api.Domain.Entities;
using RoomBooking.Api.Domain.Exceptions;
using RoomBooking.Api.Infrastructure.Persistence;

namespace RoomBooking.Api.Application.Services;

public class RoomService : IRoomService
{
    private readonly RoomBookingDbContext _db;

    public RoomService(RoomBookingDbContext db) => _db = db;

    public async Task<List<RoomDto>> GetAllAsync(bool includeInactive = false, CancellationToken ct = default)
    {
        IQueryable<Room> query = _db.Rooms.AsNoTracking().OrderBy(r => r.Name);
        if (!includeInactive)
            query = query.Where(r => r.IsActive);

        var rooms = await query.ToListAsync(ct);
        return rooms.Select(MapToDto).ToList();
    }

    public async Task<RoomDto> GetByIdAsync(int id, CancellationToken ct = default)
    {
        var room = await _db.Rooms.AsNoTracking().FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new EntityNotFoundException("Ruangan tidak ditemukan.");
        return MapToDto(room);
    }

    public async Task<RoomDto> CreateAsync(CreateRoomRequest request, CancellationToken ct = default)
    {
        if (await _db.Rooms.AnyAsync(r => r.Name.ToLower() == request.Name.Trim().ToLower(), ct))
            throw new BusinessRuleViolationException("Nama ruangan sudah digunakan.");

        var room = new Room
        {
            Name = request.Name.Trim(),
            Capacity = request.Capacity,
            Facilities = request.Facilities ?? Array.Empty<string>(),
            IsActive = request.IsActive
        };

        _db.Rooms.Add(room);
        await _db.SaveChangesAsync(ct);
        return MapToDto(room);
    }

    public async Task<RoomDto> UpdateAsync(int id, UpdateRoomRequest request, CancellationToken ct = default)
    {
        var room = await _db.Rooms.FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new EntityNotFoundException("Ruangan tidak ditemukan.");

        if (await _db.Rooms.AnyAsync(r => r.Id != id && r.Name.ToLower() == request.Name.Trim().ToLower(), ct))
            throw new BusinessRuleViolationException("Nama ruangan sudah digunakan.");

        room.Name = request.Name.Trim();
        room.Capacity = request.Capacity;
        room.Facilities = request.Facilities ?? Array.Empty<string>();
        room.IsActive = request.IsActive;
        room.UpdatedAt = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return MapToDto(room);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var room = await _db.Rooms.FirstOrDefaultAsync(r => r.Id == id, ct)
            ?? throw new EntityNotFoundException("Ruangan tidak ditemukan.");

        room.DeletedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
    }

    private static RoomDto MapToDto(Room r) => new(r.Id, r.Name, r.Capacity, r.Facilities, r.IsActive);
}
