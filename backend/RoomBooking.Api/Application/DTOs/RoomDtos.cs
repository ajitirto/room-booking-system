namespace RoomBooking.Api.Application.DTOs;

public record RoomDto(int Id, string Name, int Capacity, string[] Facilities, bool IsActive);
public record CreateRoomRequest(string Name, int Capacity, string[] Facilities, bool IsActive = true);
public record UpdateRoomRequest(string Name, int Capacity, string[] Facilities, bool IsActive);
