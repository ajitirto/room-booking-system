using Microsoft.EntityFrameworkCore;
using RoomBooking.Api.Application.DTOs;
using RoomBooking.Api.Application.Interfaces;
using RoomBooking.Api.Domain.Entities;
using RoomBooking.Api.Domain.Exceptions;
using RoomBooking.Api.Infrastructure.Persistence;

namespace RoomBooking.Api.Application.Services;

public class DepartmentService : IDepartmentService
{
    private readonly RoomBookingDbContext _db;

    public DepartmentService(RoomBookingDbContext db) => _db = db;

    public async Task<List<DepartmentDto>> GetAllAsync(CancellationToken ct = default)
    {
        var departments = await _db.Departments.AsNoTracking().OrderBy(d => d.Name).ToListAsync(ct);
        return departments.Select(d => new DepartmentDto(d.Id, d.Name)).ToList();
    }

    public async Task<DepartmentDto> GetByIdAsync(int id, CancellationToken ct = default)
    {
        var department = await _db.Departments.AsNoTracking().FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new EntityNotFoundException("Departemen tidak ditemukan.");
        return new DepartmentDto(department.Id, department.Name);
    }

    public async Task<DepartmentDto> CreateAsync(CreateDepartmentRequest request, CancellationToken ct = default)
    {
        if (await _db.Departments.AnyAsync(d => d.Name.ToLower() == request.Name.Trim().ToLower(), ct))
            throw new BusinessRuleViolationException("Nama departemen sudah digunakan.");

        var department = new Department { Name = request.Name.Trim() };
        _db.Departments.Add(department);
        await _db.SaveChangesAsync(ct);
        return new DepartmentDto(department.Id, department.Name);
    }

    public async Task<DepartmentDto> UpdateAsync(int id, UpdateDepartmentRequest request, CancellationToken ct = default)
    {
        var department = await _db.Departments.FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new EntityNotFoundException("Departemen tidak ditemukan.");

        if (await _db.Departments.AnyAsync(d => d.Id != id && d.Name.ToLower() == request.Name.Trim().ToLower(), ct))
            throw new BusinessRuleViolationException("Nama departemen sudah digunakan.");

        department.Name = request.Name.Trim();
        department.UpdatedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return new DepartmentDto(department.Id, department.Name);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var department = await _db.Departments.FirstOrDefaultAsync(d => d.Id == id, ct)
            ?? throw new EntityNotFoundException("Departemen tidak ditemukan.");

        department.DeletedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
    }
}
