using System;
using System.Collections.Generic;
using Jellyfin.Plugin.NetflixPlus.Injection;
using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Jellyfin.Plugin.NetflixPlus.Api;

[ApiController]
[AllowAnonymous]
[Route("NetflixPlus")]
public class NetflixPlusController : ControllerBase
{
    private static readonly Dictionary<string, string> Files = new()
    {
        ["elegantfin.css"] = "text/css",
        ["bubble-menu.css"] = "text/css",
        ["theme.css"] = "text/css",
        ["mediabar.css"] = "text/css",
        ["genres.css"] = "text/css",
        ["top10.css"] = "text/css",
        ["extras.css"] = "text/css",
        ["client.js"] = "application/javascript",
        ["brand.css"] = "text/css",
        ["episodes.css"] = "text/css",
        ["episodes.js"] = "application/javascript"
    };

    private static readonly Dictionary<string, string> Brand = new(StringComparer.OrdinalIgnoreCase)
    {
        ["icon.png"] = "brand-icon.png",
        ["icon-transparent.png"] = "brand-icon-transparent.png",
        ["banner.png"] = "brand-banner.png",
        ["mark.png"] = "brand-mark.png"
    };

    [HttpGet("brand/{file}")]
    public IActionResult GetBrand(string file)
    {
        if (!Brand.TryGetValue(file, out var resource))
        {
            return NotFound();
        }

        var data = BrandResources.Read(resource);
        if (data is null)
        {
            return NotFound();
        }

        Response.Headers.CacheControl = "public, max-age=86400";
        return File(data, "image/png");
    }

    [HttpGet("{file}")]
    public IActionResult Get(string file)
    {
        var plugin = Plugin.Instance;
        if (plugin is null)
        {
            return NotFound();
        }

        if (file == "config.json")
        {
            var c = plugin.Configuration;
            var json = JsonSerializer.Serialize(
                new
                {
                    enableMediaBar = c.EnableMediaBar,
                    mediaBarIntervalSeconds = Math.Clamp(c.MediaBarIntervalSeconds, 3, 30),
                    enableTop10 = c.EnableTop10,
                    top10Source = c.Top10Source == "critics" ? "critics" : "community",
                    top10Count = Math.Clamp(c.Top10Count, 1, 10),
                    top10Every = Math.Clamp(c.Top10EveryLibraries, 1, 10),
                    enableNewBadges = c.EnableNewBadges,
                    newBadgeDays = Math.Clamp(c.NewBadgeDays, 1, 30),
                    enableSkipButtons = c.EnableSkipButtons,
                    enableProfilesScreen = c.EnableProfilesScreen
                });
            Response.Headers.CacheControl = "no-cache";
            return Content(json, "application/json");
        }

        if (!Files.TryGetValue(file, out var contentType))
        {
            return NotFound();
        }

        var stream = typeof(Plugin).Assembly.GetManifestResourceStream(
            $"{typeof(Plugin).Namespace}.Web.{file}");
        if (stream is null)
        {
            return NotFound();
        }

        Response.Headers.CacheControl = "public, max-age=300";
        return File(stream, contentType);
    }
}
