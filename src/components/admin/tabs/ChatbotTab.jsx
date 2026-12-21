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
  RefreshCw,
} from "lucide-react";
import adminService from "@/services/admin.service";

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

function AceitePanel() {
  const [estado, setEstado] = useState({ cargando: true, error: "", data: null });
  const [recarga, setRecarga] = useState(0);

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
  const modo = MODOS_AVISO[data?.modo] || MODOS_AVISO.apagado;
  const clientesActivos = data?.clientes?.porEstado?.ACTIVO ?? 0;
  const cambiosVigentes = data?.cambios?.porEstado?.VIGENTE ?? 0;
  const sinRespuesta = data?.cambios?.porEstado?.SIN_RESPUESTA ?? 0;

  return (
    <div className="space-y-4">
      <Section
        title="Seguimiento de aceite"
        subtitle="Recordatorios de cambio de aceite: estado del interruptor, clientes y avisos enviados. Solo lectura."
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
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-border px-4 py-3">
              <span className={"rounded-md border px-2 py-0.5 text-xs font-semibold " + modo.clase}>
                Avisos: {modo.label}
              </span>
              <span className="text-sm text-foreground">{modo.texto}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                Tope diario: {data.tope_diario}
              </span>
            </div>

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
