using ReFoss.Domain.Common;

namespace ReFoss.Domain.Entities;

public class Tenure : BaseEntity
{
    public string Name { get; set; } = string.Empty;
    public int Months { get; set; } = 1;
    public bool IsActive { get; set; } = true;
}
