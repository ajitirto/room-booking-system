using RoomBooking.Api.Application.DTOs;

namespace RoomBooking.Api.Application.Interfaces;

public interface IRoomService
{
    Task<List<RoomDto>> GetAllAsync(bool includeInactive = false, CancellationToken ct = default);
    Task<RoomDto> GetByIdAsync(int id, CancellationToken ct = default);
    Task<RoomDto> CreateAsync(CreateRoomRequest request, CancellationToken ct = default);
    Task<RoomDto> UpdateAsync(int id, UpdateRoomRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
}
