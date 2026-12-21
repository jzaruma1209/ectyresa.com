# Estado actual

_Última actualización: 2026-12-17 (America/Guayaquil) · por: Claude Code_

## Estados (campañas de historias IG/FB) — 2026-12-21, sin publicar
- Panel: sección "Estados" (`EstadosTab.jsx`, `estados.service.js`). Backend: `estados.router.js`, `estados.services.js`, 2 modelos y migración `20261221000001`.
- n8n, creados e inactivos: `sW1t9YtbWqO17AEk` (fotos del Drive) y `lqaNyVgB78cPG8dz` (publica cada 5 min). Sin probar contra Drive ni Meta reales.
- Para publicar: 1) `backend/apiectyre/scripts/sql-campanas-estados.sql` en Neon; 2) commit y push de ambos repos; 3) publicar los 2 flujos; 4) pasar la campaña de los lunes al panel y apagar `FGOEnQDaFd746x8A` para no duplicar.

## Tarea activa
Definir el agente de Ectyre (modelo + habilidades) sobre los flujos de n8n que ya existen. Plano propuesto en `docs/AGENTE_ECTYRE_PLANO.md` (no es decisión aprobada). Siguiente paso concreto: T-06, conectar el MCP del catálogo al bot.

## Avance comprobado (2026-12-17)
- Panel admin: nueva opción "Chatbot" con 4 submódulos vacíos (`src/components/admin/tabs/ChatbotTab.jsx`, `AdminSidebar.jsx`, `AdminLayout.jsx`). ESLint y build correctos; sin ver en el navegador (requiere sesión). Sin commit.
- Mapa del agente leído de n8n (36 flujos): WhatsApp por Chatwoot y Messenger activos; crédito y aceite construidos pero con interruptor apagado; historias FB/IG inactivas y sin probar; el MCP del catálogo responde (health 200) pero no está conectado al bot.
- Conclusión de la conversación: el eje es la ficha única del cliente (hoy repartida en Sheets, Chatwoot, Supabase y la tienda) con un agente que usa habilidades. Inventario y contabilidad son ERP: se conectan, no se integran. Fuentes: IBM, Oracle, Anthropic, Salesforce, Kommo, respond.io.

## Estado Git
- Frontend sin commit: `docs/CURRENT.md`, `docs/TAREAS.md`, `docs/ARQUITECTURA.md`, `AdminLayout.jsx`, `AdminSidebar.jsx`, y nuevos `docs/AGENTE_ECTYRE_PLANO.md`, `ChatbotTab.jsx` y `docs/sesiones/2026-12-17.md`. Backend limpio.
- Producción SEO (Orden 04, 2026-10-27) publicada: backend 82dae70, frontend 8585e9c y 85ef985. Detalle: `docs/SEO_ORDEN_04_DESPLIEGUE.md`.

## Próxima acción
Elegir fase: T-06 (conectar catálogo al bot, alta) o T-07 (ficha única del cliente, alta). Aclarar con el usuario qué significa "ARM" y a qué dashboard pertenece `Dashboard - Notificar WhatsApp`.

## Pendientes de prioridad alta
- Propietario: cambiar la contraseña de `neondb_owner` en Neon (quedó expuesta) y actualizar `DATABASE_URL` en Vercel; respaldo de la BD de producción (pospuesto a propósito).
- Propietario: crear la propiedad GA4 y cargar `VITE_GA_MEASUREMENT_ID`; dar de alta Search Console y enviar el sitemap; Perfil de Empresa en Google.
- T-03 sigue en curso: publicar y comprobar visualmente. T-04 pendiente.
- Revisar: la ficha de producto muestra calificación fija 4.8 e "IVA incluido" mientras las tarjetas dicen "+ IVA".
- Confirmar que `credenciales admin.txt` (carpeta backend, fuera de los repos) no esté versionado.
