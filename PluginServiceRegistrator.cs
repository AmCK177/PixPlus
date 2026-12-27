using Jellyfin.Plugin.NetflixPlus.Injection;
using MediaBrowser.Controller;
using MediaBrowser.Controller.Plugins;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;

namespace Jellyfin.Plugin.NetflixPlus;

public class PluginServiceRegistrator : IPluginServiceRegistrator
{
    public void RegisterServices(IServiceCollection serviceCollection, IServerApplicationHost applicationHost)
    {
        serviceCollection.AddSingleton<CssThemeService>();
        serviceCollection.AddHostedService(sp => sp.GetRequiredService<CssThemeService>());
        serviceCollection.AddSingleton<IStartupFilter, IndexInjectionStartupFilter>();
    }
}
