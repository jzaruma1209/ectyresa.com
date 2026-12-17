import { useEffect } from "react";

// Servidor de Chatwoot donde atiende el equipo (misma cuenta que WhatsApp).
const CHATWOOT_BASE_URL = "https://whatsapp.paulzaruma.com";

// websiteToken del canal "Sitio web" creado en Chatwoot. No es un secreto:
// viaja en el JavaScript público del sitio. Mientras esté vacío, el widget no se carga.
const CHATWOOT_WEBSITE_TOKEN = "G2efGsK4p5bx4H3BCVec3vky";

/**
 * Carga el widget de chat de Chatwoot (SDK oficial) solo si hay websiteToken.
 * Se posiciona a la izquierda para no tapar los botones flotantes de contacto (derecha).
 */
const ChatwootWidget = () => {
  useEffect(() => {
    if (!CHATWOOT_WEBSITE_TOKEN) return;
    // Evita cargar el SDK dos veces (StrictMode en desarrollo monta dos veces).
    if (document.getElementById("chatwoot-sdk")) return;

    window.chatwootSettings = {
      position: "left",
      type: "standard",
      hideMessageBubble: true,
      launcherTitle: "Chatea con nosotros",
    };

    const script = document.createElement("script");
    script.id = "chatwoot-sdk";
    script.src = `${CHATWOOT_BASE_URL}/packs/js/sdk.js`;
    script.async = true;
    script.onload = () => {
      window.chatwootSDK.run({
        websiteToken: CHATWOOT_WEBSITE_TOKEN,
        baseUrl: CHATWOOT_BASE_URL,
      });
    };
    document.body.appendChild(script);
  }, []);

  return null;
};

export default ChatwootWidget;
