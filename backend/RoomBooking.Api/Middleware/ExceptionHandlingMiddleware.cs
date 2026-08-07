using System.Text.Json;
using FluentValidation;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Domain.Exceptions;

namespace RoomBooking.Api.Middleware;

public class ExceptionHandlingMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionHandlingMiddleware> _logger;

    public ExceptionHandlingMiddleware(RequestDelegate next, ILogger<ExceptionHandlingMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Unhandled exception: {Message}", ex.Message);
            await HandleExceptionAsync(context, ex);
        }
    }

    private static async Task HandleExceptionAsync(HttpContext context, Exception ex)
    {
        var (statusCode, message, errors) = ex switch
        {
            BookingConflictException => (StatusCodes.Status409Conflict, ex.Message, Array.Empty<string>()),
            EntityNotFoundException => (StatusCodes.Status404NotFound, ex.Message, Array.Empty<string>()),
            ForbiddenException => (StatusCodes.Status403Forbidden, ex.Message, Array.Empty<string>()),
            BusinessRuleViolationException => (StatusCodes.Status422UnprocessableEntity, ex.Message, Array.Empty<string>()),
            ValidationException ve => (StatusCodes.Status422UnprocessableEntity,
                "Validasi gagal.", ve.Errors.Select(e => e.ErrorMessage).ToArray()),
            UnauthorizedAccessException => (StatusCodes.Status401Unauthorized, ex.Message, Array.Empty<string>()),
            _ => (StatusCodes.Status500InternalServerError,
                "Terjadi kesalahan pada server.", Array.Empty<string>())
        };

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/json";
        var response = ApiErrorResponse.Create(message, errors);
        await context.Response.WriteAsJsonAsync(response);
    }
}
