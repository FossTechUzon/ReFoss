using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReFoss.Domain.Entities;
using ReFoss.Infrastructure.Persistence;

namespace ReFoss.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public class FoodTypesController : ControllerBase
{
    private readonly AppDbContext _db;
    public FoodTypesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<FoodType>>> GetAll(CancellationToken ct) =>
        Ok(await _db.FoodTypes.Where(x => !x.IsDeleted).OrderByDescending(x => x.CreatedAtUtc).ToListAsync(ct));

    [HttpPost]
    public async Task<ActionResult<FoodType>> Create([FromBody] FoodTypeRequest req, CancellationToken ct)
    {
        var entity = new FoodType { Name = req.Name.Trim(), Code = req.Code?.Trim() ?? string.Empty, IsActive = req.IsActive };
        _db.FoodTypes.Add(entity);
        await _db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(GetAll), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<FoodType>> Update(Guid id, [FromBody] FoodTypeRequest req, CancellationToken ct)
    {
        var entity = await _db.FoodTypes.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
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
        var entity = await _db.FoodTypes.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null) return NotFound();
        entity.IsDeleted = true;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    public record FoodTypeRequest(string Name, string? Code, bool IsActive);
}
