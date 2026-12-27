# PixPlus 1.5 (plugin para Jellyfin 10.10)

Todo en uno, sin depender de File Transformation ni JavaScript Injector.

## Compilar (requiere el SDK de .NET)

    dotnet publish -c Release -o out

## Instalar

1. En Jellyfin, ve a **Panel de control → Complementos → Repositorios → Agregar repositorio**.
2. Nombre: `PixPlus`
3. URL: `https://raw.githubusercontent.com/AmCK177/PixPlus/main/manifest.json`
4. Guarda, ve a **Catálogo**, busca **PixPlus** e instálalo.
5. Reinicia Jellyfin y recarga la web con **Ctrl+F5**.
6. Si el tema no se ve, activa **Tema CSS** en los ajustes de PixPlus.

Compilar desde el código fuente solo es necesario para desarrolladores (requiere el SDK de .NET 8 o superior): `dotnet publish -c Release -o out`.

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
