/**
 * Lógica de conversión — By ROMI "Reseteo Enero" (Playa del Carmen)
 * - Carga segura de Meta Pixel y TikTok Pixel (solo cuando tienen ID real)
 * - Captura y persistencia de UTMs en campos ocultos
 * - Selección interactiva de paquetes (5 / 10 / 15 comidas)
 * - Envío POST JSON a GHL Webhook + disparo de evento Lead + redirección a WhatsApp
 * - Acordeón FAQ accesible
 */
(function () {
  "use strict";

  var CONFIG = window.BYROMI_CONFIG || {};
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content"];
  var EXTRA_TRACKING_KEYS = ["utm_term", "fbclid", "ttclid"];
  var STORAGE_PREFIX = "byromi_enero_";

  var PACKAGE_LABELS = {
    "5": "5 comidas (Arranque Semanal)",
    "10": "10 comidas (Semana Completa)",
    "15": "15 comidas (Reseteo Total Enero)"
  };

  function isConfigured(val) {
    return typeof val === "string" && val.trim() !== "" && val.trim().toUpperCase() !== "PENDIENTE";
  }

  function isValidHttpUrl(val) {
    if (!isConfigured(val)) return false;
    try {
      var parsed = new URL(val.trim());
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch (e) {
      return false;
    }
  }

  /* --------------------------------------------------------------------------
   * 1. Inicialización condicional de Meta Pixel y TikTok Pixel
   * ------------------------------------------------------------------------ */
  function initMetaPixel() {
    if (!isConfigured(CONFIG.META_PIXEL_ID)) return;
    var pixelId = CONFIG.META_PIXEL_ID.trim();
    if (window.fbq) return;

    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", pixelId);
    window.fbq("track", "PageView");
  }

  function initTikTokPixel() {
    if (!isConfigured(CONFIG.TIKTOK_PIXEL_ID)) return;
    var pixelId = CONFIG.TIKTOK_PIXEL_ID.trim();
    if (window.ttq) return;

    !(function (w, d, t) {
      w.TiktokAnalyticsObject = t;
      var ttq = (w[t] = w[t] || []);
      ttq.methods = [
        "page", "track", "identify", "instances", "debug", "on", "off",
        "once", "ready", "alias", "group", "enableCookie", "disableCookie"
      ];
      ttq.setAndDefer = function (obj, method) {
        obj[method] = function () {
          obj.push([method].concat(Array.prototype.slice.call(arguments, 0)));
        };
      };
      for (var i = 0; i < ttq.methods.length; i++) {
        ttq.setAndDefer(ttq, ttq.methods[i]);
      }
      ttq.instance = function (id) {
        var inst = ttq._i[id] || [];
        for (var j = 0; j < ttq.methods.length; j++) {
          ttq.setAndDefer(inst, ttq.methods[j]);
        }
        return inst;
      };
      ttq.load = function (id, opts) {
        var src = "https://analytics.tiktok.com/i18n/pixel/events.js";
        ttq._i = ttq._i || {};
        ttq._i[id] = [];
        ttq._i[id]._u = src;
        ttq._t = ttq._t || {};
        ttq._t[id] = +new Date();
        ttq._o = ttq._o || {};
        ttq._o[id] = opts || {};
        var script = d.createElement("script");
        script.type = "text/javascript";
        script.async = true;
        script.src = src + "?sdkid=" + id + "&lib=" + t;
        var first = d.getElementsByTagName("script")[0];
        first.parentNode.insertBefore(script, first);
      };
      ttq.load(pixelId);
      ttq.page();
    })(window, document, "ttq");
  }

  function fireLeadPixels(payload) {
    try {
      if (typeof window.fbq === "function") {
        window.fbq("track", "Lead", {
          content_name: "Reseteo Enero - " + payload.paquete + " comidas",
          content_category: "Meal Prep Playa del Carmen",
          city: "Playa del Carmen"
        });
      }
    } catch (e) {
      // No bloquear la conversión si el bloqueador de anuncios impide Meta Pixel
    }

    try {
      if (window.ttq && typeof window.ttq.track === "function") {
        window.ttq.track("SubmitForm", {
          content_name: "Reseteo Enero - " + payload.paquete + " comidas"
        });
        window.ttq.track("Lead", {
          content_name: "Reseteo Enero - " + payload.paquete + " comidas"
        });
      }
    } catch (e) {
      // No bloquear la conversión si el bloqueador de anuncios impide TikTok Pixel
    }
  }

  /* --------------------------------------------------------------------------
   * 2. Captura y persistencia de parámetros UTM
   * ------------------------------------------------------------------------ */
  function captureUtms() {
    var params = new URLSearchParams(window.location.search);
    var values = {};

    UTM_KEYS.concat(EXTRA_TRACKING_KEYS).forEach(function (key) {
      var fromUrl = params.get(key);
      var finalVal = "";
      if (fromUrl && fromUrl.trim() !== "") {
        finalVal = fromUrl.trim();
        try {
          sessionStorage.setItem(STORAGE_PREFIX + key, finalVal);
        } catch (e) {}
      } else {
        try {
          finalVal = sessionStorage.getItem(STORAGE_PREFIX + key) || "";
        } catch (e) {
          finalVal = "";
        }
      }
      values[key] = finalVal;
    });

    UTM_KEYS.forEach(function (key) {
      var input = document.getElementById(key);
      if (input) input.value = values[key];
    });

    return values;
  }

  /* --------------------------------------------------------------------------
   * 3. Selección de paquete (cards -> formulario)
   * ------------------------------------------------------------------------ */
  function setActivePackage(pkgValue, shouldScroll) {
    var value = String(pkgValue || "10");
    var select = document.getElementById("paquete");
    if (select) {
      select.value = value;
    }

    var pills = document.querySelectorAll("[data-package-pill]");
    pills.forEach(function (btn) {
      var isSelected = btn.getAttribute("data-package-pill") === value;
      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      if (isSelected) {
        btn.classList.add("bg-brand-olive", "text-brand-cream", "border-brand-olive", "shadow-sm");
        btn.classList.remove("bg-white", "text-brand-charcoal", "border-[#E8DFD3]");
      } else {
        btn.classList.remove("bg-brand-olive", "text-brand-cream", "border-brand-olive", "shadow-sm");
        btn.classList.add("bg-white", "text-brand-charcoal", "border-[#E8DFD3]");
      }
    });

    if (shouldScroll) {
      var section = document.getElementById("formulario-menu");
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      setTimeout(function () {
        var nameInput = document.getElementById("nombre");
        if (nameInput) nameInput.focus({ preventScroll: true });
      }, 450);
    }
  }

  function initPackageSelectors() {
    document.querySelectorAll("[data-select-package]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setActivePackage(btn.getAttribute("data-select-package"), true);
      });
    });

    document.querySelectorAll("[data-package-pill]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setActivePackage(btn.getAttribute("data-package-pill"), false);
      });
    });

    var select = document.getElementById("paquete");
    if (select) {
      select.addEventListener("change", function () {
        setActivePackage(select.value, false);
      });
    }

    // Valor inicial recomendado
    setActivePackage("10", false);
  }

  /* --------------------------------------------------------------------------
   * 4. Acordeón FAQ accesible
   * ------------------------------------------------------------------------ */
  function initFaqAccordion() {
    var triggers = document.querySelectorAll(".faq-trigger");
    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () {
        var expanded = trigger.getAttribute("aria-expanded") === "true";
        var panelId = trigger.getAttribute("aria-controls");
        var panel = document.getElementById(panelId);
        var icon = trigger.querySelector(".faq-icon");

        trigger.setAttribute("aria-expanded", expanded ? "false" : "true");
        if (panel) {
          panel.classList.toggle("hidden", expanded);
        }
        if (icon) {
          icon.classList.toggle("rotate-45", !expanded);
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 5. Webhook GHL + Redirección a WhatsApp
   * ------------------------------------------------------------------------ */
  function sendToGhlWebhook(payload) {
    var webhookUrl = CONFIG.GHL_WEBHOOK_URL;
    if (!isValidHttpUrl(webhookUrl)) {
      console.info("[By ROMI] GHL_WEBHOOK_URL pendiente. Payload listo para enviar:", payload);
      return Promise.resolve({ skipped: true });
    }

    var timeoutMs = typeof CONFIG.WEBHOOK_TIMEOUT_MS === "number" ? CONFIG.WEBHOOK_TIMEOUT_MS : 2500;

    var fetchPromise = fetch(webhookUrl.trim(), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true
    }).then(function (res) {
      return { ok: res.ok, status: res.status };
    }).catch(function (err) {
      console.warn("[By ROMI] No se pudo confirmar respuesta del webhook GHL:", err);
      return { ok: false, error: true };
    });

    var timeoutPromise = new Promise(function (resolve) {
      setTimeout(function () {
        resolve({ timedOut: true });
      }, timeoutMs);
    });

    return Promise.race([fetchPromise, timeoutPromise]);
  }

  function buildWhatsAppUrl(nombre, colonia, paquete) {
    var base = isConfigured(CONFIG.WHATSAPP_LINK_BASE)
      ? CONFIG.WHATSAPP_LINK_BASE.trim().replace(/\/+$/, "")
      : "https://wa.me/522711049733";

    var message =
      "Hola By ROMI, soy " + nombre +
      ". Vivo en " + colonia +
      ", Playa del Carmen y quiero ver el menú de enero para el paquete de " + paquete +
      " comidas.";

    return base + "?text=" + encodeURIComponent(message);
  }

  function showFormFeedback(type, htmlContent) {
    var box = document.getElementById("form-feedback");
    if (!box) return;
    box.classList.remove(
      "hidden",
      "bg-red-50", "border-red-200", "text-red-800",
      "bg-[#EEF4EF]", "border-brand-olive/30", "text-brand-charcoal"
    );
    if (type === "error") {
      box.classList.add("bg-red-50", "border-red-200", "text-red-800");
    } else {
      box.classList.add("bg-[#EEF4EF]", "border-brand-olive/30", "text-brand-charcoal");
    }
    box.innerHTML = htmlContent;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function initLeadForm(utms) {
    var form = document.getElementById("lead-form");
    if (!form) return;

    var submitBtn = document.getElementById("submit-btn");
    var submitText = document.getElementById("submit-btn-text");
    var originalBtnText = submitText ? submitText.textContent : "Ver menú en WhatsApp";

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var nombre = (document.getElementById("nombre").value || "").trim();
      var whatsappRaw = (document.getElementById("whatsapp").value || "").trim();
      var whatsappDigits = whatsappRaw.replace(/\D/g, "");
      var colonia = (document.getElementById("colonia").value || "").trim();
      var paquete = (document.getElementById("paquete").value || "").trim();

      if (nombre.length < 2) {
        showFormFeedback("error", "Por favor ingresa tu nombre para personalizar tu menú.");
        document.getElementById("nombre").focus();
        return;
      }
      if (whatsappDigits.length < 10) {
        showFormFeedback("error", "Por favor ingresa un número de WhatsApp válido de al menos 10 dígitos.");
        document.getElementById("whatsapp").focus();
        return;
      }
      if (colonia.length < 2) {
        showFormFeedback("error", "Por favor indica tu colonia en Playa del Carmen para validar la cobertura de entrega.");
        document.getElementById("colonia").focus();
        return;
      }
      if (!PACKAGE_LABELS[paquete]) {
        showFormFeedback("error", "Por favor selecciona el paquete de comidas que te interesa (5, 10 o 15).");
        document.getElementById("paquete").focus();
        return;
      }

      var currentUtms = Object.assign({}, utms);
      UTM_KEYS.forEach(function (key) {
        var el = document.getElementById(key);
        if (el && el.value) currentUtms[key] = el.value.trim();
      });

      var tag = isConfigured(CONFIG.GHL_TAG) ? CONFIG.GHL_TAG.trim() : "reseteo-enero-byromi-pdc";
      var payload = {
        nombre: nombre,
        whatsapp: whatsappRaw,
        whatsapp_digits: whatsappDigits,
        colonia: colonia,
        ciudad: "Playa del Carmen, Quintana Roo",
        paquete: paquete,
        paquete_label: PACKAGE_LABELS[paquete],
        tag: tag,
        tags: [tag],
        campana: CONFIG.CAMPANA || "Reseteo Enero",
        marca: CONFIG.NOMBRE_MARCA || "By ROMI",
        utm_source: currentUtms.utm_source || "",
        utm_medium: currentUtms.utm_medium || "",
        utm_campaign: currentUtms.utm_campaign || "",
        utm_content: currentUtms.utm_content || "",
        utm_term: currentUtms.utm_term || "",
        fbclid: currentUtms.fbclid || "",
        ttclid: currentUtms.ttclid || "",
        page_url: window.location.href,
        submitted_at: new Date().toISOString()
      };

      if (submitBtn) submitBtn.disabled = true;
      if (submitText) submitText.textContent = "Abriendo WhatsApp con tu menú…";

      var whatsappUrl = buildWhatsAppUrl(nombre, colonia, paquete);

      // Disparar evento Lead en píxeles configurados
      fireLeadPixels(payload);

      // Enviar POST JSON a GHL y luego redirigir a WhatsApp
      sendToGhlWebhook(payload).finally(function () {
        showFormFeedback(
          "success",
          "<p class='font-semibold text-brand-olive'>¡Listo, " + escapeHtml(nombre) + "! Te estamos redirigiendo a WhatsApp.</p>" +
          "<p class='mt-1 text-sm'>Si no se abrió automáticamente, toca el botón:</p>" +
          "<a href='" + whatsappUrl + "' target='_blank' rel='noopener noreferrer' " +
          "class='mt-3 inline-flex w-full items-center justify-center rounded-xl bg-brand-olive px-4 py-2.5 text-sm font-semibold text-brand-cream shadow-sm hover:opacity-95'>" +
          "Abrir WhatsApp de By ROMI →</a>"
        );

        if (submitBtn) submitBtn.disabled = false;
        if (submitText) submitText.textContent = originalBtnText;

        window.location.href = whatsappUrl;
      });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initMetaPixel();
    initTikTokPixel();
    var utms = captureUtms();
    initPackageSelectors();
    initFaqAccordion();
    initLeadForm(utms);
  });
})();
