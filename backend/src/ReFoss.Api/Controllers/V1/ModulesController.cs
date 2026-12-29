using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReFoss.Domain.Entities;
using ReFoss.Infrastructure.Persistence;

namespace ReFoss.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public class ModulesController : ControllerBase
{
    private readonly AppDbContext _db;
    public ModulesController(AppDbContext db) => _db = db;

    [HttpGet("{moduleKey}")]
    public async Task<ActionResult<IEnumerable<JsonObject>>> GetAll(string moduleKey, CancellationToken ct)
    {
        var key = moduleKey.Trim().ToLowerInvariant();
        var rows = await _db.ModuleRecords
            .Where(m => !m.IsDeleted && m.ModuleKey == key)
            .OrderByDescending(m => m.CreatedAtUtc)
            .ToListAsync(ct);

        var result = rows.Select(ToJsonObject).ToList();
        return Ok(result);
    }

    [HttpPost("{moduleKey}")]
    public async Task<ActionResult<JsonObject>> Create(string moduleKey, [FromBody] JsonObject payload, CancellationToken ct)
    {
        var key = moduleKey.Trim().ToLowerInvariant();
        var isActive = payload["isActive"]?.GetValue<bool>() ?? true;
        var entity = new ModuleRecord
        {
            ModuleKey = key,
            DataJson = payload.ToJsonString(),
            IsActive = isActive,
        };
        _db.ModuleRecords.Add(entity);
        await _db.SaveChangesAsync(ct);
        return Ok(ToJsonObject(entity));
    }

    [HttpPut("{moduleKey}/{id:guid}")]
    public async Task<ActionResult<JsonObject>> Update(string moduleKey, Guid id, [FromBody] JsonObject payload, CancellationToken ct)
    {
        var key = moduleKey.Trim().ToLowerInvariant();
        var entity = await _db.ModuleRecords.FirstOrDefaultAsync(m => m.Id == id && m.ModuleKey == key && !m.IsDeleted, ct);
        if (entity is null) return NotFound();

        entity.DataJson = payload.ToJsonString();
        entity.IsActive = payload["isActive"]?.GetValue<bool>() ?? entity.IsActive;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return Ok(ToJsonObject(entity));
    }

    [HttpDelete("{moduleKey}/{id:guid}")]
    public async Task<IActionResult> Delete(string moduleKey, Guid id, CancellationToken ct)
    {
        var key = moduleKey.Trim().ToLowerInvariant();
        var entity = await _db.ModuleRecords.FirstOrDefaultAsync(m => m.Id == id && m.ModuleKey == key && !m.IsDeleted, ct);
        if (entity is null) return NotFound();

        entity.IsDeleted = true;
        entity.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }

    [HttpPut("{moduleKey}/sync")]
    public async Task<ActionResult<IEnumerable<JsonObject>>> Sync(string moduleKey, [FromBody] List<JsonObject> items, CancellationToken ct)
    {
        var key = moduleKey.Trim().ToLowerInvariant();
        var existing = await _db.ModuleRecords
            .Where(m => !m.IsDeleted && m.ModuleKey == key)
            .ToListAsync(ct);

        foreach (var old in existing)
        {
            old.IsDeleted = true;
            old.UpdatedAtUtc = DateTime.UtcNow;
        }

        var created = new List<ModuleRecord>();
        foreach (var item in items)
        {
            var isActive = item["isActive"]?.GetValue<bool>() ?? true;
            var record = new ModuleRecord
            {
                ModuleKey = key,
                DataJson = item.ToJsonString(),
                IsActive = isActive,
            };
            created.Add(record);
            _db.ModuleRecords.Add(record);
        }

        await _db.SaveChangesAsync(ct);
        return Ok(created.Select(ToJsonObject).ToList());
    }

    private static JsonObject ToJsonObject(ModuleRecord entity)
    {
        var obj = JsonNode.Parse(entity.DataJson)?.AsObject() ?? new JsonObject();
        obj["id"] = entity.Id.ToString();
        obj["isActive"] = entity.IsActive;
        return obj;
    }
}
