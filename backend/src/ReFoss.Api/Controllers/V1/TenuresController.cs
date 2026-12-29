using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReFoss.Domain.Entities;
using ReFoss.Infrastructure.Persistence;

namespace ReFoss.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public class TenuresController : ControllerBase
{
    private readonly AppDbContext _db;
    public TenuresController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Tenure>>> GetAll(CancellationToken ct) =>
        Ok(await _db.Tenures.Where(x => !x.IsDeleted).OrderByDescending(x => x.CreatedAtUtc).ToListAsync(ct));

    [HttpPost]
    public async Task<ActionResult<Tenure>> Create([FromBody] TenureRequest req, CancellationToken ct)
    {
        var entity = new Tenure { Name = req.Name.Trim(), Months = req.Months, IsActive = req.IsActive };
        _db.Tenures.Add(entity);
        await _db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(GetAll), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<Tenure>> Update(Guid id, [FromBody] TenureRequest req, CancellationToken ct)
    {
        var entity = await _db.Tenures.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null) return NotFound();
        entity.Name = req.Name.Trim();
        entity.Months = req.Months;
        entity.IsActive = req.IsActive;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return Ok(entity);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var entity = await _db.Tenures.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null) return NotFound();
        entity.IsDeleted = true;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    public record TenureRequest(string Name, int Months, bool IsActive);
}
