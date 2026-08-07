using Microsoft.AspNetCore.Mvc;
using RoomBooking.Api.Application.Interfaces;

namespace RoomBooking.Api.Controllers;

public class DashboardController : ApiControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService) => _dashboardService = dashboardService;

    [HttpGet("summary")]
    public async Task<IActionResult> Summary(CancellationToken ct)
    {
        var summary = await _dashboardService.GetSummaryAsync(CurrentUserId, IsAdmin, ct);
        return OkResponse(summary);
    }
}
