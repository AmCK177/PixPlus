using System;
using System.Security.Cryptography;
using System.Text;

namespace Jellyfin.Plugin.NetflixPlus.Injection;

/// <summary>El CSS completo que el plugin coloca en el CSS personalizado de Jellyfin.</summary>
public static class ThemeCss
{
    private static readonly Lazy<string> Bundle = new(Build);

    public static string Css => Bundle.Value;

    public static string Normalize(string? css) =>
        (css ?? string.Empty).Replace("\r\n", "\n").Replace('\r', '\n').Trim();

    public static string Hash(string? css) =>
        Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(Normalize(css))));

    private static string Build()
    {
        var sb = new StringBuilder();
        sb.Append("/* PixPlus: CSS administrado por el plugin (ElegantFin + Bubble Menu). Si lo editas, el plugin marcara el tema como desactivado. */\n");
        foreach (var name in new[] { "elegantfin.css", "bubble-menu.css", "theme.css" })
        {
            var data = BrandResources.Read(name);
            if (data is null)
            {
                continue;
            }

            sb.Append(Encoding.UTF8.GetString(data).Replace("\r\n", "\n").TrimEnd()).Append('\n');
        }

        return sb.ToString();
    }
}
