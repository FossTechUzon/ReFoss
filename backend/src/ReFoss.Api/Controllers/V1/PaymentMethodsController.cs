using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReFoss.Domain.Entities;
using ReFoss.Infrastructure.Persistence;

namespace ReFoss.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public class PaymentMethodsController : ControllerBase
{
    private readonly AppDbContext _db;
    public PaymentMethodsController(AppDbContext db) => _db = db;

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PaymentMethod>>> GetAll(CancellationToken ct) =>
        Ok(await _db.PaymentMethods.Where(x => !x.IsDeleted).OrderByDescending(x => x.CreatedAtUtc).ToListAsync(ct));

    [HttpPost]
    public async Task<ActionResult<PaymentMethod>> Create([FromBody] PaymentMethodRequest req, CancellationToken ct)
    {
        var entity = new PaymentMethod { Name = req.Name.Trim(), Code = req.Code?.Trim() ?? string.Empty, IsOnline = req.IsOnline, IsActive = req.IsActive };
        _db.PaymentMethods.Add(entity);
        await _db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(GetAll), new { id = entity.Id }, entity);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<PaymentMethod>> Update(Guid id, [FromBody] PaymentMethodRequest req, CancellationToken ct)
    {
        var entity = await _db.PaymentMethods.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null) return NotFound();
        entity.Name = req.Name.Trim();
        entity.Code = req.Code?.Trim() ?? string.Empty;
        entity.IsOnline = req.IsOnline;
        entity.IsActive = req.IsActive;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return Ok(entity);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var entity = await _db.PaymentMethods.FirstOrDefaultAsync(x => x.Id == id && !x.IsDeleted, ct);
        if (entity is null) return NotFound();
        entity.IsDeleted = true;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    public record PaymentMethodRequest(string Name, string? Code, bool IsOnline, bool IsActive);
}
