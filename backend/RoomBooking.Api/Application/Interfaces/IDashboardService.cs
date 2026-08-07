using RoomBooking.Api.Application.DTOs;

namespace RoomBooking.Api.Application.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync(int userId, bool isAdmin, CancellationToken ct = default);
}
