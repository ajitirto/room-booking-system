using FluentAssertions;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Services;
using RoomBooking.Api.Domain.Exceptions;

namespace RoomBooking.Tests;

public class BookingServiceTests
{
    private readonly TestDb _db;
    private readonly BookingService _service;

    public BookingServiceTests()
    {
        _db = new TestDb();
        _service = new BookingService(_db.Context);
    }

    private Task<BookingDto> Create(DateTime start, DateTime end, int? roomId = null)
        => _service.CreateAsync(
            new CreateBookingRequest(roomId ?? _db.ActiveRoom.Id, start, end, "Rapat Tim"),
            _db.User1.Id, _db.User1.DepartmentId);

    // ============ 6 CRITICAL COLLISION CASES (PRD section 11) ============

    [Fact]
    public async Task Create_WhenOverlapAfter_ThrowsConflict()
    {
        await Create(Utc(2026, 8, 1, 10), Utc(2026, 8, 1, 12)); // existing 10-12

        var act = async () => await Create(Utc(2026, 8, 1, 11), Utc(2026, 8, 1, 13)); // new 11-13

        await act.Should().ThrowAsync<BookingConflictException>();
    }

    [Fact]
    public async Task Create_WhenOverlapBefore_ThrowsConflict()
    {
        await Create(Utc(2026, 8, 1, 10), Utc(2026, 8, 1, 12)); // existing 10-12

        var act = async () => await Create(Utc(2026, 8, 1, 9), Utc(2026, 8, 1, 11)); // new 9-11

        await act.Should().ThrowAsync<BookingConflictException>();
    }

    [Fact]
    public async Task Create_WhenContainedInside_ThrowsConflict()
    {
        await Create(Utc(2026, 8, 1, 10), Utc(2026, 8, 1, 12)); // existing 10-12

        var act = async () => await Create(Utc(2026, 8, 1, 9), Utc(2026, 8, 1, 13)); // new 9-13 wraps

        await act.Should().ThrowAsync<BookingConflictException>();
    }

    [Fact]
    public async Task Create_WhenExactSameSlot_ThrowsConflict()
    {
        await Create(Utc(2026, 8, 1, 10), Utc(2026, 8, 1, 12)); // existing 10-12

        var act = async () => await Create(Utc(2026, 8, 1, 10), Utc(2026, 8, 1, 12)); // same 10-12

        await act.Should().ThrowAsync<BookingConflictException>();
    }

    [Fact]
    public async Task Create_WhenTouchingBoundary_IsAllowed()
    {
        await Create(Utc(2026, 8, 1, 10), Utc(2026, 8, 1, 12)); // existing 10-12

        var booking = await Create(Utc(2026, 8, 1, 12), Utc(2026, 8, 1, 14)); // new 12-14

        booking.Id.Should().BeGreaterThan(0);
        booking.Status.Should().Be("Pending");
    }

    [Fact]
    public async Task Create_AfterRejectedOrCancelled_IsAllowed()
    {
        var first = await Create(Utc(2026, 8, 2, 10), Utc(2026, 8, 2, 12));

        // Reject it, then the same slot must be free
        await _service.UpdateStatusAsync(first.Id, new UpdateBookingStatusRequest("Rejected", "Bentrok internal"));
        var rebooked = await Create(Utc(2026, 8, 2, 10), Utc(2026, 8, 2, 12));

        rebooked.Id.Should().BeGreaterThan(0);
    }

    // ============ BOOKING WORKFLOW ============

    [Fact]
    public async Task Create_SetsPendingStatus()
    {
        var booking = await Create(Utc(2026, 8, 3, 9), Utc(2026, 8, 3, 10));

        booking.Status.Should().Be("Pending");
        booking.UserId.Should().Be(_db.User1.Id);
        booking.DepartmentId.Should().Be(_db.User1.DepartmentId);
    }

    [Fact]
    public async Task Create_OnInactiveRoom_Throws()
    {
        var act = async () => await Create(Utc(2026, 8, 3, 9), Utc(2026, 8, 3, 10), _db.InactiveRoom.Id);

        await act.Should().ThrowAsync<BusinessRuleViolationException>();
    }

    [Fact]
    public async Task Create_OnUnknownRoom_Throws()
    {
        var act = async () => await Create(Utc(2026, 8, 3, 9), Utc(2026, 8, 3, 10), 999);

        await act.Should().ThrowAsync<EntityNotFoundException>();
    }

    [Fact]
    public async Task Approve_ByAdmin_SetsApproved()
    {
        var booking = await Create(Utc(2026, 8, 4, 9), Utc(2026, 8, 4, 10));

        var updated = await _service.UpdateStatusAsync(booking.Id, new UpdateBookingStatusRequest("Approved"));

        updated.Status.Should().Be("Approved");
    }

    [Fact]
    public async Task Reject_WithoutReason_Throws()
    {
        var booking = await Create(Utc(2026, 8, 4, 10), Utc(2026, 8, 4, 11));

        var act = async () => await _service.UpdateStatusAsync(booking.Id, new UpdateBookingStatusRequest("Rejected"));

        await act.Should().ThrowAsync<BusinessRuleViolationException>()
            .WithMessage("*Alasan penolakan wajib diisi*");
    }

    [Fact]
    public async Task Reject_WithReason_SetsRejected()
    {
        var booking = await Create(Utc(2026, 8, 4, 11), Utc(2026, 8, 4, 12));

        var updated = await _service.UpdateStatusAsync(
            booking.Id, new UpdateBookingStatusRequest("Rejected", "Ruang dipakai direksi"));

        updated.Status.Should().Be("Rejected");
        updated.RejectionReason.Should().Be("Ruang dipakai direksi");
    }

    [Fact]
    public async Task Cancel_ByOwner_SetsCancelled()
    {
        var booking = await Create(Utc(2026, 8, 5, 9), Utc(2026, 8, 5, 10));

        var updated = await _service.CancelAsync(booking.Id, _db.User1.Id, isAdmin: false);

        updated.Status.Should().Be("Cancelled");
    }

    [Fact]
    public async Task Cancel_ByOtherUser_ThrowsForbidden()
    {
        var booking = await Create(Utc(2026, 8, 5, 10), Utc(2026, 8, 5, 11));

        var act = async () => await _service.CancelAsync(booking.Id, _db.User2.Id, isAdmin: false);

        await act.Should().ThrowAsync<ForbiddenException>();
    }

    [Fact]
    public async Task Cancel_ByAdmin_IsAllowed()
    {
        var booking = await Create(Utc(2026, 8, 5, 11), Utc(2026, 8, 5, 12));

        var updated = await _service.CancelAsync(booking.Id, _db.Admin.Id, isAdmin: true);

        updated.Status.Should().Be("Cancelled");
    }

    [Fact]
    public async Task Cancel_AfterRejected_Throws()
    {
        var booking = await Create(Utc(2026, 8, 6, 9), Utc(2026, 8, 6, 10));
        await _service.UpdateStatusAsync(booking.Id, new UpdateBookingStatusRequest("Rejected", "Sibuk"));

        var act = async () => await _service.CancelAsync(booking.Id, _db.User1.Id, isAdmin: false);

        await act.Should().ThrowAsync<BusinessRuleViolationException>();
    }

    [Fact]
    public async Task Approve_WhenCollisionTakenWhilePending_Throws()
    {
        // A pending 9-12
        var a = await Create(Utc(2026, 8, 7, 9), Utc(2026, 8, 7, 12));

        // Directly insert a competing pending booking inside A's slot
        // (simulates a concurrent insert that slipped past the create-time check)
        _db.Context.Bookings.Add(new RoomBooking.Api.Domain.Entities.Booking
        {
            RoomId = _db.ActiveRoom.Id,
            UserId = _db.User2.Id,
            DepartmentId = _db.User2.DepartmentId,
            StartTime = Utc(2026, 8, 7, 10),
            EndTime = Utc(2026, 8, 7, 11),
            Purpose = "Race",
            Status = RoomBooking.Api.Domain.Enums.BookingStatus.Pending
        });
        await _db.Context.SaveChangesAsync();

        // Approve A -> must re-check collision and fail (competing booking blocks)
        var act = async () => await _service.UpdateStatusAsync(a.Id, new UpdateBookingStatusRequest("Approved"));

        await act.Should().ThrowAsync<BookingConflictException>();
    }

    [Fact]
    public async Task GetById_OtherUser_ThrowsForbidden()
    {
        var booking = await Create(Utc(2026, 8, 7, 13), Utc(2026, 8, 7, 14));

        var act = async () => await _service.GetByIdAsync(booking.Id, _db.User2.Id, isAdmin: false);

        await act.Should().ThrowAsync<ForbiddenException>();
    }

    [Fact]
    public async Task GetById_Admin_SeesAll()
    {
        var booking = await Create(Utc(2026, 8, 7, 14), Utc(2026, 8, 7, 15));

        var result = await _service.GetByIdAsync(booking.Id, _db.Admin.Id, isAdmin: true);

        result.Id.Should().Be(booking.Id);
    }

    [Fact]
    public async Task GetBookings_User_SeesOnlyOwn()
    {
        await Create(Utc(2026, 8, 8, 9), Utc(2026, 8, 8, 10)); // user1
        await _service.CreateAsync(
            new CreateBookingRequest(_db.ActiveRoom.Id, Utc(2026, 8, 8, 11), Utc(2026, 8, 8, 12), "Punya user2"),
            _db.User2.Id, _db.User2.DepartmentId);

        var result = await _service.GetBookingsAsync(_db.User1.Id, isAdmin: false);

        result.Should().OnlyContain(b => b.UserId == _db.User1.Id);
    }

    private static DateTime Utc(int year, int month, int day, int hour, int minute = 0)
        => TestDb.Utc(year, month, day, hour, minute);
}
