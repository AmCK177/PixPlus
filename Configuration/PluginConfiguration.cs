using MediaBrowser.Model.Plugins;

namespace Jellyfin.Plugin.NetflixPlus.Configuration;

public class PluginConfiguration : BasePluginConfiguration
{
    /// <summary>Interruptor del tema CSS (ElegantFin + Bubble Menu) gestionado en "CSS personalizado".</summary>
    public bool EnableCssTheme { get; set; } = true;

    /// <summary>True si el tema se desactivó solo porque alguien editó el CSS personalizado.</summary>
    public bool CssEditedNotice { get; set; }

    /// <summary>Huella del último CSS que aplicó el plugin (para detectar ediciones).</summary>
    public string AppliedCssHash { get; set; } = string.Empty;

    /// <summary>Color base del fondo (#rrggbb). Vacío = el original de ElegantFin.</summary>
    public string BackgroundColor { get; set; } = string.Empty;

    public bool EnableMediaBar { get; set; } = true;

    public int MediaBarIntervalSeconds { get; set; } = 9;

    /// <summary>Muestra el Top 10 del día (por género) debajo de "A continuación".</summary>
    public bool EnableTop10 { get; set; } = true;

    /// <summary>Base del Top 10: "community" (valoración de la comunidad) o "critics" (calificación de la crítica).</summary>
    public string Top10Source { get; set; } = "community";

    /// <summary>Cuántos Top 10 se muestran en total (el primero va debajo de "A continuación").</summary>
    public int Top10Count { get; set; } = 3;

    /// <summary>Cada cuántas filas de "Reciente en..." aparece un nuevo Top 10.</summary>
    public int Top10EveryLibraries { get; set; } = 3;

    /// <summary>Etiquetas "Nuevo" / "Nuevo episodio" sobre las tarjetas.</summary>
    public bool EnableNewBadges { get; set; } = true;

    /// <summary>Durante cuántos días un título cuenta como nuevo (1 a 30).</summary>
    public int NewBadgeDays { get; set; } = 7;






    /// <summary>Botones "Saltar intro" / "Siguiente episodio" en el reproductor.</summary>
    public bool EnableSkipButtons { get; set; } = true;

    /// <summary>Pantalla "¿Quién está viendo?" con estilo de perfiles.</summary>
    public bool EnableProfilesScreen { get; set; } = true;
}
