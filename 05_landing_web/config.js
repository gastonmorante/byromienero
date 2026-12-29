/**
 * Configuración central — Campaña "Reseteo Enero" · By ROMI (Playa del Carmen)
 *
 * INSTRUCCIONES:
 * 1. Pega tu URL real de Inbound Webhook de GoHighLevel en GHL_WEBHOOK_URL.
 * 2. Pega tus IDs reales de Meta Pixel y TikTok Pixel cuando estén listos.
 * 3. No necesitas editar app.js ni index.html para activar el tracking o el webhook.
 */
window.BYROMI_CONFIG = {
  NOMBRE_MARCA: "By ROMI",
  CAMPANA: "Reseteo Enero",
  CIUDAD: "Playa del Carmen, Quintana Roo",

  // WhatsApp de ventas
  WHATSAPP_VENTAS: "+522711049733",
  WHATSAPP_LINK_BASE: "https://wa.me/522711049733",

  // GoHighLevel (GHL) Inbound Webhook
  // Ejemplo: "https://services.leadconnectorhq.com/hooks/TU_ID/webhook-trigger/TU_TOKEN"
  GHL_WEBHOOK_URL: "PENDIENTE",
  GHL_TAG: "reseteo-enero-byromi-pdc",

  // Píxeles de seguimiento (deja "PENDIENTE" mientras no estén configurados)
  META_PIXEL_ID: "PENDIENTE",
  TIKTOK_PIXEL_ID: "PENDIENTE",

  // Tiempo máximo de espera al enviar al Webhook antes de redirigir a WhatsApp (ms)
  WEBHOOK_TIMEOUT_MS: 2500
};
