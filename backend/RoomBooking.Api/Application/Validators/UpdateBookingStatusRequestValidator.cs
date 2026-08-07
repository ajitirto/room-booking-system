using FluentValidation;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Domain.Enums;

namespace RoomBooking.Api.Application.Validators;

public class UpdateBookingStatusRequestValidator : AbstractValidator<UpdateBookingStatusRequest>
{
    public UpdateBookingStatusRequestValidator()
    {
        RuleFor(x => x.Status)
            .Must(s => s == nameof(BookingStatus.Approved) || s == nameof(BookingStatus.Rejected))
            .WithMessage("Status hanya bisa Approved atau Rejected.");

        RuleFor(x => x.Reason)
            .NotEmpty()
            .WithMessage("Alasan penolakan wajib diisi.")
            .When(x => x.Status == nameof(BookingStatus.Rejected));
    }
}
