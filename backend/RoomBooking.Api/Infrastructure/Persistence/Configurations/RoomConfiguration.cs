using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using RoomBooking.Api.Domain.Entities;

namespace RoomBooking.Api.Infrastructure.Persistence.Configurations;

public class RoomConfiguration : IEntityTypeConfiguration<Room>
{
    public void Configure(EntityTypeBuilder<Room> builder)
    {
        builder.ToTable("rooms");
        builder.HasKey(e => e.Id);
        builder.Property(e => e.Name).IsRequired().HasMaxLength(100);
        builder.Property(e => e.Capacity).IsRequired();
        builder.Property(e => e.Facilities)
            .HasColumnType("text[]")
            .HasConversion(
                v => v.ToList(),
                v => v.ToArray());

        builder.Property(e => e.Facilities).Metadata.SetValueComparer(
            new ValueComparer<string[]>(
                (a, b) => a.SequenceEqual(b),
                v => v.Aggregate(0, (acc, x) => HashCode.Combine(acc, x.GetHashCode())),
                v => v.ToArray()));
        builder.HasIndex(e => e.Name).IsUnique();
    }
}
