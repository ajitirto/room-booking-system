using FluentValidation;
using RoomBooking.Api.Application.DTOs;

namespace RoomBooking.Api.Application.Validators;

public class CreateDepartmentRequestValidator : AbstractValidator<CreateDepartmentRequest>
{
    public CreateDepartmentRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Nama departemen wajib diisi.")
            .MaximumLength(100).WithMessage("Nama departemen maksimal 100 karakter.");
    }
}

public class UpdateDepartmentRequestValidator : AbstractValidator<UpdateDepartmentRequest>
{
    public UpdateDepartmentRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Nama departemen wajib diisi.")
            .MaximumLength(100).WithMessage("Nama departemen maksimal 100 karakter.");
    }
}
