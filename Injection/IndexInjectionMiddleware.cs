using System;
using System.Collections.Generic;
using System.IO;
using System.Text.RegularExpressions;
using System.Text;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;

namespace Jellyfin.Plugin.NetflixPlus.Injection;

public class IndexInjectionMiddleware
{
    private const string Marker = "NetflixPlus/client.js";
    private static readonly Regex IconLinks = new(
        "<link[^>]*rel=[\"'](?:shortcut icon|icon|apple-touch-icon)[\"'][^>]*>",
        RegexOptions.IgnoreCase | RegexOptions.Compiled);

    private static readonly Dictionary<string, string> BrandAssets = new(StringComparer.OrdinalIgnoreCase)
    {
        ["icon-transparent.png"] = "brand-icon-transparent.png",
        ["icon.png"] = "brand-icon.png",
        ["banner-light.png"] = "brand-banner.png",
        ["banner-dark.png"] = "brand-banner.png",
        ["touchicon.png"] = "brand-icon.png",
        ["touchicon72.png"] = "brand-icon.png",
        ["touchicon114.png"] = "brand-icon.png",
        ["touchicon144.png"] = "brand-icon.png",
        ["touchicon512.png"] = "brand-mark.png"
    };

    private readonly RequestDelegate _next;

    public IndexInjectionMiddleware(RequestDelegate next)
    {
        _next = next;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        var plugin = Plugin.Instance;
        if (plugin is not null && await TryServeBrandAsync(context))
        {
            return;
        }

        if (plugin is null || !IsIndexRequest(context.Request))
        {
            await _next(context);
            return;
        }

        // Evita respuestas comprimidas, parciales o 304 que no podríamos reescribir.
        var requestHeaders = context.Request.Headers;
        requestHeaders.Remove("Accept-Encoding");
        requestHeaders.Remove("If-None-Match");
        requestHeaders.Remove("If-Modified-Since");
        requestHeaders.Remove("Range");

        var originalBody = context.Response.Body;
        using var buffer = new MemoryStream();
        context.Response.Body = buffer;

        try
        {
            await _next(context);
        }
        finally
        {
            context.Response.Body = originalBody;
        }

        var contentType = context.Response.ContentType ?? string.Empty;
        var bytes = buffer.ToArray();

        if (context.Response.StatusCode != StatusCodes.Status200OK
            || !contentType.Contains("text/html", StringComparison.OrdinalIgnoreCase))
        {
            await originalBody.WriteAsync(bytes);
            return;
        }

        var html = IconLinks.Replace(Encoding.UTF8.GetString(bytes), string.Empty);
        var headEnd = html.IndexOf("</head>", StringComparison.OrdinalIgnoreCase);
        if (headEnd < 0 || html.Contains(Marker, StringComparison.Ordinal))
        {
            await originalBody.WriteAsync(bytes);
            return;
        }

        var config = plugin.Configuration;
        // La versión incluye el identificador de la compilación: cada vez que se recompila, el navegador descarga CSS/JS nuevos.
        var version = plugin.Version + "-" + typeof(Plugin).Assembly.ManifestModule.ModuleVersionId.ToString("N").Substring(0, 8);
        var tags = new StringBuilder();

        if (config.EnableCssTheme)
        {
            // Variables de color con !important: ganan aunque el CSS personalizado se cargue después.
            tags.Append(ThemeColors.BuildStyle(config.BackgroundColor));
        }

        if (config.EnableMediaBar)
        {
            tags.Append($"<link rel=\"stylesheet\" href=\"../NetflixPlus/mediabar.css?v={version}\">");
        }

        tags.Append($"<link rel=\"stylesheet\" href=\"../NetflixPlus/genres.css?v={version}\">");
        tags.Append($"<link rel=\"stylesheet\" href=\"../NetflixPlus/extras.css?v={version}\">");

        if (config.EnableTop10)
        {
            tags.Append($"<link rel=\"stylesheet\" href=\"../NetflixPlus/top10.css?v={version}\">");
        }

        tags.Append($"<link rel=\"icon\" type=\"image/png\" href=\"../NetflixPlus/brand/icon.png?v={version}\">");
        tags.Append($"<link rel=\"apple-touch-icon\" href=\"../NetflixPlus/brand/icon.png?v={version}\">");
        tags.Append($"<link rel=\"stylesheet\" href=\"../NetflixPlus/brand.css?v={version}\">");
        tags.Append($"<link rel=\"stylesheet\" href=\"../NetflixPlus/episodes.css?v={version}\">");
        tags.Append($"<script defer src=\"../NetflixPlus/episodes.js?v={version}\"></script>");
        tags.Append($"<script defer src=\"../{Marker}?v={version}\"></script>");

        var patched = Encoding.UTF8.GetBytes(html.Insert(headEnd, tags.ToString()));

        context.Response.Headers.Remove("ETag");
        context.Response.Headers.Remove("Last-Modified");
        context.Response.Headers.CacheControl = "no-cache";
        context.Response.ContentLength = patched.Length;

        await originalBody.WriteAsync(patched);
    }

    private static async Task<bool> TryServeBrandAsync(HttpContext context)
    {
        if (!HttpMethods.IsGet(context.Request.Method))
        {
            return false;
        }

        const string prefix = "/web/assets/img/";
        var path = context.Request.Path.Value ?? string.Empty;
        if (!path.StartsWith(prefix, StringComparison.OrdinalIgnoreCase))
        {
            return false;
        }

        if (!BrandAssets.TryGetValue(path.Substring(prefix.Length), out var resource))
        {
            return false;
        }

        var data = BrandResources.Read(resource);
        if (data is null)
        {
            return false;
        }

        context.Response.StatusCode = StatusCodes.Status200OK;
        context.Response.ContentType = "image/png";
        context.Response.Headers.CacheControl = "public, max-age=86400";
        context.Response.ContentLength = data.Length;
        await context.Response.Body.WriteAsync(data);
        return true;
    }

    private static bool IsIndexRequest(HttpRequest request)
    {
        if (!HttpMethods.IsGet(request.Method))
        {
            return false;
        }

        var path = request.Path.Value ?? string.Empty;
        return path.Equals("/web", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/web/", StringComparison.OrdinalIgnoreCase)
            || path.Equals("/web/index.html", StringComparison.OrdinalIgnoreCase);
    }
}
