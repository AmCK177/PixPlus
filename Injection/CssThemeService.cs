using System;
using System.IO;
using System.Threading;
using System.Threading.Tasks;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Controller.Configuration;
using MediaBrowser.Model.Branding;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace Jellyfin.Plugin.NetflixPlus.Injection;

public readonly record struct CssState(bool Enabled, bool Edited);

/// <summary>
/// Mantiene el "CSS personalizado" de Jellyfin igual al tema del plugin mientras el interruptor esté activo.
/// - Activado: reemplaza TODO el CSS personalizado (guarda antes una copia de seguridad).
/// - Si alguien edita ese CSS: marca el tema como desactivado y no vuelve a tocar nada.
/// - Desactivado desde el plugin: quita el CSS del plugin (si no fue modificado).
/// </summary>
public sealed class CssThemeService : IHostedService, IDisposable
{
    private readonly IServerConfigurationManager _config;
    private readonly ILogger<CssThemeService> _logger;
    private readonly object _gate = new();
    private Timer? _timer;

    public CssThemeService(IServerConfigurationManager config, ILogger<CssThemeService> logger)
    {
        _config = config;
        _logger = logger;
    }

    public Task StartAsync(CancellationToken cancellationToken)
    {
        Reconcile();
        _timer = new Timer(_ => Reconcile(), null, TimeSpan.FromSeconds(15), TimeSpan.FromSeconds(15));
        return Task.CompletedTask;
    }

    public Task StopAsync(CancellationToken cancellationToken)
    {
        _timer?.Change(Timeout.Infinite, 0);
        return Task.CompletedTask;
    }

    public void Dispose() => _timer?.Dispose();

    public CssState Reconcile()
    {
        lock (_gate)
        {
            var plugin = Plugin.Instance;
            if (plugin is null)
            {
                return default;
            }

            try
            {
                return ReconcileCore(plugin);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "PixPlus: no se pudo sincronizar el CSS personalizado");
                return new CssState(plugin.Configuration.EnableCssTheme, plugin.Configuration.CssEditedNotice);
            }
        }
    }

    private CssState ReconcileCore(Plugin plugin)
    {
        var cfg = plugin.Configuration;
        var branding = _config.GetConfiguration<BrandingOptions>("branding");
        var desired = ThemeCss.Css;
        var desiredHash = ThemeCss.Hash(desired);
        var currentHash = ThemeCss.Hash(branding.CustomCss);
        var changed = false;

        if (cfg.EnableCssTheme)
        {
            if (currentHash == desiredHash)
            {
                if (cfg.AppliedCssHash != desiredHash)
                {
                    cfg.AppliedCssHash = desiredHash;
                    changed = true;
                }
            }
            else if (string.IsNullOrEmpty(cfg.AppliedCssHash) || currentHash == cfg.AppliedCssHash)
            {
                // Primera vez, reactivación o actualización del plugin: se reemplaza TODO el CSS personalizado.
                if (currentHash != cfg.AppliedCssHash)
                {
                    Backup(plugin, branding.CustomCss);
                }

                branding.CustomCss = desired;
                _config.SaveConfiguration("branding", branding);
                cfg.AppliedCssHash = desiredHash;
                cfg.CssEditedNotice = false;
                changed = true;
                _logger.LogInformation("PixPlus: CSS personalizado reemplazado por el tema del plugin");
            }
            else
            {
                // El CSS ya no es el que puso el plugin: alguien lo editó.
                cfg.EnableCssTheme = false;
                cfg.CssEditedNotice = true;
                cfg.AppliedCssHash = string.Empty;
                changed = true;
                _logger.LogInformation("PixPlus: CSS personalizado editado; tema marcado como desactivado");
            }
        }
        else if (!string.IsNullOrEmpty(cfg.AppliedCssHash))
        {
            // Se desactivó desde el plugin: se quita nuestro CSS si sigue intacto.
            if (currentHash == cfg.AppliedCssHash || currentHash == desiredHash)
            {
                branding.CustomCss = string.Empty;
                _config.SaveConfiguration("branding", branding);
                _logger.LogInformation("PixPlus: tema CSS retirado del CSS personalizado");
            }

            cfg.AppliedCssHash = string.Empty;
            changed = true;
        }

        if (changed)
        {
            plugin.UpdateConfiguration(cfg);
        }

        return new CssState(cfg.EnableCssTheme, cfg.CssEditedNotice);
    }

    private void Backup(Plugin plugin, string? css)
    {
        if (string.IsNullOrWhiteSpace(css))
        {
            return;
        }

        try
        {
            var dir = Path.GetDirectoryName(plugin.ConfigurationFilePath);
            if (string.IsNullOrEmpty(dir))
            {
                return;
            }

            var file = Path.Combine(dir, "PixPlus-custom-css-backup-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".css");
            File.WriteAllText(file, css);
            _logger.LogInformation("PixPlus: copia del CSS personalizado anterior guardada en {File}", file);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "PixPlus: no se pudo guardar la copia del CSS personalizado");
        }
    }
}
