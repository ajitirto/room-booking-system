using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RoomBooking.Api.Application.Interfaces;

namespace RoomBooking.Api.Controllers;

[Authorize(Roles = "Admin")]
public class ReportsController : ApiControllerBase
{
    private readonly IReportService _reportService;

    public ReportsController(IReportService reportService) => _reportService = reportService;

    [HttpGet("export/excel")]
    public async Task<IActionResult> ExportExcel(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] int? roomId,
        CancellationToken ct)
    {
        var bytes = await _reportService.ExportExcelAsync(startDate, endDate, roomId, ct);
        return File(bytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            $"laporan-ruangan-{DateTime.UtcNow:yyyyMMdd}.xlsx");
    }

    [HttpGet("export/pdf")]
    public async Task<IActionResult> ExportPdf(
        [FromQuery] DateTime? startDate,
        [FromQuery] DateTime? endDate,
        [FromQuery] int? roomId,
        CancellationToken ct)
    {
        var bytes = await _reportService.ExportPdfAsync(startDate, endDate, roomId, ct);
        return File(bytes, "application/pdf",
            $"laporan-ruangan-{DateTime.UtcNow:yyyyMMdd}.pdf");
    }
}
