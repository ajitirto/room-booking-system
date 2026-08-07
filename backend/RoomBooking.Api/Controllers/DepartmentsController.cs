using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Interfaces;

namespace RoomBooking.Api.Controllers;

public class DepartmentsController : ApiControllerBase
{
    private readonly IDepartmentService _departmentService;

    public DepartmentsController(IDepartmentService departmentService) => _departmentService = departmentService;

    [HttpGet]
    public async Task<IActionResult> GetAll(CancellationToken ct)
    {
        var departments = await _departmentService.GetAllAsync(ct);
        return OkResponse(departments);
    }

    [HttpGet("{id:int}")]
    public async Task<IActionResult> GetById(int id, CancellationToken ct)
    {
        var department = await _departmentService.GetByIdAsync(id, ct);
        return OkResponse(department);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateDepartmentRequest request, CancellationToken ct)
    {
        var department = await _departmentService.CreateAsync(request, ct);
        return CreatedResponse(department);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateDepartmentRequest request, CancellationToken ct)
    {
        var department = await _departmentService.UpdateAsync(id, request, ct);
        return OkResponse(department, "Departemen berhasil diperbarui.");
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken ct)
    {
        await _departmentService.DeleteAsync(id, ct);
        return OkResponse(new { id }, "Departemen berhasil dihapus.");
    }
}
