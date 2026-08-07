namespace RoomBooking.Api.Domain.Exceptions;

public class BookingConflictException : DomainException
{
    public BookingConflictException(string message) : base(message) { }
}
