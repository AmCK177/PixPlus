using System.Collections.Concurrent;
using System.IO;

namespace Jellyfin.Plugin.NetflixPlus.Injection;

/// <summary>Lee los logos incrustados en el plugin (con caché en memoria).</summary>
public static class BrandResources
{
    private static readonly ConcurrentDictionary<string, byte[]?> Cache = new();

    public static byte[]? Read(string fileName)
    {
        return Cache.GetOrAdd(fileName, static name =>
        {
            using var stream = typeof(Plugin).Assembly.GetManifestResourceStream(
                typeof(Plugin).Namespace + ".Web." + name);
            if (stream is null)
            {
                return null;
            }

            using var ms = new MemoryStream();
            stream.CopyTo(ms);
            return ms.ToArray();
        });
    }
}
