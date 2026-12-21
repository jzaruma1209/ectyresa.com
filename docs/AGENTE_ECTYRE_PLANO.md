# Plano del agente de Ectyre

_Propuesta de 2026-12-17 (America/Guayaquil). **No es una decisión aprobada.** Estado de los flujos leído de n8n ese día por nombre y descripción; no se abrieron los nodos uno por uno._

## Idea central
Un solo **agente de Ectyre** (modelo + instrucciones + memoria del cliente) que usa **habilidades** (herramientas). Cada habilidad es algo que hoy ya existe como flujo de n8n o como API. El agente decide cuándo usarlas; las habilidades hacen el trabajo.

Referencias consultadas: Anthropic, *Building effective agents* (flujos fijos vs agentes; empezar simple); Salesforce, *Agentic patterns* (acciones agrupadas por temas, reutilizando flujos y APIs existentes); Kommo y respond.io (el agente guarda lo que averigua en el registro del contacto); IBM y Oracle (inventario y operaciones son ERP, clientes son CRM).

## Mapa

```mermaid
flowchart TD
  CL([Cliente / Admin]) --> CAN[Canales: WhatsApp · Messenger · Chat web]
  CAN --> AG[AGENTE DE ECTYRE<br/>instrucciones + modelo + memoria del cliente]
  AG --> H1[Atención]
  AG --> H2[Cobranza]
  AG --> H3[Servicio]
  AG --> H4[Contenido]
  AG --> H5[Administración]
  H1 & H2 & H3 & H4 & H5 --> D[(Ficha única del cliente<br/>catálogo · crédito · servicios)]
  AG -. reglas .-> R{{Qué hace solo y qué pide aprobación}}
```

## Habilidades y flujos que ya existen

| Tema | Habilidad | Flujo o fuente actual | Estado (2026-12-17) |
|---|---|---|---|
| Atención | Responder WhatsApp | `Ectyre S.A. - WhatsApp Chatwoot Integration` (BgOV10GWR49ZInh5) | Activo |
| Atención | Responder Messenger | `Ectyre S.A. - Facebook Messenger AI Agent` (LfrbXwiMAw5HtMuT) | Activo |
| Atención | Consultar catálogo | Servidor MCP `backend/apiectyre/mcp` + búsqueda por medida en el bot | MCP responde; **no conectado al bot** |
| Atención | Pasar a asesor humano | Tarjeta de contacto + estado `open` en Chatwoot | Activo (dentro del bot) |
| Atención | Registrar mensajes | `Registro de mensajes` (YsFPoVI3llgrNS8u) | Activo |
| Cobranza | Consultar mis créditos | `Consulta de Créditos` (535Z6mCzw0nHnCs1) | Activo, solo lectura |
| Cobranza | Avisar cuota y atraso | `Avisos de Crédito` (FXtFXcCP4gvKIbO3) | Activo, **interruptor apagado** |
| Cobranza | Confirmar pago | `Confirmación de Pago` (nP6FyObtJkjof4Uj) | Activo, **interruptor apagado** |
| Servicio | Recordatorio de aceite | `Recordatorios de Cambio de Aceite` (WudjXKy8CMdCPuaF) | Activo, **interruptor apagado** |
| Servicio | Confirmar cambio de aceite | `Confirmación de Cambio de Aceite` (NALDnEbr9Gv9ucMA) | Activo, **interruptor apagado** |
| Servicio | Consultar mi aceite | `Consulta de Aceite` (LslYJGKvYG7acZvH) | Activo |
| Contenido | Publicar historias FB/IG | `Historias Instagram y Facebook` (dv2JTxTT2TXpZZeJ) | **Inactivo, sin probar** |
| Contenido | TikTok | — | No existe |
| Administración | Registrar venta, crédito, abono | `Modo Admin` (DTHAbdouvfqwDr4N) + `Libro Diario` (NOZ8HN4fEq9qm1aH) | Activo, solo 3 números |

## Datos (la base del agente)
- **Hoy están repartidos:** créditos y ventas en Google Sheets; conversaciones en Chatwoot y `mensajes_ectyre` (Supabase); conocimiento en `ectyre_knowledge_base`; clientes de la tienda en la base del backend.
- **Falta:** una **ficha única del cliente**, con el teléfono como clave, que reúna conversaciones, compras, crédito y servicios. Sin ella el agente no recuerda con quién habla.
- **Fuera del alcance (se conectan, no se integran):** tienda en línea y catálogo, inventario, facturación y contabilidad.

## Reglas del agente
- Los **avisos de dinero y recordatorios son flujos fijos**: el agente los dispara o los consulta, no los redacta ni decide el monto.
- **Solo lectura por defecto.** Escribir (ventas, abonos, publicaciones) requiere confirmación humana.
- Si una herramienta falla o no hay resultado: no inventar; ofrecer asesor.
- El modo admin sigue limitado a los números autorizados.

## Fases sugeridas (empezar simple)
1. **Atención:** conectar el MCP del catálogo al bot y probar con las preguntas de `backend/apiectyre/mcp/HANDOFF_N8N.md`.
2. **Ficha del cliente:** tabla en Supabase con el teléfono como clave; que el bot la lea y la actualice.
3. **Cobranza:** encender los avisos con pocos clientes reales y medir.
4. **Servicio:** encender el aceite con los mismos pocos clientes.
5. **Contenido:** probar la publicación de historias antes de activarla.
6. **Panel admin:** el módulo Chatbot (`components/admin/tabs/ChatbotTab.jsx`) refleja estos temas con datos reales.

## Orden en n8n (limpieza previa)
- Etiquetar por empresa (Ectyre, Cauralis, Precios Bajos); hoy comparten instancia sin etiquetas.
- Archivar los flujos `TEMP`, `PRUEBA` y las versiones viejas de Messenger y WhatsApp.

## Preguntas abiertas
- ¿A qué dashboard pertenece `Dashboard - Notificar WhatsApp` (2veN39l0kXd4RNAS)?
- ¿Una sola fuente de datos para crédito: Sheets o Supabase?
- ¿Se quiere el mismo motor para otros negocios (Cauralis, Precios Bajos) o solo Ectyre?
- ¿Qué significa "ARM" en la conversación del 2026-12-17? Pendiente de aclarar.
