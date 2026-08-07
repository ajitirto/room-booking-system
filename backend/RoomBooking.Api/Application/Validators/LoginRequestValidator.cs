using FluentValidation;
using RoomBooking.Api.Application.DTOs;

namespace RoomBooking.Api.Application.Validators;

public class LoginRequestValidator : AbstractValidator<LoginRequest>
{
    public LoginRequestValidator()
    {
        RuleFor(x => x.Email).NotEmpty().WithMessage("Email wajib diisi.")
            .EmailAddress().WithMessage("Format email tidak valid.");
        RuleFor(x => x.Password).NotEmpty().WithMessage("Password wajib diisi.");
    }
}
