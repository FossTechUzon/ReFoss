using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReFoss.Domain.Entities;
using ReFoss.Infrastructure.Persistence;

namespace ReFoss.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public class DepartmentsController : ControllerBase
{
    private readonly AppDbContext _db;
    public DepartmentsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Department>>> GetAll(CancellationToken ct) =>
        Ok(await _db.Departments.Where(x => !x.IsDeleted).OrderByDescending(x => x.CreatedAtUtc).ToListAsync(ct));

    [HttpPost]
    public async Task<ActionResult<Department>> Create([FromBody] DepartmentRequest req, CancellationToken ct)
    {
        var entity = new Department { Name = req.Name.Trim(), Code = req.Code?.Trim() ?? string.Empty, IsActive = req.IsActive };
        _db.Departments.Add(entity);
        await _db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(GetAll), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<Department>> Update(Guid id, [FromBody] DepartmentRequest req, CancellationToken ct)
    {
        var entity = await _db.Departments.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null) return NotFound();
        entity.Name = req.Name.Trim();
        entity.Code = req.Code?.Trim() ?? string.Empty;
        entity.IsActive = req.IsActive;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return Ok(entity);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var entity = await _db.Departments.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null) return NotFound();
        entity.IsDeleted = true;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    public record DepartmentRequest(string Name, string? Code, bool IsActive);
}
