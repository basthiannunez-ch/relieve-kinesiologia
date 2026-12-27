// Utilidades de la agenda (no es una ruta: empieza con "_").
// Todo se guarda en el mismo Vercel Blob de los testimonios, dentro de la carpeta agenda/AAAA-MM/.
// El nombre de cada archivo ya trae los datos que hacen falta para calcular las horas libres:
//   agenda/2026-11/d-12-h9.10.11.17-<marca>.json      horas abiertas de ese día en La Herradura (lo que marca la dueña)
//   agenda/2026-11/d-12-lt-h15.16-<marca>.json        lo mismo para Las Tacas
//   agenda/2026-11/r-p-12-9-2-<id>.json              reserva p=por confirmar / a=aceptada, día 12, 9:00, 2 bloques (La Herradura)
//   agenda/2026-11/r-p-12-15-1-lt-<id>.json          reserva en Las Tacas
// Los archivos sin código de sede (los de antes) son de La Herradura.
import { list } from "@vercel/blob";

export const ZONA = "America/Santiago";
export const FIN = "2027-12-31";
// Horario normal de cada sede (bloques de 1 hora; 15 = 15:00 a 16:00).
export const HORAS_BASE = {
  "la-herradura": [9, 10, 11, 12, 13, 15, 16, 17], // lunes a sábado 9-14 y 15-18
  "las-tacas": [15, 16, 17, 18],                   // lunes a domingo 15-19, en verano
};
export const SEDES = Object.keys(HORAS_BASE);
export const COD = { "la-herradura": "", "las-tacas": "lt" };
const DE_COD = { "": "la-herradura", lt: "las-tacas" };
// Mientras atienda una sola persona, una reserva en una sede ocupa esa hora en las dos.
// Para que cada sede tenga su propia agenda, pon AGENDA_SEPARADA = si en las variables de Vercel.
export const agendaCompartida = () => !/^(si|sí|1|true)$/i.test(String(process.env.AGENDA_SEPARADA || "").trim());
export const HORA_MIN = 8, HORA_MAX = 20;          // la dueña puede abrir bloques desde las 8:00 hasta las 20:00 (termina 21:00)
export const AVISO_HORAS = 24;                      // se reserva con al menos 24 h de anticipación

const RE_DIA = /^agenda\/(\d{4}-\d{2})\/d-(\d{2})(?:-(lt))?-h([\d.]*)-(\d+)\.json$/;
const RE_RES = /^agenda\/(\d{4}-\d{2})\/r-([pa])-(\d{2})-(\d{1,2})-(\d)(?:-(lt))?-([a-z0-9]+)\.json$/;
export const archivoDia = (sede, fecha, horas) => `agenda/${fecha.slice(0, 7)}/d-${fecha.slice(8)}${COD[sede] ? "-" + COD[sede] : ""}-h${horas.join(".")}-${Date.now()}.json`;
export const archivoReserva = (estado, sede, fecha, hora, bloques, id) => `agenda/${fecha.slice(0, 7)}/r-${estado}-${fecha.slice(8)}-${hora}-${bloques}${COD[sede] ? "-" + COD[sede] : ""}-${id}.json`;

export const pad = (n) => String(n).padStart(2, "0");
export const diaSemana = (fecha) => { const [y, m, d] = fecha.split("-").map(Number); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };
// Días de la semana en que atiende cada sede (0 = domingo).
export const DIAS_SEDE = { "la-herradura": [1, 2, 3, 4, 5, 6], "las-tacas": [0, 1, 2, 3, 4, 5, 6] };
// Las Tacas solo atiende en temporada de verano: fuera de estas fechas viene cerrada (la dueña igual puede abrir días en el panel).
export const TEMPORADA = { "las-tacas": [["2027-01-05", "2027-03-15"], ["2027-12-15", "2027-12-31"]] };
// Días cerrados de antemano (feriados, vacaciones). La dueña también los puede cerrar o abrir en el panel.
export const CERRADOS = { "la-herradura": ["2026-12-31", "2027-01-01", "2027-01-02"], "las-tacas": [] };
// Horario normal de un día, sin mirar temporada ni días cerrados (lo usa el botón "Horario normal" del panel).
export const horasNormales = (sede, fecha) => ((DIAS_SEDE[sede] || []).includes(diaSemana(fecha)) ? (HORAS_BASE[sede] || []).slice() : []);
export const enTemporada = (sede, fecha) => !TEMPORADA[sede] || TEMPORADA[sede].some(([a, b]) => fecha >= a && fecha <= b);
export const horasBase = (sede, fecha) => ((CERRADOS[sede] || []).includes(fecha) || !enTemporada(sede, fecha) ? [] : horasNormales(sede, fecha));
export const fechaValida = (f) => /^\d{4}-\d{2}-\d{2}$/.test(f) && !isNaN(Date.parse(f + "T00:00:00Z")) && new Date(f + "T00:00:00Z").toISOString().slice(0, 10) === f;

// Fecha y hora actual en Chile.
export function ahora() {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { fecha: `${p.year}-${p.month}-${p.day}`, hora: Number(p.hour), min: Number(p.minute) };
}
// Minutos "de reloj" para comparar fechas locales sin líos de zona horaria.
export const reloj = (fecha, hora, min = 0) => { const [y, m, d] = fecha.split("-").map(Number); return Date.UTC(y, m - 1, d, hora, min) / 60000; };

export function sumarDias(fecha, n) { const d = new Date(fecha + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }

// Lee toda la carpeta agenda/ con una sola consulta (más páginas si hiciera falta).
export async function leerAgenda() {
  const dias = {}; const reservas = [];
  let cursor;
  do {
    const r = await list({ prefix: "agenda/", cursor, limit: 1000 });
    for (const b of r.blobs) {
      let m = RE_DIA.exec(b.pathname);
      if (m) {
        const fecha = `${m[1]}-${m[2]}`; const marca = Number(m[5]); const sede = DE_COD[m[3] || ""];
        const horas = m[4] ? m[4].split(".").map(Number) : [];
        ((dias[sede] ||= {})[fecha] ||= []).push({ horas, marca, url: b.url });
        continue;
      }
      m = RE_RES.exec(b.pathname);
      if (m) reservas.push({ estado: m[2] === "a" ? "aceptada" : "pendiente", sede: DE_COD[m[6] || ""], fecha: `${m[1]}-${m[3]}`, hora: Number(m[4]), bloques: Number(m[5]), id: m[7], url: b.url, pathname: b.pathname });
    }
    cursor = r.hasMore ? r.cursor : undefined;
  } while (cursor);
  // Si un día tiene varios archivos, vale el más nuevo.
  const ajustes = {};
  for (const sede of SEDES) {
    ajustes[sede] = {};
    for (const [f, arr] of Object.entries(dias[sede] || {})) { arr.sort((a, b) => b.marca - a.marca); ajustes[sede][f] = { horas: arr[0].horas, archivos: arr.map((x) => x.url) }; }
  }
  return { ajustes, reservas };
}

export const horasAbiertas = (ajustes, sede, fecha) => (ajustes[sede] && ajustes[sede][fecha] ? ajustes[sede][fecha].horas : horasBase(sede, fecha));

// Horas tomadas que cuentan para una sede: todas si la agenda es compartida, o solo las de esa sede.
export function horasOcupadas(reservas, sede) {
  const occ = {}; const todas = !sede || agendaCompartida();
  for (const r of reservas) if (todas || r.sede === sede) for (let k = 0; k < r.bloques; k++) (occ[r.fecha] ||= new Set()).add(r.hora + k);
  return occ;
}

// Horas libres por día en una sede, desde hoy hasta FIN, respetando el aviso mínimo.
export function horasLibres({ ajustes, reservas }, sede) {
  const hoy = ahora(); const limite = reloj(hoy.fecha, hoy.hora, hoy.min) + AVISO_HORAS * 60;
  const occ = horasOcupadas(reservas, sede); const out = {};
  for (let f = hoy.fecha; f <= FIN; f = sumarDias(f, 1)) {
    const libres = horasAbiertas(ajustes, sede, f).filter((h) => !(occ[f] && occ[f].has(h)) && reloj(f, h) >= limite);
    if (libres.length) out[f] = libres.sort((a, b) => a - b);
  }
  return out;
}

// ¿Caben n bloques seguidos desde la hora h?
export const cabe = (libres, h, n) => { for (let k = 0; k < n; k++) if (!libres.includes(h + k)) return false; return true; };
