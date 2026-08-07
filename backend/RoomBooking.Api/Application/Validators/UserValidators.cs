using FluentValidation;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Domain.Enums;

namespace RoomBooking.Api.Application.Validators;

public class CreateUserRequestValidator : AbstractValidator<CreateUserRequest>
{
    public CreateUserRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Nama wajib diisi.")
            .MaximumLength(100).WithMessage("Nama maksimal 100 karakter.");
        RuleFor(x => x.Email).NotEmpty().WithMessage("Email wajib diisi.")
            .EmailAddress().WithMessage("Format email tidak valid.");
        RuleFor(x => x.Password).NotEmpty().WithMessage("Password wajib diisi.")
            .MinimumLength(6).WithMessage("Password minimal 6 karakter.");
        RuleFor(x => x.DepartmentId).GreaterThan(0).WithMessage("Departemen wajib dipilih.");
        RuleFor(x => x.Role)
            .Must(r => r == nameof(UserRole.User) || r == nameof(UserRole.Admin))
            .WithMessage("Role harus User atau Admin.");
    }
}

public class UpdateUserRequestValidator : AbstractValidator<UpdateUserRequest>
{
    public UpdateUserRequestValidator()
    {
        RuleFor(x => x.Name).NotEmpty().WithMessage("Nama wajib diisi.")
            .MaximumLength(100).WithMessage("Nama maksimal 100 karakter.");
        RuleFor(x => x.Email).NotEmpty().WithMessage("Email wajib diisi.")
            .EmailAddress().WithMessage("Format email tidak valid.");
        RuleFor(x => x.DepartmentId).GreaterThan(0).WithMessage("Departemen wajib dipilih.");
        RuleFor(x => x.Role)
            .Must(r => r == nameof(UserRole.User) || r == nameof(UserRole.Admin))
            .WithMessage("Role harus User atau Admin.");
        RuleFor(x => x.Password)
            .MinimumLength(6).WithMessage("Password minimal 6 karakter.")
            .When(x => !string.IsNullOrEmpty(x.Password));
    }
}
