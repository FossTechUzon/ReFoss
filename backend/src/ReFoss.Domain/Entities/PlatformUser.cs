using ReFoss.Domain.Common;

namespace ReFoss.Domain.Entities;

public class PlatformUser : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public string Role { get; set; } = "SuperAdmin";
    public bool IsActive { get; set; } = true;
}
