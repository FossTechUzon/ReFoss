using ReFoss.Domain.Common;

namespace ReFoss.Domain.Entities;

public class ModuleRecord : BaseEntity
{
    public string ModuleKey { get; set; } = string.Empty;
    public string DataJson { get; set; } = "{}";
    public bool IsActive { get; set; } = true;
}
