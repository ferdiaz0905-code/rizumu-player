# Ingeniería inversa · <Spotify Web Player>

> Historia H1.1. Estudia el sitio con las DevTools del navegador (F12) y documenta al menos
> 10 hallazgos con capturas. Guarda las capturas en `docs/img/`.
>
> Reglas: se recrea la experiencia, no la marca. No descargues sus archivos; no recrees
> pantallas de inicio de sesión ni de pago.

## 1. Estructura (pestaña Elements)

<main>: existe un landmark principal, pero su aria-label se queda obsoleto tras la navegación del lado del cliente (sigue diciendo el nombre de la vista anterior).

<header>, <nav>, <article>: no se usan de forma consistente. La navegación se implementa con divs y buttons, y el contenido principal (tarjetas de álbumes, listas de pistas) se renderiza dentro de contenedores genéricos como div con data-testid.

El <title> del documento no cambia con la vista: siempre muestra el nombre de la pista en reproducción ([data-testid="entityTitle"]).

Layout:

Grid: el contenedor raíz usa display: grid para definir tres áreas: sidebar (columna izquierda), main (contenido central) y now-playing-bar (barra inferior fija).

Flexbox y Grid anidado: las tarjetas de contenido usan grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)), y los carruseles horizontales usan overflow-x: auto con display: flex.

## 2. Sistema de diseño (pestaña Elements → Computed)

| Elemento | Valor |
| --- | --- |
| Color principal | #1ed760 (verde Spotify), usado en botones de reproducción y acentos. |
| Color de fondo | #121212 (casi negro), con superficies elevadas en #181818 y #282828. |
| Tipografía de títulos | SpotifyMixUITitle, 24px, peso 700 (bold). |
| Tipografía de texto | SpotifyMixUI, 16px, peso 400 (regular). |
| Tamaño base del texto | 16px |
| Espaciado típico | Rejilla de 4px: 4, 8, 12, 16, 24, 32, 48, 64, 96px. |
| Radio de bordes | Botones: 500px a 9999px (forma de píldora). Botón de play: 50% (círculo). Inputs: 500px. Tarjetas: 8px. |

## 3. Red (pestaña Network → Fetch/XHR)

- Peticiones al cargar:

GET /get_access_token?reason=transport&productType=web_player (obtiene el token de sesión).

POST a un endpoint unificado para cargar la vista actual (álbum, playlist, etc.). La operación específica se indica en el cuerpo de la petición, no en la URL.

Conexión WebSocket a wss://guc-dealer.spotify.com/ para el estado del reproductor en tiempo real (ping cada 30 s).

Formato de datos: JSON.
{
  "uri": "spotify:playlist:37i9dQZF1DXcBWIGoYBM5M",
  "name": "Today's Top Hits",
  "tracks": {
    "items": [
      {
        "track": {
          "uri": "spotify:track:...",
          "name": "Song Title",
          "artists": [{"name": "Artist Name"}],
          "album": {"images": [{"url": "..."}]}
        }
      }
    ]
  }
}

Al filtrar o buscar: Se dispara una petición GET (o POST según el contexto) al endpoint de búsqueda de la API interna (/search o similar), devolviendo un JSON con resultados de pistas, álbumes y artistas. La UI se actualiza sin recargar la página.

## 4. Estado (pestaña Application)

- URL:

La navegación es del lado del cliente. La URL cambia, pero no refleja de forma fiable la vista actual porque las vistas se cargan vía POST.

Se utilizan esquemas de URI como spotify:album:... o spotify:playlist:... para identificar recursos, que a veces aparecen en la URL o en los datos de la petición.

Cookies:

sp_dc y sp_key: cookies críticas de autenticación. Se establecen al iniciar sesión y se usan para generar los tokens de acceso.

localStorage:

Almacena el token de acceso (accessToken) para las llamadas a la API interna. Claves típicas: spotify_access_token, accessToken, sp_access_token.

Posiblemente guarda preferencias de UI (volumen, vista de biblioteca).

## 5. Rendimiento y accesibilidad (pestaña Lighthouse)

| Métrica | Sitio original | Mi versión |
| --- | --- | --- |
| Rendimiento | ~75–85 (depende de la conexión y del hardware) | Pendiente |
| Accesibilidad | ~70–80 (los landmarks y etiquetas ARIA son limitados) | Pendiente |
| Buenas prácticas | ~90 (HTTPS, sin errores de consola graves) | Pendiente |

## 6. Hallazgos

| # | Hallazgo | Captura |
| --- | --- | --- |
| 1 | El <title> de Spotify no cambia con la vista; siempre muestra la pista en reproducción. | !img/01-title-pista.png |
| 2 | El aria-label del <main> se queda obsoleto tras la navegación SPA. | img/02-main-aria-label.png |
| 3 | El layout principal usa CSS Grid para las tres áreas (sidebar, main, barra inferior). | img/03-grid-layout.png |
| 4 | La paleta de colores se basa en #121212 (fondo) y #1ed760 (acento verde). | img/04-paleta-colores.png |
| 5 | Los botones tienen forma de píldora (border-radius: 500px). | img/05-radio-pildora.png |
| 6 | La escala de espaciado sigue una rejilla de 4px. | img/06-espaciado-4px.png |
| 7 | Las vistas se cargan mediante un POST unificado; la operación se especifica en el body. | img/07-post-unificado.png |
| 8 | Se usa WebSocket (wss://guc-dealer.spotify.com/) para el estado del reproductor en tiempo real. | img/08-websocket.png |
| 9 | La sesión se mantiene con las cookies sp_dc y sp_key, y el token de acceso se guarda en localStorage. (En rizumu-player esto se elimina por completo al no haber login.) | img/09-cookies-spdc.png |
| 10 | La navegación SPA no actualiza fiablemente la URL, lo que impide compartir o recargar una vista concreta. (En rizumu-player esto se corrige con rutas en la URL.) | img/10-localstorage-token.png |
## 7. Tres mejoras que hice en mi versión (H1.3)

1.Eliminación total del flujo de autenticación: sin cookies sp_dc/sp_key, sin endpoint get_access_token y sin tokens en localStorage. La app arranca directamente en la vista de biblioteca, reduce la superficie de red y elimina la pantalla de login (que además está fuera del alcance de la tarea según las reglas). Esto mejora el rendimiento de carga y simplifica la gestión de estado a solo dos capas (URL + preferencias de UI).
2.Semántica y accesibilidad reales: usar <header>, <nav>, <main> y <article> de forma consistente, actualizar el aria-label del <main> en cada cambio de vista y un <title> dinámico que refleje la pantalla actual — corrigiendo tres fallos detectados en Spotify.
3.Estado en la URL y diseño tokenizado: rutas limpias y compartibles (/album/:id, /playlist/:id, /search?q=...) mediante history.pushState, y variables CSS en :root (--color-fondo, --color-acento, --espaciado-base, --radio-pildora) con una paleta propia (no la marca de Spotify) para mantener coherencia visual y respetar la regla de "recrear la experiencia, no la marca".
