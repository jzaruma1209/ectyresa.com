# Tareas del proyecto

_Última actualización: 2026-12-17_

Releer antes de numerar. No reutilizar IDs ni borrar historial.

## En curso
- **T-03** · Conectar productos destacados del inicio — criterio actualizado por el usuario el 2026-10-21: incluir productos activos en oferta o marcados como destacados, grupos de cuatro con relleno aleatorio real, tarjeta compartida compacta y animación conservada. Versión anterior b0c7251 subida; corrección local de selección validada con pruebas Node, ESLint y build; pendiente de publicación y comprobación visual.

## Pendientes
- **T-06** · Conectar el MCP del catálogo al bot de WhatsApp — prioridad: alta · registrada el 2026-12-17 (fase 1 de `AGENTE_ECTYRE_PLANO.md`). Criterio de finalización: copia de respaldo del flujo `Ectyre S.A. - WhatsApp Chatwoot Integration` (BgOV10GWR49ZInh5) antes de editar; nodo MCP Client conectado a `https://ectyre-mcp.vercel.app/mcp` con credencial Bearer; las 6 preguntas de prueba de `backend/apiectyre/mcp/HANDOFF_N8N.md` usan la herramienta esperada y el bot no inventa precios ni stock.
- **T-07** · Ficha única del cliente en Supabase — prioridad: alta · registrada el 2026-12-17 (fase 2). Criterio de finalización: tabla de clientes con el teléfono como clave que reúna conversaciones, compras, crédito y servicios; el bot la lee y la actualiza; el panel admin la muestra en Clientes Registrados. Decidir antes la fuente única del crédito (Sheets o Supabase).
- **T-08** · Encender cobranza y recordatorio de aceite con pocos clientes reales — prioridad: media · registrada el 2026-12-17 (fases 3 y 4). Hoy los interruptores `ajustes_avisos_credito` y `ajustes_avisos_aceite` están apagados. Criterio de finalización: avisos enviados a un grupo pequeño autorizado, con registro del resultado y medición de respuesta.
- **T-09** · Probar la publicación de historias en Facebook e Instagram — prioridad: media · registrada el 2026-12-17 (fase 5). El flujo `Ectyre - Historias Instagram y Facebook` (dv2JTxTT2TXpZZeJ) está inactivo y sin probar. Criterio de finalización: una historia real publicada desde la carpeta de Drive en ambas cuentas, con el flujo activado solo después.
- **T-10** · Ordenar n8n — prioridad: media · registrada el 2026-12-17. Criterio de finalización: flujos etiquetados por empresa (Ectyre, Cauralis, Precios Bajos); flujos `TEMP` y `PRUEBA` y versiones viejas archivados; averiguar a qué dashboard pertenece `Dashboard - Notificar WhatsApp`.
- **T-11** · Conectar el módulo Chatbot del panel admin a datos reales — prioridad: baja (depende de T-06 a T-08) · registrada el 2026-12-17 (fase 6). **Seguimiento de aceite** ya funciona (2026-12-21): lectura (`GET /api/v1/admin/chatbot/aceite`, flujo n8n `KiziYV1r8SDRaR7K`), fase 1 con interruptor apagado/prueba/real y tope diario (`PUT .../aceite/ajustes`, flujo `GJ36vqrLwF4lnoRt`, ya en producción) y fase 2 (sin commit aún): gestión de clientes y cambios desde el panel (`POST/PATCH /api/v1/admin/chatbot/aceite/clientes`, `.../clientes/estado`, `POST .../cambios`, `PATCH .../cambios/estado`; flujo n8n `kov6o4Jb3BfnpZaf` publicado). "Eliminar" = desactivar (cliente DADO_DE_BAJA, cambio CERRADO). Falta: fase 3 (botón "Enviar aviso ahora" con confirmación y registro en `avisos_aceite`). Créditos, modelo y conocimiento siguen vacíos.
- **T-04** · Porcentaje dinámico en la banda promocional de las tarjetas — prioridad: media · registrada el 2026-10-21 a pedido del usuario. Hoy la banda superior de las tarjetas (logo de marca con el descuento) es una imagen estática (`imagenPromocion` → `sash` en TireCard.jsx) con el porcentaje dibujado, que no coincide con el descuento real: Nankang muestra "-15%" en la imagen y -7% real ($75 → $70). Criterio de finalización: la banda muestra el porcentaje calculado del descuento real del producto (descuentoPorcentaje, o precio anterior frente a precio) y cambia al editarlo en el panel; sin descuento no muestra porcentaje; conserva el logo de marca y el diseño en tarjetas compactas y normales; ESLint y build correctos; verificado en el navegador.

Los pendientes del historial de septiembre necesitan revisión antes de incorporarse.

## Bloqueadas
Ninguna.

## Mejoras (ideas, no aprobadas)
- **M-01** · Publicar también en TikTok desde el agente — registrada el 2026-12-17. No existe flujo.

## Hechas
- **2026-12-17** · T-05 Módulo Chatbot en el panel admin — opción "Chatbot" en el menú con cuatro submódulos (Modelo IA, Créditos y pagos, Seguimiento de aceite, Base de conocimiento), solo estructura vacía. Evidencia: ESLint de los tres archivos y npm run build sin errores; no se vio en el navegador (el admin exige sesión); sin commit.
- **2026-10-16** · T-02 Habilitar logo y banner para todas las marcas — MarcasPanel.jsx muestra y envía imágenes al crear/editar cualquier tipo; mantiene obligatoriedad de llantas. Evidencia: npm run build y ESLint del componente sin errores; publicado en www.ectyre.com (Vercel dpl_B6L4C7Zsvd7et1mhaDXhEpErbw8L, READY), HTTP 200 y bundle verificado; no se verificó subida real a Cloudinary.
- **2026-10-16** · T-01 Inicializar memoria compartida ECTYRE — documentación e historial conservados, archivos de memoria y punteros creados. Evidencia: verificar-memoria.mjs terminó con código 0 en raíz, frontend y backend.

## Descartadas
Ninguna.
