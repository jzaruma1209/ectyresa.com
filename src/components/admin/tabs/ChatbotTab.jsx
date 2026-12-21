import { useState } from "react";
import {
  Bot,
  Sparkles,
  Wallet,
  Droplets,
  BookOpen,
  Bell,
  FolderOpen,
  MessageSquare,
} from "lucide-react";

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

function AceitePanel() {
  return (
    <Section
      title="Seguimiento de aceite"
      subtitle="Recordatorios de cambio de aceite: plazo, mensaje y notificaciones enviadas."
    >
      <EmptyState
        icon={Droplets}
        title="Sin seguimientos registrados"
        text="Aquí se configurará cada cuánto se avisa al cliente y se verá el historial de notificaciones enviadas."
      />
    </Section>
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
