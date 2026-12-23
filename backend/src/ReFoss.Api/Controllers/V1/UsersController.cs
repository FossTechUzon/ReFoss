using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using ReFoss.Domain.Entities;
using ReFoss.Infrastructure.Persistence;

namespace ReFoss.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public class UsersController : ControllerBase
{
    private readonly AppDbContext _db;

    public UsersController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PlatformUser>>> GetAll(CancellationToken ct)
    {
        var users = await _db.PlatformUsers
            .Where(u => !u.IsDeleted)
            .OrderByDescending(u => u.CreatedAtUtc)
            .ToListAsync(ct);
        return Ok(users);
    }

    [HttpPost]
    public async Task<ActionResult<PlatformUser>> Create([FromBody] CreateUserRequest request, CancellationToken ct)
    {
        var user = new PlatformUser
        {
            Name = request.Name.Trim(),
            Email = request.Email.Trim(),
            Password = request.Password,
            IsActive = request.IsActive,
        };

        _db.PlatformUsers.Add(user);
        await _db.SaveChangesAsync(ct);
        return CreatedAtAction(nameof(GetAll), new { id = user.Id }, user);
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<PlatformUser>> Update(Guid id, [FromBody] UpdateUserRequest request, CancellationToken ct)
    {
        var user = await _db.PlatformUsers.FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted, ct);
        if (user is null) return NotFound();

        user.Name = request.Name.Trim();
        user.Email = request.Email.Trim();
        if (!string.IsNullOrWhiteSpace(request.Password))
        {
            user.Password = request.Password;
        }
        user.IsActive = request.IsActive;
        user.UpdatedAtUtc = DateTime.UtcNow;

        await _db.SaveChangesAsync(ct);
        return Ok(user);
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken ct)
    {
        var user = await _db.PlatformUsers.FirstOrDefaultAsync(u => u.Id == id && !u.IsDeleted, ct);
        if (user is null) return NotFound();

        user.IsDeleted = true;
        user.UpdatedAtUtc = DateTime.UtcNow;
        await _db.SaveChangesAsync(ct);
        return NoContent();
    }
}

public record CreateUserRequest(string Name, string Email, string Password, bool IsActive = true);
public record UpdateUserRequest(string Name, string Email, string? Password, bool IsActive);
