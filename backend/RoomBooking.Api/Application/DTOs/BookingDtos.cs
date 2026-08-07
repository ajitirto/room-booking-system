using RoomBooking.Api.Domain.Enums;

namespace RoomBooking.Api.Application.DTOs;

public record CreateBookingRequest(int RoomId, DateTime StartTime, DateTime EndTime, string Purpose);

public record BookingDto(
    int Id,
    int RoomId,
    string RoomName,
    int UserId,
    string UserName,
    int DepartmentId,
    string DepartmentName,
    DateTime StartTime,
    DateTime EndTime,
    string Status,
    string Purpose,
    string? RejectionReason);

public record UpdateBookingStatusRequest(string Status, string? Reason = null);

public record BookingCalendarParams(DateTime? Start, DateTime? End, int? RoomId, int? DepartmentId, string? Status);
