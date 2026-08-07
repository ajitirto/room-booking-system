using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Interfaces;

namespace RoomBooking.Api.Controllers;

public class RoomsController : ApiControllerBase
{
    private readonly IRoomService _roomService;

    public RoomsController(IRoomService roomService) => _roomService = roomService;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] bool includeInactive = false, CancellationToken ct = default)
    {
        var rooms = await _roomService.GetAllAsync(includeInactive, ct);
        return OkResponse(rooms);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var room = await _roomService.GetByIdAsync(id, ct);
        return OkResponse(room);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateRoomRequest request, CancellationToken ct)
    {
        var room = await _roomService.CreateAsync(request, ct);
        return CreatedResponse(room);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateRoomRequest request, CancellationToken ct)
    {
        var room = await _roomService.UpdateAsync(id, request, ct);
        return OkResponse(room, "Ruangan berhasil diperbarui.");
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await _roomService.DeleteAsync(id, ct);
        return OkResponse(new { id }, "Ruangan berhasil dihapus.");
    }
}
