using ReFoss.Domain.Common;

namespace ReFoss.Domain.Entities;

public class PaymentMethod : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public string Code { get; set; } = string.Empty;
    public bool IsOnline { get; set; }
    public bool IsActive { get; set; } = true;
}
