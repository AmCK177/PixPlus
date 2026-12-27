# PixPlus 1.5 (plugin para Jellyfin 10.10)

Todo en uno, sin depender de File Transformation ni JavaScript Injector.

## Compilar (requiere el SDK de .NET)

    dotnet publish -c Release -o out

## Instalar
1. Borra la carpeta anterior de `plugins` (`NetflixPlus_1.1.0.0` o `NetflixPlus_1.0.0.0`).
2. Crea `plugins/NetflixPlus_1.5.0.0/` y copia dentro `out/Jellyfin.Plugin.NetflixPlus.dll`.
3. Reinicia Jellyfin y recarga la web con Ctrl+F5.

## Incluye
- ElegantFin v26.06.06 (lscambo13, GPL-2.0) como base visual.
- Bubble Menu (CSS de AmCK177): menú lateral.
- Media Bar: aleatoria sobre toda la biblioteca, sin límite, con favoritos, información y reproducir.
- Panel de episodios dentro del reproductor (series), adaptable a PC y móvil.
- Botón "Géneros" en el inicio: filtra todo el contenido por género, como en Netflix.
- Ajustes: color de fondo con paleta y botón "Personalizar color" (Panel de control → Plugins → PixPlus).

## CSS personalizado
Al arrancar, el plugin REEMPLAZA todo el CSS de Panel de control → General → CSS personalizado
por su tema (ElegantFin + Bubble Menu). Antes guarda una copia del CSS anterior junto a su
configuración (archivo `PixPlus-custom-css-backup-*.css`).
- Interruptor del tema en Panel de control → Plugins → PixPlus (activado por defecto).
- Si editas ese CSS a mano, el plugin marca el tema como desactivado y no vuelve a tocarlo.
- Al activarlo de nuevo, reemplaza todo el CSS por el del plugin.
- Al desactivarlo, retira su CSS (si no fue modificado).

## Licencia y créditos
PixPlus © 2026 AmCK177, bajo GPL-2.0 (archivo `LICENSE`).
Créditos de terceros (ElegantFin de lscambo13, iconos Material Design, fuentes) en `THIRD_PARTY_NOTICES.md`.
