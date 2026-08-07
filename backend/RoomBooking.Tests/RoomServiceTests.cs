using FluentAssertions;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Services;

namespace RoomBooking.Tests;

public class RoomServiceTests
{
    private readonly TestDb _db;
    private readonly RoomService _service;

    public RoomServiceTests()
    {
        _db = new TestDb();
        _service = new RoomService(_db.Context);
    }

    [Fact]
    public async Task GetAll_ExcludesInactiveRooms()
    {
        var rooms = await _service.GetAllAsync();

        rooms.Should().NotContain(r => r.Id == _db.InactiveRoom.Id);
        rooms.Should().Contain(r => r.Id == _db.ActiveRoom.Id);
    }

    [Fact]
    public async Task Create_StoresFacilities()
    {
        var created = await _service.CreateAsync(new CreateRoomRequest("Ruang Baru", 8, new[] { "TV", "Whiteboard" }));

        created.Name.Should().Be("Ruang Baru");
        created.Facilities.Should().BeEquivalentTo(new[] { "TV", "Whiteboard" });
        created.IsActive.Should().BeTrue();
    }

    [Fact]
    public async Task Update_ChangesCapacityAndFacilities()
    {
        var created = await _service.CreateAsync(new CreateRoomRequest("Ruang Lama", 4, Array.Empty<string>()));

        var updated = await _service.UpdateAsync(
            created.Id, new UpdateRoomRequest("Ruang Lama", 20, new[] { "Projector" }, true));

        updated.Capacity.Should().Be(20);
        updated.Facilities.Should().BeEquivalentTo(new[] { "Projector" });
    }
}
