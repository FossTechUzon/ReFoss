using Microsoft.AspNetCore.Mvc;

namespace ReFoss.Api.Controllers.V1;

[ApiController]
[Route("api/v1/[controller]")]
public sealed class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Get() => Ok(new
    {
        service = "ReFoss.Api",
        status = "healthy",
        timestampUtc = DateTime.UtcNow
    });
}
