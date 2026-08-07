using FluentValidation;
using RoomBooking.Api.Application.DTOs;

namespace RoomBooking.Api.Application.Validators;

public class CreateBookingRequestValidator : AbstractValidator<CreateBookingRequest>
{
    public CreateBookingRequestValidator()
    {
        RuleFor(x => x.RoomId).GreaterThan(0).WithMessage("Room wajib dipilih.");
        RuleFor(x => x.StartTime).NotEmpty().WithMessage("Waktu mulai wajib diisi.");
        RuleFor(x => x.EndTime).NotEmpty().WithMessage("Waktu selesai wajib diisi.");
        RuleFor(x => x.Purpose).NotEmpty().WithMessage("Keperluan wajib diisi.")
            .MaximumLength(500).WithMessage("Keperluan maksimal 500 karakter.");
        RuleFor(x => x.EndTime)
            .GreaterThan(x => x.StartTime)
            .WithMessage("Waktu selesai harus lebih besar dari waktu mulai.");
    }
}
