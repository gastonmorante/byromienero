# Campaña "Reseteo Enero" — By ROMI (Playa del Carmen)

Ecosistema completo de la campaña **"Reseteo Enero"** (1 al 31 de enero) desarrollado para **By ROMI** por la agencia **NegocioUp**: comida diaria saludable de autor, congelada y empacada al vacío (supervisada y avalada por nutriólogo) con entregas a domicilio en **Playa del Carmen, Quintana Roo**.

## Estructura del Proyecto

| Carpeta / Archivo | Descripción |
| :--- | :--- |
| `project_config.json` | Variables maestras de marca, rutas, paleta (`#7D3816`, `#3A6B4C`, `#FAF6F0`, `#1F2937`), WhatsApp y auditoría de entorno. |
| `00_brand/` | Logo oficial (`firma_ok-removebg-preview.png`). |
| `01_prompts_y_guiones/` | `prompts_omni_flow.json`, `prompts_nano_banana3.json`, `guion_audio.md` y `prompt_google_stitch.md`. |
| `02_video_omni_flow/` | Depositar aquí los 8 clips 9:16 sin texto generados en Omni Flow (`v1_escena1–5.mp4`, `v2_escena1–3.mp4`). |
| `03_audio_vo_sfx_musica/` | Depositar aquí las voces en off, SFX ASMR y `musica_enero.mp3`. |
| `04_imagenes_nano_banana/` | Anuncios `ad_meta_4x5.png` (1080×1350), `ad_stories_9x16.png` y `landing_hero_16x9.png`. |
| `05_landing_web/` | Landing Page autónoma (HTML5 + Tailwind CSS + JS) lista para desplegar. |
| `06_premiere_project/` | Automatización ExtendScript (`build_byromi_enero.jsx`), especificación MCP (`timeline_cuts_spec.json`), `.srt`, gráficos `1080×1920` y preset de exportación. |
| `07_exports_finales/` | Kit de lanzamiento (`LAUNCH_KIT_BYROMI_ENERO.md`) y destino de los `.mp4` finales para Meta Ads y TikTok Ads. |

## Despliegue de la Landing Page (`05_landing_web/`)

La carpeta `05_landing_web/` es 100% estática y autónoma (incluye `assets/`):

- **Vercel:** Importa este repositorio y configura **Root Directory** = `05_landing_web` (Framework Preset: *Other*).
- **Render:** Crea un *Static Site*, **Publish Directory** = `05_landing_web` (sin build command).
- **Hostinger:** Sube todo el contenido de `05_landing_web/` dentro de `public_html/`.

## Configurar Webhook de GoHighLevel y Píxeles

Edita `05_landing_web/config.js` y reemplaza los valores `"PENDIENTE"`:

```js
GHL_WEBHOOK_URL: "https://services.leadconnectorhq.com/hooks/TU_ID/webhook-trigger/TU_TOKEN",
META_PIXEL_ID: "TU_META_PIXEL_ID",
TIKTOK_PIXEL_ID: "TU_TIKTOK_PIXEL_ID",
```

Consulta la guía paso a paso completa en `05_landing_web/ghl_workflow_setup.md`.

## Automatización en Adobe Premiere Pro (`06_premiere_project/`)

1. Deposita los clips en `02_video_omni_flow/` y los audios en `03_audio_vo_sfx_musica/`.
2. Ejecuta `06_premiere_project/build_byromi_enero.jsx` dentro de Adobe Premiere Pro (o sigue `06_premiere_project/README_PREMIERE_EXECUTION.md` para ejecución en vivo vía MCP Bridge).
3. Exporta ambas secuencias (`1080×1920`, `24 fps`, H.264 VBR 2-pass `12–15 Mbps`, AAC `320 kbps` `48 kHz`) hacia `07_exports_finales/`.
