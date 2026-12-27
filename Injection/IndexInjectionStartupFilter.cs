using System;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;

namespace Jellyfin.Plugin.NetflixPlus.Injection;

/// <summary>
/// Registra el middleware antes del resto del pipeline para poder
/// modificar el index.html de la web de Jellyfin al vuelo.
/// </summary>
public class IndexInjectionStartupFilter : IStartupFilter
{
    public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next)
    {
        return app =>
        {
            app.UseMiddleware<IndexInjectionMiddleware>();
            next(app);
        };
    }
}
