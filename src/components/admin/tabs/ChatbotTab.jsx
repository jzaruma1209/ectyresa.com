import { useEffect, useState } from "react";
import {
  Bot,
  Sparkles,
  Wallet,
  Droplets,
  BookOpen,
  Bell,
  FolderOpen,
  MessageSquare,
  CalendarClock,
  RefreshCw,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import adminService from "@/services/admin.service";
import { EstadosTab } from "./EstadosTab";

// Submódulos del chatbot. Cada uno es una etapa del bot de WhatsApp / web.
const SUBMODULES = [
  {
    id: "modelo",
    label: "Modelo IA (Anthropic)",
    icon: Sparkles,
    descripcion: "Modelo de Claude que responde a los clientes y su comportamiento.",
  },
  {
    id: "creditos",
    label: "Créditos y pagos",
    icon: Wallet,
    descripcion: "Recordatorios de cuotas, pagos pendientes y todo lo relacionado a crédito.",
  },
  {
    id: "aceite",
    label: "Seguimiento de aceite",
    icon: Droplets,
    descripcion: "Avisos de cambio de aceite: cuándo se envía la notificación y con qué mensaje.",
  },
  {
    id: "conocimiento",
    label: "Base de conocimiento",
    icon: BookOpen,
    descripcion: "Información de los archivos de Drive que el bot usa para responder.",
  },
  {
    id: "estados",
    label: "Estados",
    icon: CalendarClock,
    descripcion: "Campañas de historias de Instagram y Facebook con fotos del Drive.",
  },
];

/** Tarjeta vacía reutilizable: aún no hay datos conectados a este módulo. */
function EmptyState({ icon, title, text }) {
  const Icon = icon;
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border py-12 text-center">
      <Icon className="size-8 text-muted-foreground" />
      <p className="font-display text-sm font-semibold text-foreground">{title}</p>
      <p className="max-w-md text-xs text-muted-foreground">{text}</p>
    </div>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <section className="space-y-3 rounded-xl border border-border bg-card p-5 shadow-xs">
      <div>
        <h3 className="font-display text-base font-semibold text-foreground">{title}</h3>
        {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function ModeloPanel() {
  return (
    <div className="space-y-4">
      <Section
        title="Modelo y comportamiento"
        subtitle="Aquí se definirá el modelo de Anthropic y las instrucciones del bot."
      >
        <EmptyState
          icon={Sparkles}
          title="Sin conexión todavía"
          text="El bot vive en n8n (Ectyre S.A. - WhatsApp Chatwoot Integration). Falta definir cómo se guardarán y leerán sus ajustes desde este panel."
        />
      </Section>
      <Section title="Canales" subtitle="Dónde atiende el chatbot.">
        <ul className="grid gap-2 text-sm sm:grid-cols-2">
          <li className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-foreground">
            <MessageSquare className="size-4 text-primary" /> WhatsApp (vía Chatwoot)
          </li>
          <li className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-foreground">
            <MessageSquare className="size-4 text-primary" /> Chat del sitio web
          </li>
        </ul>
      </Section>
    </div>
  );
}

function CreditosPanel() {
  return (
    <Section
      title="Créditos y pagos"
      subtitle="Control de recordatorios de cobro y seguimiento de créditos por el chatbot."
    >
      <EmptyState
        icon={Bell}
        title="Sin recordatorios de crédito"
        text="Cuando se conecte, aquí se verán los créditos activos, las cuotas por vencer y los recordatorios enviados a cada cliente."
      />
    </Section>
  );
}

// Modos del interruptor de avisos de aceite (tabla ajustes_avisos_aceite en n8n)
const MODOS_AVISO = {
  apagado: {
    label: "Apagado",
    clase: "bg-rose-500/15 text-rose-400 border-rose-500/30",
    texto: "Solo simula: no se envía ningún mensaje a clientes.",
  },
  prueba: {
    label: "Prueba",
    clase: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    texto: "Los avisos se envían únicamente al número de prueba.",
  },
  real: {
    label: "Real",
    clase: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    texto: "Los avisos se envían a todos los clientes con cambio vigente.",
  },
};

const ESTADO_AVISO = {
  enviado: "text-emerald-400",
  fallo: "text-rose-400",
  otro: "text-amber-400",
};

/** Dato numérico con etiqueta. */
function Dato({ label, value, hint }) {
  return (
    <div className="rounded-lg border border-border px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="font-display text-2xl font-semibold text-foreground">{value}</p>
      {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

// Qué pasa al cambiar el interruptor: se muestra antes de confirmar
const CONFIRMACION_MODO = {
  real: "Los avisos se enviarán a TODOS los clientes con cambio vigente.",
  prueba: "Los avisos se enviarán únicamente al número de prueba.",
  apagado: "No se enviará ningún aviso a los clientes.",
};

/** Fecha y hora legibles en horario de Ecuador. */
function formatearFecha(iso) {
  if (!iso) return "Nunca";
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return fecha.toLocaleString("es-EC", {
    timeZone: "America/Guayaquil",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Interruptor de avisos (apagado / prueba / real) y tope diario.
 * Cambiar el modo pide confirmación. El padre lo remonta (key) cuando llegan datos nuevos.
 */
function AjustesAceite({ data, onGuardado }) {
  const [pendiente, setPendiente] = useState(null);
  const [tope, setTope] = useState(String(data.tope_diario));
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");

  const modoActual = MODOS_AVISO[data.modo] ? data.modo : "apagado";
  const topeNum = Number(tope);
  const topeValido = Number.isInteger(topeNum) && topeNum >= 1 && topeNum <= 200;
  const topeCambiado = topeValido && topeNum !== data.tope_diario;

  // Envía el cambio al backend (que lo pasa a n8n) y avisa al padre
  const guardar = async (modo, topeDiario, mensaje) => {
    setGuardando(true);
    setError("");
    try {
      await adminService.guardarAjustesAceite({ modo, tope_diario: topeDiario });
      setPendiente(null);
      onGuardado(mensaje);
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo guardar el cambio.");
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="space-y-3 rounded-lg border border-border px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-medium text-foreground">Avisos de aceite</span>
        <div className="flex gap-2">
          {Object.entries(MODOS_AVISO).map(([clave, modo]) => {
            const sinNumero = clave === "prueba" && !data.numero_prueba_configurado;
            const activo = clave === modoActual;
            return (
              <button
                key={clave}
                type="button"
                disabled={guardando || sinNumero}
                title={sinNumero ? "Falta configurar el número de prueba" : undefined}
                onClick={() => !activo && setPendiente(clave)}
                className={
                  "rounded-md border px-3 py-1 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 " +
                  (activo
                    ? modo.clase
                    : "cursor-pointer border-border text-muted-foreground hover:bg-muted hover:text-foreground")
                }
              >
                {modo.label}
              </button>
            );
          })}
        </div>
        <span className="text-sm text-muted-foreground">{MODOS_AVISO[modoActual].texto}</span>
      </div>

      {pendiente && (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2">
          <span className="text-sm text-amber-200">
            ¿Cambiar a <strong>{MODOS_AVISO[pendiente].label}</strong>? {CONFIRMACION_MODO[pendiente]}
          </span>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              disabled={guardando}
              onClick={() => setPendiente(null)}
              className="cursor-pointer rounded-md border border-border px-3 py-1 text-xs text-muted-foreground hover:bg-muted disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={guardando}
              onClick={() =>
                guardar(pendiente, data.tope_diario, `Interruptor cambiado a ${MODOS_AVISO[pendiente].label}.`)
              }
              className="cursor-pointer rounded-md bg-amber-500 px-3 py-1 font-display text-xs font-semibold text-black hover:bg-amber-400 disabled:cursor-wait disabled:opacity-60"
            >
              {guardando ? "Guardando…" : "Confirmar"}
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <label htmlFor="tope-diario-aceite" className="text-sm text-muted-foreground">
          Tope diario de avisos
        </label>
        <input
          id="tope-diario-aceite"
          type="number"
          min={1}
          max={200}
          value={tope}
          disabled={guardando}
          onChange={(e) => setTope(e.target.value)}
          className="w-24 rounded-md border border-border bg-transparent px-2 py-1 text-sm text-foreground"
        />
        <button
          type="button"
          disabled={guardando || !topeCambiado}
          onClick={() => guardar(modoActual, topeNum, `Tope diario cambiado a ${topeNum}.`)}
          className="cursor-pointer rounded-md border border-border px-3 py-1 text-xs text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
        >
          Guardar tope
        </button>
        {!topeValido && <span className="text-xs text-rose-400">Debe ser un entero entre 1 y 200.</span>}
      </div>

      {error && <p className="text-sm text-rose-400">{error}</p>}
    </div>
  );
}

/** Hook de acciones de gestión: controla "ocupado" y el error, y avisa al padre al terminar. */
function useAccionAceite(onHecho) {
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const ejecutar = async (fn, mensaje) => {
    setOcupado(true);
    setError("");
    try {
      const res = await fn();
      onHecho(typeof mensaje === "function" ? mensaje(res?.data ?? res) : mensaje);
      return true;
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo completar la acción.");
      return false;
    } finally {
      setOcupado(false);
    }
  };
  return { ocupado, error, ejecutar };
}

const CLASE_INPUT =
  "w-full rounded-md border border-border bg-transparent px-2 py-1 text-sm text-foreground disabled:opacity-50";
const CLASE_BOTON =
  "cursor-pointer rounded-md border border-border px-3 py-1 text-xs text-foreground hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40";
const CLASE_BOTON_PRIMARIO =
  "cursor-pointer rounded-md bg-primary px-3 py-1 font-display text-xs font-semibold text-primary-foreground hover:opacity-90 disabled:cursor-wait disabled:opacity-50";

function Campo({ id, label, children }) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

/** Formulario para registrar un cliente nuevo en el seguimiento de aceite. */
function AgregarCliente({ onHecho }) {
  const [abierto, setAbierto] = useState(false);
  const [form, setForm] = useState({ nombre: "", whatsapp: "", correo: "" });
  const { ocupado, error, ejecutar } = useAccionAceite(onHecho);
  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const enviar = async (e) => {
    e.preventDefault();
    const ok = await ejecutar(() => adminService.agregarClienteAceite(form), "Cliente agregado.");
    if (ok) {
      setForm({ nombre: "", whatsapp: "", correo: "" });
      setAbierto(false);
    }
  };

  if (!abierto) {
    return (
      <button type="button" onClick={() => setAbierto(true)} className={CLASE_BOTON_PRIMARIO}>
        + Agregar cliente
      </button>
    );
  }
  return (
    <form onSubmit={enviar} className="space-y-3 rounded-lg border border-border px-4 py-3">
      <div className="grid gap-3 sm:grid-cols-3">
        <Campo id="nuevo-nombre" label="Nombre">
          <input id="nuevo-nombre" required minLength={2} maxLength={80} value={form.nombre} onChange={cambiar("nombre")} disabled={ocupado} className={CLASE_INPUT} />
        </Campo>
        <Campo id="nuevo-whatsapp" label="WhatsApp (con código de país, ej. 593999999999)">
          <input id="nuevo-whatsapp" required inputMode="tel" value={form.whatsapp} onChange={cambiar("whatsapp")} disabled={ocupado} className={CLASE_INPUT} />
        </Campo>
        <Campo id="nuevo-correo" label="Correo (opcional)">
          <input id="nuevo-correo" type="email" maxLength={120} value={form.correo} onChange={cambiar("correo")} disabled={ocupado} className={CLASE_INPUT} />
        </Campo>
      </div>
      {error && <p className="text-sm text-rose-400">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={ocupado} className={CLASE_BOTON_PRIMARIO}>
          {ocupado ? "Guardando…" : "Guardar cliente"}
        </button>
        <button type="button" disabled={ocupado} onClick={() => setAbierto(false)} className={CLASE_BOTON}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

/** Formulario para registrar un cambio de aceite a un cliente activo. */
function AgregarCambio({ cliente, onHecho }) {
  const vacio = { fecha_cambio: "", km_cambio: "", km_proximo: "", dia_aviso: "", placa: "" };
  const [form, setForm] = useState(vacio);
  const { ocupado, error, ejecutar } = useAccionAceite(onHecho);
  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));
  const hoy = new Date().toISOString().slice(0, 10);

  const enviar = async (e) => {
    e.preventDefault();
    const ok = await ejecutar(
      () => adminService.agregarCambioAceite({ whatsapp: cliente.whatsapp, ...form }),
      (r) => `Cambio agregado. Primer aviso: ${r?.primer_aviso || "por definir"}.`
    );
    if (ok) setForm(vacio);
  };

  return (
    <form onSubmit={enviar} className="space-y-2 rounded-md border border-border px-3 py-3">
      <p className="text-xs font-semibold text-foreground">Agregar cambio de aceite</p>
      {cliente.cambios_vigentes > 0 && (
        <p className="text-[11px] text-amber-400">
          Este cliente ya tiene {cliente.cambios_vigentes} cambio(s) vigente(s): cierra los anteriores si ya no aplican, o recibirá un aviso por cada uno.
        </p>
      )}
      <div className="grid gap-2 sm:grid-cols-5">
        <Campo id={`fc-${cliente.whatsapp}`} label="Fecha del cambio">
          <input id={`fc-${cliente.whatsapp}`} type="date" required max={hoy} value={form.fecha_cambio} onChange={cambiar("fecha_cambio")} disabled={ocupado} className={CLASE_INPUT} />
        </Campo>
        <Campo id={`km-${cliente.whatsapp}`} label="Km del cambio">
          <input id={`km-${cliente.whatsapp}`} type="number" required min={1} max={999999} value={form.km_cambio} onChange={cambiar("km_cambio")} disabled={ocupado} className={CLASE_INPUT} />
        </Campo>
        <Campo id={`kp-${cliente.whatsapp}`} label="Km próximo (opcional)">
          <input id={`kp-${cliente.whatsapp}`} type="number" min={1} max={999999} placeholder="+5000" value={form.km_proximo} onChange={cambiar("km_proximo")} disabled={ocupado} className={CLASE_INPUT} />
        </Campo>
        <Campo id={`da-${cliente.whatsapp}`} label="Día de aviso (opcional)">
          <input id={`da-${cliente.whatsapp}`} type="number" min={1} max={31} value={form.dia_aviso} onChange={cambiar("dia_aviso")} disabled={ocupado} className={CLASE_INPUT} />
        </Campo>
        <Campo id={`pl-${cliente.whatsapp}`} label="Placa (opcional)">
          <input id={`pl-${cliente.whatsapp}`} maxLength={10} value={form.placa} onChange={cambiar("placa")} disabled={ocupado} className={CLASE_INPUT} />
        </Campo>
      </div>
      {error && <p className="text-sm text-rose-400">{error}</p>}
      <button type="submit" disabled={ocupado} className={CLASE_BOTON_PRIMARIO}>
        {ocupado ? "Guardando…" : "Guardar cambio"}
      </button>
    </form>
  );
}

/** Edición de nombre y correo de un cliente. */
function EditarCliente({ cliente, onHecho }) {
  const [form, setForm] = useState({ nombre: cliente.nombre || "", correo: cliente.correo || "" });
  const { ocupado, error, ejecutar } = useAccionAceite(onHecho);
  const cambiado = form.nombre !== (cliente.nombre || "") || form.correo !== (cliente.correo || "");
  const cambiar = (campo) => (e) => setForm((f) => ({ ...f, [campo]: e.target.value }));

  const enviar = (e) => {
    e.preventDefault();
    ejecutar(() => adminService.editarClienteAceite({ whatsapp: cliente.whatsapp, ...form }), "Cliente actualizado.");
  };

  return (
    <form onSubmit={enviar} className="space-y-2 rounded-md border border-border px-3 py-3">
      <p className="text-xs font-semibold text-foreground">Datos del cliente</p>
      <div className="grid gap-2 sm:grid-cols-2">
        <Campo id={`en-${cliente.whatsapp}`} label="Nombre">
          <input id={`en-${cliente.whatsapp}`} required minLength={2} maxLength={80} value={form.nombre} onChange={cambiar("nombre")} disabled={ocupado} className={CLASE_INPUT} />
        </Campo>
        <Campo id={`ec-${cliente.whatsapp}`} label="Correo">
          <input id={`ec-${cliente.whatsapp}`} type="email" maxLength={120} value={form.correo} onChange={cambiar("correo")} disabled={ocupado} className={CLASE_INPUT} />
        </Campo>
      </div>
      {error && <p className="text-sm text-rose-400">{error}</p>}
      <button type="submit" disabled={ocupado || !cambiado} className={CLASE_BOTON}>
        {ocupado ? "Guardando…" : "Guardar datos"}
      </button>
    </form>
  );
}

/** Lista de cambios de un cliente con "Cerrar" / "Reactivar" (confirmación en línea). */
function CambiosCliente({ cliente, onHecho }) {
  const [pendiente, setPendiente] = useState(null);
  const { ocupado, error, ejecutar } = useAccionAceite(onHecho);

  const confirmar = async (cambio, estado) => {
    const ok = await ejecutar(
      () => adminService.estadoCambioAceite({ id: cambio.id, estado }),
      estado === "CERRADO" ? "Cambio cerrado: ya no recibirá avisos." : "Cambio reactivado."
    );
    if (ok) setPendiente(null);
  };

  if (!cliente.cambios?.length) {
    return <p className="text-xs text-muted-foreground">Este cliente aún no tiene cambios de aceite registrados.</p>;
  }
  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-foreground">Cambios de aceite</p>
      <ul className="space-y-1">
        {cliente.cambios.map((c) => {
          const vigente = c.estado === "VIGENTE";
          const accion = vigente ? "CERRADO" : "VIGENTE";
          return (
            <li key={c.id} className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-foreground">
                #{c.id} · {c.fecha_cambio} · {c.km_cambio} km → {c.km_proximo || "—"} km
                {c.placa ? ` · ${c.placa}` : ""} · día {c.dia_aviso} · {c.avisos_enviados} aviso(s)
              </span>
              <span className={vigente ? "text-emerald-400" : "text-muted-foreground"}>{c.estado}</span>
              {pendiente === c.id ? (
                <span className="flex items-center gap-2">
                  <span className="text-amber-300">
                    {vigente ? "¿Cerrar? Dejará de recibir avisos." : "¿Reactivar? Volverá a recibir avisos."}
                  </span>
                  <button type="button" disabled={ocupado} onClick={() => confirmar(c, accion)} className={CLASE_BOTON_PRIMARIO}>
                    Confirmar
                  </button>
                  <button type="button" disabled={ocupado} onClick={() => setPendiente(null)} className={CLASE_BOTON}>
                    Cancelar
                  </button>
                </span>
              ) : (
                <button type="button" disabled={ocupado} onClick={() => setPendiente(c.id)} className={CLASE_BOTON}>
                  {vigente ? "Cerrar" : "Reactivar"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {error && <p className="text-sm text-rose-400">{error}</p>}
    </div>
  );
}

/** Fila de un cliente; se expande para ver historial, editar, dar de baja y gestionar cambios. */
function ClienteFila({ cliente, onHecho }) {
  const [abierto, setAbierto] = useState(false);
  const [confirmaEstado, setConfirmaEstado] = useState(false);
  const { ocupado, error, ejecutar } = useAccionAceite(onHecho);
  const Chevron = abierto ? ChevronDown : ChevronRight;
  const activo = cliente.estado === "ACTIVO";

  const cambiarEstado = async () => {
    const nuevo = activo ? "DADO_DE_BAJA" : "ACTIVO";
    const ok = await ejecutar(
      () => adminService.estadoClienteAceite({ whatsapp: cliente.whatsapp, estado: nuevo }),
      activo ? "Cliente dado de baja: no recibirá más avisos." : "Cliente reactivado."
    );
    if (ok) setConfirmaEstado(false);
  };

  return (
    <tbody className="border-t border-border">
      <tr>
        <td className="px-3 py-2">
          <button
            type="button"
            onClick={() => setAbierto((v) => !v)}
            aria-expanded={abierto}
            aria-label="Ver detalle del cliente"
            className="cursor-pointer text-muted-foreground hover:text-foreground"
          >
            <Chevron className="size-4" />
          </button>
        </td>
        <td className="px-3 py-2">
          <span className="block text-foreground">{cliente.nombre || "Sin nombre"}</span>
          <span className="block text-xs text-muted-foreground">{cliente.whatsapp}</span>
        </td>
        <td className={"px-3 py-2 " + (activo ? "text-emerald-400" : "text-muted-foreground")}>{cliente.estado}</td>
        <td className="px-3 py-2">{cliente.cambios_vigentes}</td>
        <td className="px-3 py-2 text-xs">
          {cliente.proximo_aviso ? (
            <>
              {cliente.proximo_aviso.fecha}
              {cliente.proximo_aviso.ahora && <span className="ml-1 text-amber-400">(en la próxima ronda)</span>}
              {cliente.proximo_aviso.nota && (
                <span className="block text-muted-foreground">{cliente.proximo_aviso.nota}</span>
              )}
            </>
          ) : (
            <span className="text-muted-foreground">—</span>
          )}
        </td>
        <td className="px-3 py-2">
          {formatearFecha(cliente.ultimo_aviso)}
          {cliente.ultimo_tipo && (
            <span className={"ml-2 text-xs " + (ESTADO_AVISO[cliente.ultimo_estado] || "text-muted-foreground")}>
              {cliente.ultimo_tipo} · {cliente.ultimo_estado}
            </span>
          )}
        </td>
        <td className="px-3 py-2">{cliente.avisos_total}</td>
      </tr>
      {abierto && (
        <tr>
          <td />
          <td colSpan={6} className="space-y-3 px-3 pb-4 text-xs text-muted-foreground">
            <EditarCliente key={`${cliente.nombre}-${cliente.correo}`} cliente={cliente} onHecho={onHecho} />

            <div className="flex flex-wrap items-center gap-2">
              {confirmaEstado ? (
                <>
                  <span className="text-amber-300">
                    {activo
                      ? "¿Dar de baja? No recibirá más avisos (sus datos se conservan)."
                      : "¿Reactivar al cliente? Volverá a recibir avisos de sus cambios vigentes."}
                  </span>
                  <button type="button" disabled={ocupado} onClick={cambiarEstado} className={CLASE_BOTON_PRIMARIO}>
                    {ocupado ? "Guardando…" : "Confirmar"}
                  </button>
                  <button type="button" disabled={ocupado} onClick={() => setConfirmaEstado(false)} className={CLASE_BOTON}>
                    Cancelar
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirmaEstado(true)} className={CLASE_BOTON}>
                  {activo ? "Dar de baja" : "Reactivar cliente"}
                </button>
              )}
            </div>
            {error && <p className="text-sm text-rose-400">{error}</p>}

            <CambiosCliente cliente={cliente} onHecho={onHecho} />
            {activo ? (
              <AgregarCambio cliente={cliente} onHecho={onHecho} />
            ) : (
              <p>Reactiva al cliente para poder agregarle cambios de aceite.</p>
            )}

            <div>
              <p className="mb-1 text-xs font-semibold text-foreground">Historial de avisos</p>
              {cliente.historial?.length ? (
                <ul className="space-y-1">
                  {cliente.historial.map((h, i) => (
                    <li key={`${h.tipo}-${h.fecha}-${i}`}>
                      {h.fecha} · {h.tipo} · <span className={ESTADO_AVISO[h.estado] || ""}>{h.estado}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                "Este cliente aún no recibe avisos."
              )}
            </div>
          </td>
        </tr>
      )}
    </tbody>
  );
}

function AceitePanel() {
  const [estado, setEstado] = useState({ cargando: true, error: "", data: null });
  const [recarga, setRecarga] = useState(0);
  const [exito, setExito] = useState("");

  // Pide el resumen al backend, que lo lee de n8n (solo lectura)
  useEffect(() => {
    let activo = true;
    adminService
      .getChatbotAceite()
      .then((res) => {
        if (activo) setEstado({ cargando: false, error: "", data: res?.data ?? res });
      })
      .catch((err) => {
        if (activo) {
          setEstado({
            cargando: false,
            error: err.response?.data?.message || "No se pudo cargar el resumen.",
            data: null,
          });
        }
      });
    return () => {
      activo = false;
    };
  }, [recarga]);

  const recargar = () => {
    setEstado((prev) => ({ ...prev, cargando: true }));
    setRecarga((n) => n + 1);
  };

  const { cargando, error, data } = estado;
  // Tras guardar un ajuste se muestra el mensaje y se vuelve a pedir el resumen
  const alGuardar = (mensaje) => {
    setExito(mensaje);
    recargar();
  };
  const clientesActivos = data?.clientes?.porEstado?.ACTIVO ?? 0;
  const cambiosVigentes = data?.cambios?.porEstado?.VIGENTE ?? 0;
  const sinRespuesta = data?.cambios?.porEstado?.SIN_RESPUESTA ?? 0;

  return (
    <div className="space-y-4">
      <Section
        title="Seguimiento de aceite"
        subtitle="Recordatorios de cambio de aceite: interruptor, tope diario, clientes y avisos enviados."
      >
        <div className="flex justify-end">
          <button
            type="button"
            onClick={recargar}
            disabled={cargando}
            className="flex cursor-pointer items-center gap-2 rounded-md border border-border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw className={"size-3.5 " + (cargando ? "animate-spin" : "")} />
            Actualizar
          </button>
        </div>

        {cargando && !data && (
          <p className="py-8 text-center text-sm text-muted-foreground">Cargando resumen…</p>
        )}

        {error && (
          <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
            {error}
          </div>
        )}

        {data && (
          <>
            {exito && (
              <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">
                {exito}
              </div>
            )}

            <AjustesAceite
              key={`${data.modo}-${data.tope_diario}`}
              data={data}
              onGuardado={alGuardar}
            />

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <Dato label="Clientes activos" value={clientesActivos} hint={`${data.clientes?.total ?? 0} en total`} />
              <Dato label="Cambios vigentes" value={cambiosVigentes} hint={`${sinRespuesta} sin respuesta`} />
              <Dato label="Avisos enviados hoy" value={data.avisos?.enviadosHoy ?? 0} />
              <Dato
                label="Enviados este mes"
                value={data.avisos?.enviadosMes ?? 0}
                hint={`${data.avisos?.noEnviadosMes ?? 0} no enviados`}
              />
            </div>
          </>
        )}
      </Section>

      {data && (
        <Section
          title="Clientes"
          subtitle="Agrega, edita y da de baja clientes, y gestiona sus cambios de aceite. Haz clic en la flecha para ver el detalle."
        >
          <AgregarCliente onHecho={alGuardar} />
          {data.clientes_detalle?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-foreground">
                <thead className="text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="w-8 px-3 py-2" />
                    <th className="px-3 py-2">Cliente</th>
                    <th className="px-3 py-2">Estado</th>
                    <th className="px-3 py-2">Cambios vigentes</th>
                    <th className="px-3 py-2">Próximo aviso</th>
                    <th className="px-3 py-2">Último aviso</th>
                    <th className="px-3 py-2">Avisos</th>
                  </tr>
                </thead>
                {data.clientes_detalle.map((c, i) => (
                  <ClienteFila key={`${c.whatsapp}-${i}`} cliente={c} onHecho={alGuardar} />
                ))}
              </table>
            </div>
          ) : (
            <EmptyState
              icon={Droplets}
              title="Sin clientes registrados"
              text="Cuando se agreguen clientes al seguimiento de aceite aparecerán aquí."
            />
          )}
        </Section>
      )}

      {data && (
        <Section title="Avisos recientes" subtitle="Últimos 15 registros. Los teléfonos se muestran enmascarados.">
          {data.recientes?.length ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-foreground">
                <thead className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-3 py-2">Tipo</th>
                    <th className="px-3 py-2">Fecha</th>
                    <th className="px-3 py-2">Cambio</th>
                    <th className="px-3 py-2">WhatsApp</th>
                    <th className="px-3 py-2">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.recientes.map((a, i) => (
                    <tr key={`${a.cambio_id}-${a.fecha}-${i}`}>
                      <td className="px-3 py-2">{a.tipo}</td>
                      <td className="px-3 py-2">{a.fecha}</td>
                      <td className="px-3 py-2">#{a.cambio_id}</td>
                      <td className="px-3 py-2">{a.whatsapp}</td>
                      <td className={"px-3 py-2 " + (ESTADO_AVISO[a.estado] || "")}>
                        {a.estado}
                        {a.detalle ? ` · ${a.detalle}` : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={Droplets}
              title="Sin avisos registrados"
              text="Cuando el interruptor esté en prueba o real, aquí aparecerá el historial de avisos enviados."
            />
          )}
        </Section>
      )}
    </div>
  );
}

function ConocimientoPanel() {
  return (
    <Section
      title="Base de conocimiento"
      subtitle="Información de Drive preparada para que el bot responda de forma clara y eficiente."
    >
      <EmptyState
        icon={FolderOpen}
        title="Sin archivos cargados"
        text="Aquí se listarán los documentos de Drive que alimentan al bot y su estado de sincronización."
      />
    </Section>
  );
}

const PANELS = {
  modelo: ModeloPanel,
  creditos: CreditosPanel,
  aceite: AceitePanel,
  conocimiento: ConocimientoPanel,
  estados: EstadosTab,
};

export function ChatbotTab() {
  const [active, setActive] = useState(SUBMODULES[0].id);
  const Panel = PANELS[active];
  const current = SUBMODULES.find((m) => m.id === active);

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex size-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Bot className="size-5" />
        </div>
        <div>
          <h2 className="font-display text-lg font-semibold text-foreground">Chatbot ECTYRE</h2>
          <p className="text-xs text-muted-foreground">{current.descripcion}</p>
        </div>
      </div>

      {/* Navegación entre submódulos */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {SUBMODULES.map((m) => {
          const Icon = m.icon;
          const isActive = m.id === active;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setActive(m.id)}
              className={
                "flex cursor-pointer items-center gap-2 rounded-md border px-3 py-1.5 text-sm transition-colors " +
                (isActive
                  ? "border-primary/40 bg-primary/10 text-foreground"
                  : "border-border text-muted-foreground hover:bg-muted hover:text-foreground")
              }
            >
              <Icon className="size-4" />
              {m.label}
            </button>
          );
        })}
      </div>

      <Panel />
    </div>
  );
}
