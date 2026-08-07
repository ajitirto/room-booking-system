namespace RoomBooking.Api.Domain.Entities;

public class Department : IEntityTimestamps
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? UpdatedAt { get; set; }
    public DateTime? DeletedAt { get; set; }

    public ICollection<User> Users { get; set; } = new List<User>();
    public ICollection<Booking> Bookings { get; set; } = new List<Booking>();
}
