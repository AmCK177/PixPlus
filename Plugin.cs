using System;
using System.Collections.Generic;
using Jellyfin.Plugin.NetflixPlus.Configuration;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Common.Plugins;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Model.Serialization;

namespace Jellyfin.Plugin.NetflixPlus;

public class Plugin : BasePlugin<PluginConfiguration>, IHasWebPages
{
    public Plugin(IApplicationPaths applicationPaths, IXmlSerializer xmlSerializer)
        : base(applicationPaths, xmlSerializer)
    {
        Instance = this;
    }

    public static Plugin? Instance { get; private set; }

    public override string Name => "PixPlus";

    public override Guid Id => Guid.Parse("8494f18f-6903-4e0b-aec2-83411120fbd4");

    public override string Description =>
        "Tema oscuro, Media Bar aleatoria, panel de episodios y marca propia, todo en uno.";

    public IEnumerable<PluginPageInfo> GetPages()
    {
        yield return new PluginPageInfo
        {
            Name = "NetflixPlus",
            DisplayName = "PixPlus",
            EmbeddedResourcePath = GetType().Namespace + ".Configuration.configPage.html",
            EnableInMainMenu = true,
            MenuSection = "server",
            MenuIcon = "movie"
        };
    }
}
