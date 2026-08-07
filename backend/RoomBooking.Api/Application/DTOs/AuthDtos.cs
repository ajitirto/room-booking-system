namespace RoomBooking.Api.Application.DTOs;

public record LoginRequest(string Email, string Password);

public record UserDto(
    int Id,
    string Name,
    string Email,
    string Role,
    int DepartmentId,
    string DepartmentName,
    bool IsActive);

public record LoginResponse(string AccessToken, UserDto User);
