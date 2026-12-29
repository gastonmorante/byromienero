# Configuración de Workflow en GoHighLevel (GHL) y Despliegue Web

**Proyecto:** Campaña "Reseteo Enero" — **By ROMI** (Playa del Carmen)  
**Tag oficial de campaña:** `reseteo-enero-byromi-pdc`  
**Carpeta web lista para desplegar:** `C:\Proyectos\Campana_Enero_ByROMI_PDC\05_landing_web\`

---

## Parte 1 — Crear el Workflow con Inbound Webhook en GoHighLevel

1. Entra a tu subcuenta de **By ROMI** en GoHighLevel.
2. Ve a **Automation → Workflows → Create Workflow → Start from Scratch**.
3. Renombra el workflow como: **`By ROMI - Reseteo Enero PDC`**.
4. Haz clic en **Add New Trigger** → selecciona **Inbound Webhook**.
5. Copia la **Webhook URL** generada por GHL (tiene formato `https://services.leadconnectorhq.com/hooks/...`).
6. Abre [config.js](file:///C:/Proyectos/Campana_Enero_ByROMI_PDC/05_landing_web/config.js) y pega esa URL dentro de `GHL_WEBHOOK_URL`:
   ```js
   GHL_WEBHOOK_URL: "https://services.leadconnectorhq.com/hooks/TU_ID/webhook-trigger/TU_TOKEN",
   META_PIXEL_ID: "TU_META_PIXEL_ID",
   TIKTOK_PIXEL_ID: "TU_TIKTOK_PIXEL_ID",
   ```

---

## Parte 2 — Enviar payload de prueba para mapear campos en GHL

Antes de mapear variables en GHL, presiona **Fetch Sample Requests** en el trigger Inbound Webhook y ejecuta este comando desde Windows PowerShell (sustituye `TU_WEBHOOK_URL` por tu URL real):

```powershell
$webhookUrl = "TU_WEBHOOK_URL"
$body = @{
  nombre          = "Ana Prueba"
  whatsapp        = "+529841234567"
  whatsapp_digits = "529841234567"
  colonia         = "Playacar"
  ciudad          = "Playa del Carmen, Quintana Roo"
  paquete         = "10"
  paquete_label   = "10 comidas (Semana Completa)"
  tag             = "reseteo-enero-byromi-pdc"
  tags            = @("reseteo-enero-byromi-pdc")
  campana         = "Reseteo Enero"
  marca           = "By ROMI"
  utm_source      = "meta"
  utm_medium      = "paid_social"
  utm_campaign    = "reseteo_enero_pdc"
  utm_content     = "meta_v1_ugc"
  page_url        = "https://byromi.example.com/?utm_source=meta&utm_medium=paid_social&utm_campaign=reseteo_enero_pdc&utm_content=meta_v1_ugc"
  submitted_at    = (Get-Date).ToString("o")
} | ConvertTo-Json -Depth 3

Invoke-RestMethod -Uri $webhookUrl -Method Post -ContentType "application/json" -Body $body
```

Selecciona la petición recibida (`Mapping Reference`) y guarda el trigger.

---

## Parte 3 — Campos personalizados recomendados en GHL

Crea estos Custom Fields en **Settings → Custom Fields → Add Field** (Grupo: *Reseteo Enero By ROMI*):

| Nombre del campo | Tipo | Key sugerida | Valor del JSON |
| :--- | :--- | :--- | :--- |
| Colonia PDC | Single Line | `colonia_pdc` | `{{inboundWebhookRequest.colonia}}` |
| Paquete de interés | Single Line | `paquete_interes` | `{{inboundWebhookRequest.paquete_label}}` |
| UTM Source | Single Line | `utm_source` | `{{inboundWebhookRequest.utm_source}}` |
| UTM Medium | Single Line | `utm_medium` | `{{inboundWebhookRequest.utm_medium}}` |
| UTM Campaign | Single Line | `utm_campaign` | `{{inboundWebhookRequest.utm_campaign}}` |
| UTM Content | Single Line | `utm_content` | `{{inboundWebhookRequest.utm_content}}` |

---

## Parte 4 — Secuencia exacta de acciones en el Workflow

1. **Create/Update Contact**
   - `First Name`: `{{inboundWebhookRequest.nombre}}`
   - `Phone`: `{{inboundWebhookRequest.whatsapp}}`
   - `City`: `Playa del Carmen`
   - Custom Fields: mapea las 6 variables de la tabla anterior.
2. **Add Contact Tag**
   - Tag: **`reseteo-enero-byromi-pdc`**
3. **Create/Update Opportunity**
   - Pipeline: `Reseteo Enero`
   - Stage: `Lead Nuevo (Web -> WhatsApp)`
   - Opportunity Name: `{{inboundWebhookRequest.nombre}} — {{inboundWebhookRequest.paquete}} comidas ({{inboundWebhookRequest.colonia}})`
   - Opportunity Source: `{{inboundWebhookRequest.utm_source}} / {{inboundWebhookRequest.utm_content}}`
4. **Internal Notification** (Email / App GHL / SMS al equipo de ventas `+522711049733`):
   > Nuevo lead Reseteo Enero: `{{contact.first_name}}` | Tel: `{{contact.phone}}` | Colonia: `{{contact.colonia_pdc}}` | Paquete: `{{contact.paquete_interes}}` | Origen: `{{contact.utm_source}} / {{contact.utm_content}}`.
5. **Wait** → `15 minutes`.
6. **If / Else**: ¿El contacto ya respondió o cambió de etapa a *Menú Enviado* / *Cerrado*?
   - **SÍ:** Finalizar workflow.
   - **NO:** Enviar mensaje automático de seguimiento por WhatsApp/SMS:
     > "¡Hola {{contact.first_name}}! 😊 Soy del equipo de By ROMI. Vi que te interesó el paquete de {{contact.paquete_interes}} con entrega en {{contact.colonia_pdc}}, Playa del Carmen. ¿Te comparto el menú de esta semana para que reserves tu Reseteo de Enero?"
7. Publica el workflow (**Publish → Save**).

---

## Parte 5 — Despliegue rápido de `05_landing_web`

La carpeta `05_landing_web` es **100% estática y autónoma** (incluye `./assets/firma_ok-removebg-preview.png` y `./assets/landing_hero_16x9.png`).

- **Vercel:** Ejecuta `vercel` dentro de `05_landing_web` o sube la carpeta desde tu panel (Framework Preset: *Other*).
- **Render:** Crea un *Static Site*, apunta al repositorio con Publish Directory = `05_landing_web` (sin comando de build).
- **Hostinger:** Sube todo el contenido de `05_landing_web` (incluyendo la carpeta `assets/`) dentro de `public_html/`.
