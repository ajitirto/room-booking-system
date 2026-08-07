namespace RoomBooking.Api.Application.DTOs;

public record DepartmentDto(int Id, string Name);
public record CreateDepartmentRequest(string Name);
public record UpdateDepartmentRequest(string Name);
