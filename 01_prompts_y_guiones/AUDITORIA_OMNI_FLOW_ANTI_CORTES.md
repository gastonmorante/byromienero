# Auditoría Forense Omni Flow — Reporte Anti-Cortes (By ROMI · Reseteo Enero)

**Fecha:** 29 de diciembre de 2026  
**Archivos auditados:** `02_video_omni_flow/v1_escena1.mp4` – `v1_escena5.mp4` (`4.011 s` c/u, `1080×1920`, `24 fps`)

---

## 1. Hallazgos exactos por escena (Voz + Texto incrustado)

| Escena | Duración orig. | Última señal de voz | Margen final | Problema de voz | Problema de texto incrustado |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `v1_escena1.mp4` | `4.011 s` | `4.000 s` | `0.011 s` | ❌ **Cortada a mitad de frase:** *«…bajar de peso **este**»* (corta «año/enero») | ⚠️ `"La meta de cada enero… 😅"` invade margen superior (`< 250 px`) |
| `v1_escena2.mp4` | `4.011 s` | `3.938 s` | `0.072 s` | ⚠️ Cierre justo pero **frase completa** (*«¿quién tiene tiempo de cocinar sano?»*) | ⚠️ `"El problema no eres tú…"` cerca del margen superior |
| `v1_escena3.mp4` | `4.011 s` | `3.936 s` | `0.075 s` | ⚠️ Cierre justo pero **frase completa** (*«comida diaria congelada y empacada al vacío.»*) | ❌ `"Descongela → Calienta → Come"` invade zona de peligro inferior (`> 1540 px`) |
| `v1_escena4.mp4` | `4.011 s` | `4.000 s` | `0.011 s` | ❌ **Cortada a mitad de palabra:** *«Cada platillo está **súper**»* | ⚠️ `"Avalado por nutriólogo ✅"` correcto pero incrustado |
| `v1_escena5.mp4` | `4.011 s` | `4.000 s` | `0.011 s` | ❌ **Cortada a mitad de palabra:** *«Pide tu **paque…**»* | ❌ `"Pide tu menú por WhatsApp 👇"` invade zona de peligro inferior (`> 1540 px`) |

**Causa raíz:** Los clips fueron generados en `4.0 s` con guiones demasiado largos para esa duración + texto incrustado dentro de la IA (que siempre termina chocando con zonas seguras de Reels/TikTok).

---

## 2. Qué se reparó automáticamente ahora mismo en disco

1. **`07_exports_finales/ByROMI_Enero_Video1_UGC_25s.mp4` (rescate de voz sin cortes — `23.00 s`):**
   Se recortó cada escena exactamente en la pausa natural **antes** de la sílaba truncada, con *micro-fades* de audio (`20 ms` entrada / `40 ms` salida) para cero clics:
   - `v1_escena1.mp4`: `0.00 s → 3.74 s` → *«Seamos honestos. Todos nos propusimos bajar de peso.»*
   - `v1_escena2.mp4`: `0.00 s → 3.96 s` → *«Pero entre el trabajo y el cansancio, ¿quién tiene tiempo de cocinar sano?»*
   - `v1_escena3.mp4`: `0.00 s → 3.96 s` → *«Por eso esto me salvó enero: comida diaria congelada y empacada al vacío.»*
   - `v1_escena4.mp4`: `0.00 s → 2.75 s` → *«Lo mejor es que no es comida aburrida de dieta.»*
   - `v1_escena5.mp4`: `0.00 s → 3.42 s` → *«Este año sí cumple tu meta sin vivir en la cocina.»*
   - **Cierre animado By ROMI (`17.83 s → 23.00 s`):** pastilla crema `#FAF6F0` (92%) + logo oficial animado + CTA de WhatsApp + música subiendo de `-20 dB` a `-10 dB`.
   - También se actualizó `03_audio_vo_sfx_musica/vo_video1_ugc_25s.wav` con el track limpio sin cortes.

2. **`07_exports_finales/ByROMI_Enero_Video2_Directo_15s.mp4` (ajuste de encuadre):**
   En la escena de las bolsas reales (`2.5 s – 5.0 s`, `foto_01.jpg`), se reencuadró el *crop* vertical para que la etiqueta real de **By ROMI** quede **completamente libre** arriba de la tarjeta crema sin taparse.

---

## 3. Regenerar clips 100% sin texto en Omni Flow (Prompts v2.0 Anti-Cortes)

Como **Omni Flow no cuenta con API/MCP conectada** para regenerar clips en la nube de forma remota, se actualizó [prompts_omni_flow.json](file:///C:/Proyectos/Campana_Enero_ByROMI_PDC/01_prompts_y_guiones/prompts_omni_flow.json) a la versión **`2.0-anti-cortes`** con **dos modos listos para copiar y pegar**:

- **`prompt_silent_pro` (Recomendado — 0% riesgo de cortes):** clips de **5 s**, solo actuación + ambiente natural de cocina, **sin diálogo, sin texto, sin emojis**, con `0.5 s` de aire al inicio y `0.7 s` al final. La voz y subtítulos se montan limpios en Premiere Pro.
- **`prompt_with_native_vo_safe` (Si prefieres voz nativa en Omni Flow):** cada línea en español está limitada a **≤ 9 palabras** (~`3.4 s` máx. dentro de un clip de `5 s`), con orden explícita de empezar en `0.3 s`, terminar antes de `3.7 s` y sostener silencio natural hasta `5.0 s` — **nunca** cortar la última palabra y **nunca** incrustar texto o emojis.

En cuanto deposites los nuevos clips en `02_video_omni_flow/`, se puede re-ensamblar todo en segundos.
