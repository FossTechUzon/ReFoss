using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReFoss.Domain.Entities;
using ReFoss.Infrastructure.Persistence;

namespace ReFoss.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public class ServiceCategoriesController : ControllerBase
{
    private readonly AppDbContext _db;
    public ServiceCategoriesController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ServiceCategory>>> GetAll(CancellationToken ct) =>
        Ok(await _db.ServiceCategories.Where(x => !x.IsDeleted).OrderByDescending(x => x.CreatedAtUtc).ToListAsync(ct));

    [HttpPost]
    public async Task<ActionResult<ServiceCategory>> Create([FromBody] ServiceCategoryRequest req, CancellationToken ct)
    {
        var entity = new ServiceCategory { Name = req.Name.Trim(), Slug = req.Slug?.Trim() ?? string.Empty, Description = req.Description?.Trim() ?? string.Empty, IsActive = req.IsActive };
        _db.ServiceCategories.Add(entity);
        await _db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(GetAll), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<ServiceCategory>> Update(Guid id, [FromBody] ServiceCategoryRequest req, CancellationToken ct)
    {
        var entity = await _db.ServiceCategories.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null) return NotFound();
        entity.Name = req.Name.Trim();
        entity.Slug = req.Slug?.Trim() ?? string.Empty;
        entity.Description = req.Description?.Trim() ?? string.Empty;
        entity.IsActive = req.IsActive;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return Ok(entity);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var entity = await _db.ServiceCategories.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null) return NotFound();
        entity.IsDeleted = true;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    public record ServiceCategoryRequest(string Name, string? Slug, string? Description, bool IsActive);
}
