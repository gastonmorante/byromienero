# Guía de Ejecución en Adobe Premiere Pro — Fase 3 (By ROMI · Reseteo Enero)

Durante la ejecución de la Fase 3 se verificó que el bridge CEP de Premiere Pro no está activo (`PREMIERE_CONNECTOR_UNREACHABLE`) y las carpetas `02_video_omni_flow` y `03_audio_vo_sfx_musica` aún esperan los clips de Omni Flow y audio.  
Se generó el **paquete completo de automatización** en `C:\Proyectos\Campana_Enero_ByROMI_PDC\06_premiere_project\`, listo para correr en 1 clic:

---

## Archivos listos en `06_premiere_project/`

| Archivo | Función |
| :--- | :--- |
| [build_byromi_enero.jsx](file:///C:/Proyectos/Campana_Enero_ByROMI_PDC/06_premiere_project/build_byromi_enero.jsx) | Script ExtendScript (ES3 estricto) que crea `Campana_Enero_ByROMI.prproj`, arma bins, importa todo, monta las 2 secuencias `1080×1920 @ 24fps`, aplica Auto-Ducking, pastilla crema + logo animado y marcadores. |
| [timeline_cuts_spec.json](file:///C:/Proyectos/Campana_Enero_ByROMI_PDC/06_premiere_project/timeline_cuts_spec.json) | Especificación legible por máquina de cortes J/L, keyframes, pistas y estilo de subtítulos (para ejecución vía MCP en vivo). |
| [pastilla_crema_92_1080x1920.png](file:///C:/Proyectos/Campana_Enero_ByROMI_PDC/06_premiere_project/assets_graficos/pastilla_crema_92_1080x1920.png) | Pastilla redondeada crema `#FAF6F0` al **92% de opacidad** lista para V2 (cierre de 5 s). |
| [safe_zone_guide_1080x1920.png](file:///C:/Proyectos/Campana_Enero_ByROMI_PDC/06_premiere_project/assets_graficos/safe_zone_guide_1080x1920.png) | Guía visual de zonas seguras Meta/TikTok (250 px arriba, 380 px abajo, 120 px derecha). Se coloca silenciada en V4. |
| [SEQ_ByROMI_Video1_UGC_25s.srt](file:///C:/Proyectos/Campana_Enero_ByROMI_PDC/06_premiere_project/subtitulos/SEQ_ByROMI_Video1_UGC_25s.srt) | Subtítulos dinámicos cortos sincronizados para Video 1 (25 s). |
| [SEQ_ByROMI_Video2_Directo_15s.srt](file:///C:/Proyectos/Campana_Enero_ByROMI_PDC/06_premiere_project/subtitulos/SEQ_ByROMI_Video2_Directo_15s.srt) | Subtítulos dinámicos cortos sincronizados para Video 2 (15 s). |
| [export_settings_spec.json](file:///C:/Proyectos/Campana_Enero_ByROMI_PDC/06_premiere_project/presets/export_settings_spec.json) | Parámetros exactos de exportación H.264 VBR 2-pass (12–15 Mbps) / AAC 320 kbps 48 kHz. |

---

## Opción A — Ejecutar en vivo mediante MCP Bridge
1. Deposita tus clips en `02_video_omni_flow\` y tus audios en `03_audio_vo_sfx_musica\`.
2. Abre Adobe Premiere Pro → `Window > Extensions > MCP Bridge` → verifica que indique **`Running`**.
3. Avísame para ejecutar el ensamblaje completo en vivo usando `timeline_cuts_spec.json`.

## Opción B — Ejecutar `build_byromi_enero.jsx` en 1 clic
1. Deposita tus clips en `02_video_omni_flow\` y audios en `03_audio_vo_sfx_musica\`.
2. Abre Adobe Premiere Pro (o ExtendScript / VS Code ExtendScript Debugger apuntando a Premiere Pro).
3. Ejecuta [build_byromi_enero.jsx](file:///C:/Proyectos/Campana_Enero_ByROMI_PDC/06_premiere_project/build_byromi_enero.jsx).
4. Al terminar, arrastra cada `.srt` del bin `04_Subtitulos` a la pista de subtítulos (*Captions*) y aplica:
   - **Posición Y:** `1340 px` (siempre dentro de la zona segura de `safe_zone_guide_1080x1920.png`).
   - **Fuente:** `Plus Jakarta Sans Bold` (o `Montserrat Bold`), `62 px`.
   - **Color base:** `#FAF6F0` | **Palabras clave:** `#3A6B4C` | **Sombra suave:** `#1F2937` al 55%.
   - Activa momentáneamente **V4** para confirmar visualmente que ningún texto ni el logo invaden las bandas rojas, luego vuelve a ocultarla.

---

## Exportación final (`07_exports_finales\`)
Usa estos valores exactos (y opcionalmente guárdalos como `presets/ByROMI_H264_Vertical.epr` para exportación automática desde el script):
- **Formato:** `H.264 (.mp4)`
- **Resolución:** `1080 × 1920` (9:16, Square Pixels 1.0), `24 fps`, Progresivo
- **Bitrate:** `VBR, 2 pass` — Target `12 Mbps`, Max `15 Mbps` (High Profile, Level 4.2)
- **Audio:** `AAC`, `320 kbps`, `48 kHz`, Estéreo (`-14 LUFS`, pico `-1.5 dBTP`)
- **Nombres de salida:**
  - `C:\Proyectos\Campana_Enero_ByROMI_PDC\07_exports_finales\ByROMI_Enero_Video1_UGC_25s.mp4`
  - `C:\Proyectos\Campana_Enero_ByROMI_PDC\07_exports_finales\ByROMI_Enero_Video2_Directo_15s.mp4`
