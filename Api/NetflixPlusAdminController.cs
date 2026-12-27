using Jellyfin.Plugin.NetflixPlus.Injection;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Jellyfin.Plugin.NetflixPlus.Api;

/// <summary>Endpoints solo para administradores (la página de ajustes los usa para aplicar el CSS al instante).</summary>
[ApiController]
[Authorize(Policy = "RequiresElevation")]
[Route("NetflixPlus")]
public class NetflixPlusAdminController : ControllerBase
{
    private readonly CssThemeService _css;

    public NetflixPlusAdminController(CssThemeService css)
    {
        _css = css;
    }

    [HttpPost("css/sync")]
    public IActionResult Sync()
    {
        var state = _css.Reconcile();
        return Ok(new { enabled = state.Enabled, edited = state.Edited });
    }
}
