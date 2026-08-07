using Microsoft.AspNetCore.Mvc;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Interfaces;

namespace RoomBooking.Api.Controllers;

public class BookingsController : ApiControllerBase
{
    private readonly IBookingService _bookingService;

    public BookingsController(IBookingService bookingService) => _bookingService = bookingService;

    [HttpGet("calendar")]
    public async Task<IActionResult> Calendar(
        [FromQuery] DateTime? start,
        [FromQuery] DateTime? end,
        [FromQuery] int? roomId,
        [FromQuery] int? departmentId,
        [FromQuery] string? status,
        CancellationToken ct)
    {
        var result = await _bookingService.GetCalendarAsync(
            new BookingCalendarParams(start, end, roomId, departmentId, status), ct);
        return OkResponse(result);
    }

    [HttpGet]
    public async Task<IActionResult> GetAll(
        [FromQuery] string? status,
        [FromQuery] int? roomId,
        CancellationToken ct)
    {
        var bookings = await _bookingService.GetBookingsAsync(CurrentUserId, IsAdmin, status, roomId, ct);
        return OkResponse(bookings);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var booking = await _bookingService.GetByIdAsync(id, CurrentUserId, IsAdmin, ct);
        return OkResponse(booking);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateBookingRequest request, CancellationToken ct)
    {
        var booking = await _bookingService.CreateAsync(request, CurrentUserId, GetCurrentDepartmentId(), ct);
        return CreatedResponse(booking, "Booking berhasil diajukan. Menunggu persetujuan admin.");
    }

    [Microsoft.AspNetCore.Authorization.Authorize(Roles = "Admin")]
    [HttpPut("{id:int}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateBookingStatusRequest request, CancellationToken ct)
    {
        var booking = await _bookingService.UpdateStatusAsync(id, request, ct);
        return OkResponse(booking, "Status booking berhasil diperbarui.");
    }

    [HttpPut("{id:int}/cancel")]
    public async Task<IActionResult> Cancel(int id, CancellationToken ct)
    {
        var booking = await _bookingService.CancelAsync(id, CurrentUserId, IsAdmin, ct);
        return OkResponse(booking, "Booking berhasil dibatalkan.");
    }

    private int GetCurrentDepartmentId()
    {
        var claim = User.FindFirst("departmentId")?.Value;
        return int.TryParse(claim, out var id) ? id : 0;
    }
}
