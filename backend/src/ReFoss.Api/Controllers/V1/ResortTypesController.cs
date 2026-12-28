using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReFoss.Domain.Entities;
using ReFoss.Infrastructure.Persistence;

namespace ReFoss.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public class ResortTypesController : ControllerBase
{
    private readonly AppDbContext _db;

    public ResortTypesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ResortType>>> GetAll(CancellationToken ct)
    {
        var items = await _db.ResortTypes
            .Where(r => !r.IsDeleted)
            .OrderByDescending(r => r.CreatedAtUtc)
            .ToListAsync(ct);
        return Ok(items);
    }

    [HttpPost]
    public async Task<ActionResult<ResortType>> Create([FromBody] ResortTypeRequest request, CancellationToken ct)
    {
        var entity = new ResortType
        {
            Name = request.Name.Trim(),
            Code = request.Code?.Trim() ?? string.Empty,
            Description = request.Description?.Trim() ?? string.Empty,
            IsActive = request.IsActive,
        };

        _db.ResortTypes.Add(entity);
        await _db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(GetAll), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ResortType>> Update(Guid id, [FromBody] ResortTypeRequest request, CancellationToken ct)
    {
        var entity = await _db.ResortTypes.FirstOrDefaultAsync(r => r.Id == id && !r.IsDeleted, ct);
        if (entity is null) return NotFound();

        entity.Name = request.Name.Trim();
        entity.Code = request.Code?.Trim() ?? string.Empty;
        entity.Description = request.Description?.Trim() ?? string.Empty;
        entity.IsActive = request.IsActive;
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return Ok(entity);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var entity = await _db.ResortTypes.FirstOrDefaultAsync(r => r.Id == id && !r.IsDeleted, ct);
        if (entity is null) return NotFound();

        entity.IsDeleted = true;
        entity.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    public record ResortTypeRequest(string Name, string? Code, string? Description, bool IsActive);
}
