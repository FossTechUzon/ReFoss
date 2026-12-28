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
            Role = string.IsNullOrWhiteSpace(request.Role) ? "SuperAdmin" : request.Role.Trim(),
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
        if (!string.IsNullOrWhiteSpace(request.Role))
        {
            user.Role = request.Role.Trim();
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

    [HttpPost("login")]
    public async Task<ActionResult<LoginResponse>> Login([FromBody] LoginRequest request, CancellationToken ct)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        var user = await _db.PlatformUsers
            .FirstOrDefaultAsync(u => !u.IsDeleted && u.Email.ToLower() == email, ct);

        if (user is null || user.Password != request.Password)
        {
            return Unauthorized(new { message = "Invalid email or password." });
        }

        if (!user.IsActive)
        {
            return Unauthorized(new { message = "Your account is inactive. Please contact an administrator." });
        }

        return Ok(new LoginResponse(user.Id, user.Name, user.Email, user.Role));
    }
}

public record CreateUserRequest(string Name, string Email, string Password, string? Role = "SuperAdmin", bool IsActive = true);
public record UpdateUserRequest(string Name, string Email, string? Password, string? Role, bool IsActive);
public record LoginRequest(string Email, string Password);
public record LoginResponse(Guid Id, string Name, string Email, string Role);
