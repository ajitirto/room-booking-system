using FluentValidation;
using RoomBooking.Api.Application.DTOs;

namespace RoomBooking.Api.Application.Validators;

public class CreateRoomRequestValidator : AbstractValidator<CreateRoomRequest>
{
    public CreateRoomRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Nama ruangan wajib diisi.")
            .MaximumLength(100).WithMessage("Nama ruangan maksimal 100 karakter.");
        RuleFor(x => x.Capacity).GreaterThan(0).WithMessage("Kapasitas harus lebih dari 0.");
    }
}

public class UpdateRoomRequestValidator : AbstractValidator<UpdateRoomRequest>
{
    public UpdateRoomRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Nama ruangan wajib diisi.")
            .MaximumLength(100).WithMessage("Nama ruangan maksimal 100 karakter.");
        RuleFor(x => x.Capacity).GreaterThan(0).WithMessage("Kapasitas harus lebih dari 0.");
    }
}
