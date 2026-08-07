using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RoomBooking.Api.Domain.Entities;

namespace RoomBooking.Api.Infrastructure.Persistence.Configurations;

public class BookingConfiguration : IEntityTypeConfiguration<Booking>
{
    public void Configure(EntityTypeBuilder<Booking> builder)
    {
        builder.ToTable("bookings");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Purpose).IsRequired().HasMaxLength(500);
        builder.Property(e => e.RejectionReason).HasMaxLength(500);
        builder.Property(e => e.Status).HasConversion<string>().HasMaxLength(20);
        builder.HasOne(e => e.Room)
            .WithMany(r => r.Bookings)
            .HasForeignKey(e => e.RoomId);
        builder.HasOne(e => e.User)
            .WithMany(u => u.Bookings)
            .HasForeignKey(e => e.UserId);
        builder.HasOne(e => e.Department)
            .WithMany(d => d.Bookings)
            .HasForeignKey(e => e.DepartmentId);

        // Performance indexes (PRD section 27)
        builder.HasIndex(e => e.RoomId);
        builder.HasIndex(e => e.StartTime);
        builder.HasIndex(e => e.EndTime);
        builder.HasIndex(e => e.Status);
    }
}
