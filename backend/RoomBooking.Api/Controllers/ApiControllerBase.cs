using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using RoomBooking.Api.Application.DTOs;

namespace RoomBooking.Api.Controllers;

[ApiController]
[Route("api/v1/[controller]")]
public abstract class ApiControllerBase : ControllerBase
{
    protected int CurrentUserId =>
        int.TryParse(User.FindFirstValue(ClaimTypes.NameIdentifier), out var id) ? id : 0;

    protected string CurrentUserRole =>
        User.FindFirstValue(System.Security.Claims.ClaimTypes.Role) ?? string.Empty;

    protected bool IsAdmin => CurrentUserRole == "Admin";

    protected IActionResult OkResponse<T>(T data, string message = "Success")
        => Ok(ApiResponse<T>.Ok(data, message));

    protected IActionResult CreatedResponse<T>(T data, string message = "Berhasil dibuat.")
        => StatusCode(StatusCodes.Status201Created, ApiResponse<T>.Ok(data, message));
}
