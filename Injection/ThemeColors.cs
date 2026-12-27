using System;
using System.Text;
using System.Text.RegularExpressions;

namespace Jellyfin.Plugin.NetflixPlus.Injection;

/// <summary>
/// A partir de un color base genera TODAS las variables de ElegantFin (fondos, bordes y acentos),
/// con !important para que ganen aunque haya otro CSS cargado después.
/// </summary>
public static class ThemeColors
{
    private static readonly Regex HexColor = new("^#[0-9a-fA-F]{6}$", RegexOptions.Compiled);

    public static string BuildStyle(string? hex)
    {
        if (string.IsNullOrWhiteSpace(hex) || !HexColor.IsMatch(hex))
        {
            return string.Empty;
        }

        var r = Convert.ToInt32(hex.Substring(1, 2), 16);
        var g = Convert.ToInt32(hex.Substring(3, 2), 16);
        var b = Convert.ToInt32(hex.Substring(5, 2), 16);
        ToHsl(r, g, b, out var h, out var s, out var l);
        var neutral = s < 0.12;
        var accentS = neutral ? 0 : Math.Clamp(s * 1.6, 0.45, 0.75);

        var vars = new StringBuilder();

        void Add(string name, string value) => vars.Append("--" + name + ":" + value + " !important;");

        // Fondos
        Add("lighterGradientPoint", hex);
        Add("lighterGradientPointAlpha", Rgba(Scale(r, 1), Scale(g, 1), Scale(b, 1), ".85"));
        Add("gradientPointAlpha", Rgba(Scale(r, 1), Scale(g, 1), Scale(b, 1), ".3"));
        Add("darkerGradientPoint", Hex(Scale(r, 0.62), Scale(g, 0.62), Scale(b, 0.62)));
        Add("darkerGradientPointAlpha", Rgba(Scale(r, 0.62), Scale(g, 0.62), Scale(b, 0.62), ".85"));
        Add("nfx-dark-rgb", Scale(r, 0.62) + "," + Scale(g, 0.62) + "," + Scale(b, 0.62));
        Add("nfx-header-rgb", Scale(r, 1.05) + "," + Scale(g, 1.05) + "," + Scale(b, 1.05));
        Add("drawerColor", Rgba(Scale(r, 1.05), Scale(g, 1.05), Scale(b, 1.05), ".9"));
        Add("headerColor", Rgba(Scale(r, 1.05), Scale(g, 1.05), Scale(b, 1.05), ".8"));
        Add("headerColorGradient", "linear-gradient(180deg," + Rgba(Scale(r, 1.05), Scale(g, 1.05), Scale(b, 1.05), ".95") + " 30%,55%,transparent 90%)");
        Add("headerColorGradientAlt", "linear-gradient(180deg," + Hex(Scale(r, 1.05), Scale(g, 1.05), Scale(b, 1.05)) + ",70%,transparent)");

        // Bordes y superficies con el mismo tono
        Add("borderColor", Hsl(h, s * 0.45, 0.33));
        Add("darkerBorderColor", Hsl(h, s * 0.45, 0.22));
        Add("selectorBackgroundColor", Hsl(h, s * 0.5, 0.28));
        Add("selectorBackgroundColorAlpha", HslA(h, s * 0.5, 0.28, ".5"));
        Add("tableBodyColor", Hsl(h, s * 0.5, 0.15));
        Add("nfx-icon-bg", Hsl(h, s * 0.6, 0.24));
        Add("nfx-muted", Hsl(h, s * 0.35, 0.55));

        // Acentos (botones, selección, casillas, enfoque): siguen el tono elegido
        var active = neutral ? Hsl(h, 0, 0.78) : Hsl(h, accentS, 0.62);
        Add("activeColor", active);
        Add("activeColorAlpha", neutral ? HslA(h, 0, 0.78, ".9") : HslA(h, accentS, 0.62, ".9"));
        Add("uiAccentColor", neutral ? Hsl(h, 0, 0.7) : Hsl(h, accentS, 0.6));
        Add("btnSubmitColor", neutral ? Hsl(h, 0, 0.32) : Hsl(h, accentS, 0.38));
        Add("btnSubmitBorderColor", neutral ? Hsl(h, 0, 0.55) : Hsl(h, accentS, 0.58));
        Add("checkboxCheckedBgColor", neutral ? Hsl(h, 0, 0.45) : Hsl(h, accentS, 0.5));
        Add("highlightOutlineColor", neutral ? Hsl(h, 0, 0.7) : Hsl(h, accentS, 0.55));

        return "<style id=\"nfx-bg\">:root{" + vars + "}</style>";
    }

    private static int Scale(int v, double f) => Math.Min(255, (int)Math.Round(v * f));

    private static string Hex(int r, int g, int b) =>
        "#" + r.ToString("x2") + g.ToString("x2") + b.ToString("x2");

    private static string Rgba(int r, int g, int b, string a) => "rgba(" + r + "," + g + "," + b + "," + a + ")";

    private static string Hsl(double h, double s, double l)
    {
        var (r, g, b) = FromHsl(h, s, l);
        return Hex(r, g, b);
    }

    private static string HslA(double h, double s, double l, string a)
    {
        var (r, g, b) = FromHsl(h, s, l);
        return Rgba(r, g, b, a);
    }

    private static void ToHsl(int r, int g, int b, out double h, out double s, out double l)
    {
        double rf = r / 255.0, gf = g / 255.0, bf = b / 255.0;
        var max = Math.Max(rf, Math.Max(gf, bf));
        var min = Math.Min(rf, Math.Min(gf, bf));
        l = (max + min) / 2;
        var d = max - min;
        if (d < 1e-9)
        {
            h = 0;
            s = 0;
            return;
        }

        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        if (max == rf)
        {
            h = ((gf - bf) / d) + (gf < bf ? 6 : 0);
        }
        else if (max == gf)
        {
            h = ((bf - rf) / d) + 2;
        }
        else
        {
            h = ((rf - gf) / d) + 4;
        }

        h *= 60;
    }

    private static (int R, int G, int B) FromHsl(double h, double s, double l)
    {
        s = Math.Clamp(s, 0, 1);
        l = Math.Clamp(l, 0, 1);
        h = ((h % 360) + 360) % 360;
        var c = (1 - Math.Abs((2 * l) - 1)) * s;
        var x = c * (1 - Math.Abs(((h / 60) % 2) - 1));
        var m = l - (c / 2);
        double r1, g1, b1;
        if (h < 60) { r1 = c; g1 = x; b1 = 0; }
        else if (h < 120) { r1 = x; g1 = c; b1 = 0; }
        else if (h < 180) { r1 = 0; g1 = c; b1 = x; }
        else if (h < 240) { r1 = 0; g1 = x; b1 = c; }
        else if (h < 300) { r1 = x; g1 = 0; b1 = c; }
        else { r1 = c; g1 = 0; b1 = x; }

        return (
            Math.Clamp((int)Math.Round((r1 + m) * 255), 0, 255),
            Math.Clamp((int)Math.Round((g1 + m) * 255), 0, 255),
            Math.Clamp((int)Math.Round((b1 + m) * 255), 0, 255));
    }
}
