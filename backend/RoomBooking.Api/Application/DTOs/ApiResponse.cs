namespace RoomBooking.Api.Application.DTOs;

public record ApiResponse<T>(bool Success, T? Data, string Message, string[] Errors)
{
    public static ApiResponse<T> Ok(T data, string message = "Success")
        => new(true, data, message, Array.Empty<string>());

    public static ApiResponse<T> Fail(string message, params string[] errors)
        => new(false, default, message, errors);
}

public record ApiErrorResponse(bool Success, string Message, string[] Errors)
{
    public static ApiErrorResponse Create(string message, params string[] errors)
        => new(false, message, errors);
}
