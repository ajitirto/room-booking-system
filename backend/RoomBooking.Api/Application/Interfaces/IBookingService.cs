using RoomBooking.Api.Application.DTOs;

namespace RoomBooking.Api.Application.Interfaces;

public interface IBookingService
{
    Task<List<BookingDto>> GetCalendarAsync(BookingCalendarParams parameters, CancellationToken ct = default);
    Task<List<BookingDto>> GetBookingsAsync(int userId, bool isAdmin, string? status = null, int? roomId = null, CancellationToken ct = default);
    Task<BookingDto> GetByIdAsync(int id, int userId, bool isAdmin, CancellationToken ct = default);
    Task<BookingDto> CreateAsync(CreateBookingRequest request, int userId, int departmentId, CancellationToken ct = default);
    Task<BookingDto> UpdateStatusAsync(int id, UpdateBookingStatusRequest request, CancellationToken ct = default);
    Task<BookingDto> CancelAsync(int id, int userId, bool isAdmin, CancellationToken ct = default);
}
