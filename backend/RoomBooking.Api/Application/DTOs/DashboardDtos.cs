namespace RoomBooking.Api.Application.DTOs;

public record StatusCountDto(string Status, int Count);
public record RoomOccupancyDto(int RoomId, string RoomName, int TotalBookings, double OccupancyRate);
public record DepartmentUsageDto(int DepartmentId, string DepartmentName, int TotalBookings);

public record DashboardSummaryDto(
    int TotalBookings,
    int ApprovedBookings,
    int PendingBookings,
    int RejectedBookings,
    int CancelledBookings,
    double OccupancyRate,
    List<StatusCountDto> BookingStatsByStatus,
    List<RoomOccupancyDto> RoomOccupancy,
    List<DepartmentUsageDto> DepartmentUsage);
