using Microsoft.EntityFrameworkCore;
using OfficeOpenXml;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using RoomBooking.Api.Application.Interfaces;
using RoomBooking.Api.Infrastructure.Persistence;

namespace RoomBooking.Api.Application.Services;

public record ReportRowDto(
    string Room,
    string Department,
    string User,
    string Date,
    string StartTime,
    string EndTime,
    string Status,
    string Purpose);

public class ReportService : IReportService
{
    private readonly RoomBookingDbContext _db;

    public ReportService(RoomBookingDbContext db) => _db = db;

    private async Task<List<ReportRowDto>> GetReportRowsAsync(
        DateTime? startDate, DateTime? endDate, int? roomId, CancellationToken ct)
    {
        var start = startDate ?? DateTime.UtcNow.AddMonths(-1);
        var end = endDate ?? DateTime.UtcNow;

        var query = _db.Bookings.AsNoTracking()
            .Include(b => b.Room)
            .Include(b => b.Department)
            .Include(b => b.User)
            .Where(b => b.StartTime.Date >= start.Date && b.StartTime.Date <= end.Date);

        if (roomId.HasValue)
            query = query.Where(b => b.RoomId == roomId.Value);

        var rows = await query.OrderBy(b => b.StartTime).ToListAsync(ct);

        return rows.Select(b => new ReportRowDto(
            b.Room?.Name ?? "-",
            b.Department?.Name ?? "-",
            b.User?.Name ?? "-",
            b.StartTime.ToString("yyyy-MM-dd"),
            b.StartTime.ToString("HH:mm"),
            b.EndTime.ToString("HH:mm"),
            b.Status.ToString(),
            b.Purpose)).ToList();
    }

    public async Task<byte[]> ExportExcelAsync(DateTime? startDate, DateTime? endDate, int? roomId, CancellationToken ct = default)
    {
        ExcelPackage.License.SetNonCommercialPersonal("Room Booking System");
        var rows = await GetReportRowsAsync(startDate, endDate, roomId, ct);

        using var package = new ExcelPackage();
        var sheet = package.Workbook.Worksheets.Add("Laporan Penggunaan Ruangan");
        sheet.Cells[1, 1].Value = "Laporan Penggunaan Ruangan";
        sheet.Cells[1, 1].Style.Font.Bold = true;
        sheet.Cells[1, 1].Style.Font.Size = 14;

        var headers = new[] { "Room", "Department", "User", "Date", "Start Time", "End Time", "Status", "Purpose" };
        for (var i = 0; i < headers.Length; i++)
        {
            sheet.Cells[3, i + 1].Value = headers[i];
            sheet.Cells[3, i + 1].Style.Font.Bold = true;
            sheet.Cells[3, i + 1].Style.Fill.PatternType = OfficeOpenXml.Style.ExcelFillStyle.Solid;
            sheet.Cells[3, i + 1].Style.Fill.BackgroundColor.SetColor(System.Drawing.Color.LightGray);
        }

        var row = 4;
        foreach (var r in rows)
        {
            sheet.Cells[row, 1].Value = r.Room;
            sheet.Cells[row, 2].Value = r.Department;
            sheet.Cells[row, 3].Value = r.User;
            sheet.Cells[row, 4].Value = r.Date;
            sheet.Cells[row, 5].Value = r.StartTime;
            sheet.Cells[row, 6].Value = r.EndTime;
            sheet.Cells[row, 7].Value = r.Status;
            sheet.Cells[row, 8].Value = r.Purpose;
            row++;
        }

        sheet.Cells[sheet.Dimension.Address].AutoFitColumns();
        return package.GetAsByteArray();
    }

    public async Task<byte[]> ExportPdfAsync(DateTime? startDate, DateTime? endDate, int? roomId, CancellationToken ct = default)
    {
        QuestPDF.Settings.License = LicenseType.Community;
        var rows = await GetReportRowsAsync(startDate, endDate, roomId, ct);
        var start = (startDate ?? DateTime.UtcNow.AddMonths(-1)).ToString("yyyy-MM-dd");
        var end = (endDate ?? DateTime.UtcNow).ToString("yyyy-MM-dd");

        var document = Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Margin(30);
                page.Size(PageSizes.A4.Landscape());

                page.Header().Column(col =>
                {
                    col.Item().Text("Laporan Penggunaan Ruangan").FontSize(16).Bold();
                    col.Item().Text($"Periode: {start} s/d {end}").FontSize(10).FontColor(Colors.Grey.Darken1);
                    col.Item().Text($"Tanggal Generate: {DateTime.UtcNow:yyyy-MM-dd HH:mm}").FontSize(10).FontColor(Colors.Grey.Darken1);
                });

                page.Content().PaddingVertical(10).Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.RelativeColumn(2);
                        columns.RelativeColumn(2);
                        columns.RelativeColumn(2);
                        columns.RelativeColumn(2);
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn();
                        columns.RelativeColumn(3);
                    });

                    table.Header(header =>
                    {
                        header.Cell().Background(Colors.Grey.Lighten2).Text("Room").Bold();
                        header.Cell().Background(Colors.Grey.Lighten2).Text("Department").Bold();
                        header.Cell().Background(Colors.Grey.Lighten2).Text("User").Bold();
                        header.Cell().Background(Colors.Grey.Lighten2).Text("Date").Bold();
                        header.Cell().Background(Colors.Grey.Lighten2).Text("Start").Bold();
                        header.Cell().Background(Colors.Grey.Lighten2).Text("End").Bold();
                        header.Cell().Background(Colors.Grey.Lighten2).Text("Status").Bold();
                        header.Cell().Background(Colors.Grey.Lighten2).Text("Purpose").Bold();
                    });

                    foreach (var r in rows)
                    {
                        table.Cell().Text(r.Room);
                        table.Cell().Text(r.Department);
                        table.Cell().Text(r.User);
                        table.Cell().Text(r.Date);
                        table.Cell().Text(r.StartTime);
                        table.Cell().Text(r.EndTime);
                        table.Cell().Text(r.Status);
                        table.Cell().Text(r.Purpose);
                    }
                });

                page.Footer().AlignCenter().Text(x =>
                {
                    x.Span("Halaman ").FontSize(9).FontColor(Colors.Grey.Darken1);
                    x.CurrentPageNumber().FontSize(9).FontColor(Colors.Grey.Darken1);
                });
            });
        });

        return document.GeneratePdf();
    }
}
