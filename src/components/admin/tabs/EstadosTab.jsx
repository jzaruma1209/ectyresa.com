import { useCallback, useEffect, useState } from "react";
import { Check, ImageOff, Loader2, Pencil, Plus, Trash2 } from "lucide-react";

import estadosService from "../../../services/estados.service";

const DIAS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const REDES = [
  { id: "instagram", label: "Instagram" },
  { id: "facebook", label: "Facebook" },
];
const VACIA = { nombre: "", fotos: [], dias: [1], hora: "10:00", intervaloMin: 15, redes: ["instagram", "facebook"], activa: false };
const ESTADOS = { publicado: "Publicada", error: "Falló", en_proceso: "Sin confirmar" };

const campo = "h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring";
const boton = "inline-flex shrink-0 whitespace-nowrap items-center justify-center gap-2 rounded-md px-3 h-9 text-sm font-display font-medium disabled:opacity-50";
const chip = (activo) => `rounded-md border px-3 h-9 text-sm ${activo ? "border-primary bg-primary text-primary-foreground" : "border-input text-muted-foreground hover:bg-muted"}`;

const mensajeError = (e, porDefecto) =>
  e.response?.data?.errors?.[0]?.msg || e.response?.data?.message || porDefecto;

/** Suma minutos a una hora "HH:MM" para mostrar a qué hora sale cada foto */
const horaDe = (inicio, minutos) => {
  const [h, m] = inicio.split(":").map(Number);
  const total = h * 60 + m + minutos;
  return `${String(Math.floor(total / 60) % 24).padStart(2, "0")}:${String(total % 60).padStart(2, "0")}`;
};

export function EstadosTab() {
  const [campanas, setCampanas] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [fotos, setFotos] = useState([]);
  const [errorFotos, setErrorFotos] = useState("");
  const [cargandoFotos, setCargandoFotos] = useState(true);
  const [edicion, setEdicion] = useState(null); // campaña que se está creando o editando
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      const [lista, hist] = await Promise.all([estadosService.listar(), estadosService.historial()]);
      setCampanas(lista);
      setHistorial(hist);
    } catch (e) {
      setError(mensajeError(e, "No se pudieron cargar las campañas"));
    }
  }, []);

  useEffect(() => {
    cargar();
    estadosService
      .fotos()
      .then(setFotos)
      .catch((e) => setErrorFotos(mensajeError(e, "No se pudieron leer las fotos del Drive")))
      .finally(() => setCargandoFotos(false));
  }, [cargar]);

  const miniatura = (fileId) => fotos.find((f) => f.fileId === fileId)?.miniatura;
  const cambiar = (cambios) => setEdicion((prev) => ({ ...prev, ...cambios }));
  const alternar = (lista, valor) => (lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor]);

  const alternarFoto = ({ fileId, nombre }) =>
    cambiar({
      fotos: edicion.fotos.some((f) => f.fileId === fileId)
        ? edicion.fotos.filter((f) => f.fileId !== fileId)
        : [...edicion.fotos, { fileId, nombre }],
    });

  const ejecutar = async (accion, porDefecto) => {
    try {
      setGuardando(true);
      setError("");
      await accion();
      await cargar();
      return true;
    } catch (e) {
      setError(mensajeError(e, porDefecto));
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const guardar = async (e) => {
    e.preventDefault();
    const ok = await ejecutar(
      () => (edicion.id ? estadosService.actualizar(edicion.id, edicion) : estadosService.crear(edicion)),
      "No se pudo guardar la campaña",
    );
    if (ok) setEdicion(null);
  };

  const eliminar = (c) => {
    if (!window.confirm(`¿Borrar la campaña "${c.nombre}" y su historial?`)) return;
    ejecutar(() => estadosService.eliminar(c.id), "No se pudo borrar la campaña");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Historias de Instagram y Facebook que se publican solas. Las horas son de Ecuador.
        </p>
        {!edicion && (
          <button type="button" className={`${boton} bg-primary text-primary-foreground`} onClick={() => setEdicion(VACIA)}>
            <Plus className="size-4" /> Nueva campaña
          </button>
        )}
      </div>

      {error && <p role="alert" className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}

      {edicion && (
        <form onSubmit={guardar} className="space-y-4 rounded-lg border border-border bg-card p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-sm">
              <span>Nombre</span>
              <input className={campo} required maxLength={100} placeholder="Llantas taxi" value={edicion.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} />
            </label>
            <label className="space-y-1 text-sm">
              <span>Hora de la primera foto</span>
              <input type="time" className={campo} required value={edicion.hora} onChange={(e) => cambiar({ hora: e.target.value })} />
            </label>
            <label className="space-y-1 text-sm">
              <span>Minutos entre fotos</span>
              <input type="number" className={campo} required min={5} max={240} value={edicion.intervaloMin} onChange={(e) => cambiar({ intervaloMin: Number(e.target.value) })} />
            </label>
          </div>

          <div className="flex flex-wrap gap-6">
            <fieldset className="space-y-1">
              <legend className="text-sm">Días</legend>
              <div className="flex flex-wrap gap-1">
                {DIAS.map((d, i) => (
                  <button key={d} type="button" aria-pressed={edicion.dias.includes(i + 1)} className={chip(edicion.dias.includes(i + 1))} onClick={() => cambiar({ dias: alternar(edicion.dias, i + 1) })}>{d}</button>
                ))}
              </div>
            </fieldset>
            <fieldset className="space-y-1">
              <legend className="text-sm">Redes</legend>
              <div className="flex gap-1">
                {REDES.map((r) => (
                  <button key={r.id} type="button" aria-pressed={edicion.redes.includes(r.id)} className={chip(edicion.redes.includes(r.id))} onClick={() => cambiar({ redes: alternar(edicion.redes, r.id) })}>{r.label}</button>
                ))}
              </div>
            </fieldset>
          </div>

          <fieldset className="space-y-2">
            <legend className="text-sm">Fotos del Drive ({edicion.fotos.length} elegidas, salen en el orden en que las marcas)</legend>
            {cargandoFotos && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Leyendo el Drive…</p>}
            {errorFotos && <p className="text-sm text-destructive">{errorFotos}</p>}
            <div className="grid max-h-96 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-5 lg:grid-cols-7">
              {fotos.map((f) => {
                const orden = edicion.fotos.findIndex((x) => x.fileId === f.fileId);
                return (
                  <button key={f.fileId} type="button" title={`${f.carpeta} / ${f.nombre}`} aria-pressed={orden >= 0} onClick={() => alternarFoto(f)}
                    className={`relative overflow-hidden rounded-md border-2 text-left ${orden >= 0 ? "border-primary" : "border-transparent"}`}>
                    {f.miniatura
                      ? <img src={f.miniatura} alt={f.nombre} referrerPolicy="no-referrer" loading="lazy" className="aspect-square w-full object-cover" />
                      : <span className="flex aspect-square items-center justify-center bg-muted"><ImageOff className="size-5" /></span>}
                    <span className="block truncate px-1 text-xs text-muted-foreground">{f.nombre}</span>
                    {orden >= 0 && <span className="absolute left-1 top-1 flex size-6 items-center justify-center rounded-full bg-primary text-xs font-display font-bold text-primary-foreground">{orden + 1}</span>}
                  </button>
                );
              })}
            </div>
            {edicion.fotos.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Saldrá: {edicion.fotos.map((f, i) => `${f.nombre} a las ${horaDe(edicion.hora, i * edicion.intervaloMin)}`).join(" · ")}
              </p>
            )}
          </fieldset>

          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={edicion.activa} onChange={(e) => cambiar({ activa: e.target.checked })} />
            Campaña encendida (publica de verdad)
          </label>

          <div className="flex gap-2">
            <button type="submit" disabled={guardando || !edicion.fotos.length || !edicion.dias.length || !edicion.redes.length} className={`${boton} bg-primary text-primary-foreground`}>
              {guardando ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Guardar
            </button>
            <button type="button" className={`${boton} border border-input`} onClick={() => setEdicion(null)}>Cancelar</button>
          </div>
        </form>
      )}

      <div className="grid gap-3 md:grid-cols-2">
        {campanas.map((c) => (
          <article key={c.id} className="space-y-2 rounded-lg border border-border bg-card p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-display font-semibold">{c.nombre}</h3>
                <p className="text-sm text-muted-foreground">
                  {c.dias.map((d) => DIAS[d - 1]).join(", ")} · {c.hora} · cada {c.intervaloMin} min · {c.redes.join(" y ")}
                </p>
              </div>
              <button type="button" disabled={guardando} aria-pressed={c.activa} className={chip(c.activa)}
                onClick={() => ejecutar(() => estadosService.actualizar(c.id, { ...c, activa: !c.activa }), "No se pudo cambiar la campaña")}>
                {c.activa ? "Encendida" : "Apagada"}
              </button>
            </div>
            <div className="flex gap-1 overflow-x-auto">
              {c.fotos.map((f) => (
                miniatura(f.fileId)
                  ? <img key={f.fileId} src={miniatura(f.fileId)} alt={f.nombre} referrerPolicy="no-referrer" className="size-12 shrink-0 rounded object-cover" />
                  : <span key={f.fileId} title={f.nombre} className="flex size-12 shrink-0 items-center justify-center rounded bg-muted"><ImageOff className="size-4" /></span>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="button" className={`${boton} border border-input`} onClick={() => setEdicion(c)}><Pencil className="size-4" /> Editar</button>
              <button type="button" className={`${boton} border border-input text-destructive`} onClick={() => eliminar(c)}><Trash2 className="size-4" /> Borrar</button>
            </div>
          </article>
        ))}
        {!campanas.length && !edicion && <p className="text-sm text-muted-foreground">Todavía no hay campañas.</p>}
      </div>

      {historial.length > 0 && (
        <div className="rounded-lg border border-border bg-card p-4">
          <h3 className="mb-2 font-display font-semibold">Últimas publicaciones</h3>
          <ul className="space-y-1 text-sm">
            {historial.map((h) => (
              <li key={h.id} className="flex flex-wrap gap-x-2">
                <span className="text-muted-foreground">{new Date(h.createdAt).toLocaleString("es-EC", { timeZone: "America/Guayaquil" })}</span>
                <span>{h.campana?.nombre} · {h.nombre}</span>
                <span className={h.estado === "error" ? "text-destructive" : "font-medium"}>{ESTADOS[h.estado]}</span>
                {h.detalle && <span className="w-full text-xs text-muted-foreground">{h.detalle}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
