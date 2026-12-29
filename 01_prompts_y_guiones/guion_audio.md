# Guion de Voz en Off y Diseño Sonoro — Campaña "Reseteo Enero" (By ROMI)

**Carpeta destino de todos los archivos de audio:**  
`C:\Proyectos\Campana_Enero_ByROMI_PDC\03_audio_vo_sfx_musica\`

**Dirección de Voz (ElevenLabs / Locución humana):**
- **Idioma / acento:** Español mexicano neutro (natural, cotidiano, sin tono de locutor de radio).
- **Perfil recomendado:** Voz femenina de 28–35 años, tono cálido, cercano, relajado y confiable (estilo amiga que te pasa un gran tip en Playa del Carmen).
- **Ritmo:** Conversacional y ágil en el hook (1.05x), cálido y pausado al cerrar con **By ROMI**.
- **Formato recomendado de exportación:** `.wav` mono o estéreo, `48 kHz`, `24-bit`, normalizado a `-14 LUFS` (picos en `-1.5 dBTP`).

---

## 1. Guion VO — Video 1 (UGC 25 segundos)
**Archivo esperado:** `vo_video1_ugc_25s.wav`  
**Secuencia Premiere:** `SEQ_ByROMI_Video1_UGC_25s` (1080×1920, 24 fps)

| Timecode | Escena | Locución (Español mexicano neutro) | Intención / Pausa |
| :--- | :--- | :--- | :--- |
| `00:00 – 00:05` | `v1_escena1.mp4` | *"¿Otra vez terminaste enero… sin cocinar y pidiendo lo mismo?"* | Cansancio empático, micro-pausa en puntos suspensivos |
| `00:05 – 00:10` | `v1_escena2.mp4` | *"Este mes yo hice el cambio fácil: abrir mi congelador."* | Alivio fresco y sonriente |
| `00:10 – 00:16` | `v1_escena3.mp4` | *"Comida real, empacada al vacío y lista en tres minutos en el microondas. Sin súper ni trastes."* | Ritmo dinámico, deja respirar los SFX ASMR |
| `00:16 – 00:20` | `v1_escena4.mp4` | *"Y no sabes lo rica que está… además avalada por nutriólogo."* | Satisfacción genuina después del bocado |
| `00:20 – 00:25` | `v1_escena5.mp4` + Logo Card | *"Haz tu reseteo de enero con **By ROMI**. Entregas en Playa del Carmen. ¡Pide tu menú hoy!"* | Cálido, claro, cierre comercial limpio |

**Texto corrido listo para copiar a TTS / ElevenLabs:**
> ¿Otra vez terminaste el día sin cocinar y pidiendo lo mismo? Este enero yo hice el cambio fácil: abrir mi congelador. Comida real, empacada al vacío y lista en tres minutos en el microondas. Sin súper ni trastes. Y no sabes lo rica que está… además avalada por nutriólogo. Haz tu reseteo de enero con By ROMI. Entregas en Playa del Carmen. ¡Pide tu menú hoy!

---

## 2. Guion VO — Video 2 (Respuesta Directa 15 segundos)
**Archivo esperado:** `vo_video2_directo_15s.wav`  
**Secuencia Premiere:** `SEQ_ByROMI_Video2_Directo_15s` (1080×1920, 24 fps)

| Timecode | Escena | Locución (Español mexicano neutro) | Intención / Pausa |
| :--- | :--- | :--- | :--- |
| `00:00 – 00:05` | `v2_escena1.mp4` | *"Baja los excesos de diciembre… sin cocinar ni un minuto."* | Directo, seguro, gancho inmediato |
| `00:05 – 00:10` | `v2_escena2.mp4` | *"Del congelador al plato en tres minutos. Comida saludable de autor, avalada por nutriólogo."* | Enérgico y apetitoso, acompaña el match-cut |
| `00:10 – 00:15` | `v2_escena3.mp4` + Logo Card | *"Paquetes semanales en Playa del Carmen con **By ROMI**. Manda WhatsApp y elige tu menú."* | CTA claro y contundente |

**Texto corrido listo para copiar a TTS / ElevenLabs:**
> Baja los excesos de diciembre sin cocinar ni un minuto. Del congelador al plato en tres minutos. Comida saludable de autor, avalada por nutriólogo. Paquetes semanales en Playa del Carmen con By ROMI. Manda WhatsApp y elige tu menú.

---

## 3. Lista de Activos de Audio Necesarios (`03_audio_vo_sfx_musica`)

| Archivo exacto | Tipo | Descripción / Especificaciones técnicas | Duración aprox. |
| :--- | :--- | :--- | :--- |
| `vo_video1_ugc_25s.wav` | Voz en off | Locución Video 1 UGC (`48 kHz`, `24-bit`) | `~24–25 s` |
| `vo_video2_directo_15s.wav` | Voz en off | Locución Video 2 Respuesta Directa (`48 kHz`, `24-bit`) | `~14–15 s` |
| `sfx_refri.wav` | SFX ASMR | Apertura suave de puerta de refrigerador/congelador con ligero sello magnético | `1.0 – 1.8 s` |
| `sfx_microondas_beep.wav` | SFX ASMR | Doble o triple *beep* limpio de microondas moderno | `0.8 – 1.2 s` |
| `sfx_tijeras.wav` | SFX ASMR | Corte nítido de tijeras abriendo bolsa plástica gruesa al vacío | `0.5 – 1.0 s` |
| `sfx_vapor.wav` | SFX ASMR | Siseo cálido y delicado de vapor al abrir y servir platillo caliente | `1.5 – 2.5 s` |
| `sfx_whoosh.wav` | SFX Transición | *Whoosh* aireado y suave para cortes dinámicos y entrada de logo card | `0.4 – 0.8 s` |
| `musica_enero.mp3` | Música de fondo | Pista instrumental moderna, fresca y cálida (indie-pop acústico / lo-fi limpio / marimba o guitarra suave costera), **sin letra**, `105–115 BPM`, ritmo positivo de "nuevo comienzo" | `≥ 30 s` (ideal `60–120 s` para recortar limpio) |

---

## 4. Guía de Sincronización y Mezcla para Adobe Premiere Pro (Fase 3)

### Mezcla base / Auto-Ducking
- **A1 (Voz en off):** `-3 dB` a `-1 dB` picos, diálogo principal al frente (`-14 LUFS` integrado).
- **A2 (`musica_enero.mp3`):** `-20 dB` mientras habla la voz en off; sube suavemente a `-10 dB` en el cierre de logo / cola final.
- **A3 / A4 (SFX):** `-10 dB` a `-6 dB` (nítidos y táctiles sin tapar la voz).

### Cue Sheet — Video 1 (`SEQ_ByROMI_Video1_UGC_25s`)
- `00:00.2` → `sfx_refri.wav` (A3): apertura de refri cansada.
- `00:05.0` → `sfx_whoosh.wav` (A4): transición a cambio positivo / congelador.
- `00:06.8` → `sfx_refri.wav` (A3, más corto/pitch +5%): apertura de cajón de congelador.
- `00:11.2` → `sfx_microondas_beep.wav` (A3): bolsa entra / termina ciclo.
- `00:13.0` → `sfx_tijeras.wav` (A3): corte limpio de bolsa al vacío.
- `00:14.2` → `sfx_vapor.wav` (A4): servido humeante en plato cerámico.
- `00:20.0` → `sfx_whoosh.wav` (A4): entrada de pastilla crema `#FAF6F0` (92%) + logo `By ROMI`.

### Cue Sheet — Video 2 (`SEQ_ByROMI_Video2_Directo_15s`)
- `00:04.8` → `sfx_whoosh.wav` (A4): entrada rápida hacia el match-cut de microondas.
- `00:05.5` → `sfx_microondas_beep.wav` (A3): justo al cerrar/abrir el match-cut.
- `00:06.6` → `sfx_vapor.wav` (A4): aparición del plato humeante.
- `00:10.0` → `sfx_whoosh.wav` (A4): entrada de pastilla crema `#FAF6F0` (92%) + logo `By ROMI` y subida musical a `-10 dB`.
