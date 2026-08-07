namespace RoomBooking.Api.Application.DTOs;

public record CreateUserRequest(
    string Name,
    string Email,
    string Password,
    string Role,
    int DepartmentId);

public record UpdateUserRequest(
    string Name,
    string Email,
    string Role,
    int DepartmentId,
    bool IsActive,
    string? Password = null);
