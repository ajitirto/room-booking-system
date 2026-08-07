namespace RoomBooking.Api.Application.Interfaces;

public interface IReportService
{
    Task<byte[]> ExportExcelAsync(DateTime? startDate, DateTime? endDate, int? roomId, CancellationToken ct = default);
    Task<byte[]> ExportPdfAsync(DateTime? startDate, DateTime? endDate, int? roomId, CancellationToken ct = default);
}
