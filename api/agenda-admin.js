// Panel privado de la agenda. Requiere la clave ADMIN_KEY (la misma de los testimonios).
// GET: horas de cada día y reservas. POST: { accion: "crear", ... } (reserva que la dueña toma en persona o por teléfono, queda aceptada)
//   | { accion: "dia", fecha, horas } | { accion: "aceptar"|"rechazar"|"cancelar", url }
import { put, del } from "@vercel/blob";
import "../catalogo.js";
import { json, leerCuerpo, limpiar } from "./_lib.js";
import { leerAgenda, horasAbiertas, horasOcupadas, ahora, sumarDias, fechaValida, archivoDia, archivoReserva, agendaCompartida, horasNormales, DIAS_SEDE, SEDES, FIN, HORAS_BASE, HORA_MIN, HORA_MAX } from "./_agenda.js";

const urlBlob = (u) => { try { return new URL(u).hostname.endsWith(".blob.vercel-storage.com"); } catch { return false; } };

export default async function handler(req, res) {
  const clave = String(req.headers["x-admin-key"] || "").trim();
  const real = String(process.env.ADMIN_KEY || "").trim(); // sin espacios ni saltos de línea pegados por error
  if (!real || clave !== real) return json(res, 401, { error: "Clave incorrecta" });
  try {
    if (req.method === "GET") {
      const ag = await leerAgenda();
      const hoy = ahora().fecha;
      const horas = {};
      for (const s of SEDES) { horas[s] = {}; for (let f = hoy; f <= FIN; f = sumarDias(f, 1)) horas[s][f] = horasAbiertas(ag.ajustes, s, f); }
      const desde = sumarDias(hoy, -1);
      const reservas = (await Promise.all(ag.reservas.filter((r) => r.fecha >= desde).map(async (r) => {
        try { const x = await fetch(r.url, { cache: "no-store" }); return x.ok ? { ...(await x.json()), ...r } : r; } catch { return r; }
      }))).sort((a, b) => (a.fecha + String(a.hora).padStart(2, "0")).localeCompare(b.fecha + String(b.hora).padStart(2, "0")));
      return json(res, 200, { hoy, fin: FIN, base: HORAS_BASE, dias: DIAS_SEDE, min: HORA_MIN, max: HORA_MAX, horas, reservas, compartida: agendaCompartida() });
    }
    if (req.method === "POST") {
      const b = await leerCuerpo(req);
      if (b.accion === "dia") {
        if (!fechaValida(b.fecha) || b.fecha > FIN) return json(res, 400, { error: "Fecha no válida" });
        const sedeDia = SEDES.includes(b.sede) ? b.sede : "la-herradura";
        const horas = [...new Set((Array.isArray(b.horas) ? b.horas : []).map(Number).filter((h) => Number.isInteger(h) && h >= HORA_MIN && h <= HORA_MAX))].sort((x, y) => x - y);
        const ag = await leerAgenda();
        const viejos = (ag.ajustes[sedeDia][b.fecha] || {}).archivos || [];
        await put(archivoDia(sedeDia, b.fecha, horas), JSON.stringify({ fecha: b.fecha, sede: sedeDia, horas }), { access: "public", contentType: "application/json", addRandomSuffix: false });
        if (viejos.length) await del(viejos);
        return json(res, 200, { ok: true, fecha: b.fecha, sede: sedeDia, horas });
      }
      if (b.accion === "rango") {
        // Cerrar o abrir varios días seguidos de una vez (vacaciones, feriados, temporada).
        const desde = String(b.desde || ""), hasta = String(b.hasta || "");
        if (!fechaValida(desde) || !fechaValida(hasta) || hasta < desde) return json(res, 400, { error: "Revisa las fechas: «hasta» debe ser igual o posterior a «desde»." });
        if (hasta > FIN) return json(res, 400, { error: "La agenda llega hasta el " + FIN + "." });
        const sedes = b.sede === "ambas" ? SEDES : SEDES.includes(b.sede) ? [b.sede] : [];
        if (!sedes.length) return json(res, 400, { error: "Elige la sede." });
        if (!["cerrar", "abrir"].includes(b.modo)) return json(res, 400, { error: "Acción no válida" });
        const fechas = []; for (let f = desde; f <= hasta; f = sumarDias(f, 1)) fechas.push(f);
        if (fechas.length > 120) return json(res, 400, { error: "Máximo 120 días por vez." });
        const ag = await leerAgenda(); const viejos = [];
        for (const s of sedes) for (const f of fechas) {
          const horas = b.modo === "cerrar" ? [] : horasNormales(s, f);
          await put(archivoDia(s, f, horas), JSON.stringify({ fecha: f, sede: s, horas }), { access: "public", contentType: "application/json", addRandomSuffix: false });
          viejos.push(...(((ag.ajustes[s] || {})[f] || {}).archivos || []));
        }
        if (viejos.length) await del(viejos);
        const conReserva = ag.reservas.filter((r) => sedes.includes(r.sede) && r.fecha >= desde && r.fecha <= hasta).length;
        return json(res, 200, { ok: true, dias: fechas.length, conReserva });
      }
      if (b.accion === "crear") {
        const byId = Object.fromEntries(globalThis.CATALOGO.map((x) => [x.id, x]));
        const items = (Array.isArray(b.items) ? b.items : []).map((i) => ({ id: i && i.id, qty: Math.min(10, Math.max(0, parseInt(i && i.qty, 10) || 0)) })).filter((i) => byId[i.id] && i.qty > 0).slice(0, 30);
        if (!items.length) return json(res, 400, { error: "Elige al menos un servicio." });
        const nombre = limpiar(b.nombre, 60), telefono = limpiar(b.telefono, 30), nota = limpiar(b.nota, 400);
        if (nombre.length < 2) return json(res, 400, { error: "Escribe el nombre del cliente." });
        const rut = globalThis.formatoRut(b.rut) || "", correo = limpiar(b.correo, 80);
        const fecha = String(b.fecha || ""), hora = parseInt(b.hora, 10);
        if (!fechaValida(fecha) || fecha > FIN || !(hora >= HORA_MIN && hora <= HORA_MAX)) return json(res, 400, { error: "Elige un día y una hora." });
        const { minutos, bloques } = globalThis.calcularBloques(items);
        if (hora + bloques - 1 > HORA_MAX) return json(res, 400, { error: "Esa reserva termina después de las " + (HORA_MAX + 1) + ":00. Elige una hora más temprana." });
        const sede = SEDES.includes(b.sede) ? String(b.sede) : "la-herradura";
        const occ = horasOcupadas((await leerAgenda()).reservas, sede)[fecha];
        for (let k = 0; k < bloques; k++) if (occ && occ.has(hora + k)) return json(res, 409, { error: "Ya hay una reserva a las " + (hora + k) + ":00 ese día." });
        const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
        const ahoraIso = new Date().toISOString();
        const data = { id, fecha, hora, bloques, minutos, sede, nombre, rut, correo, telefono, nota, origen: "panel",
          items: items.map((i) => ({ id: i.id, qty: i.qty, nombre: byId[i.id].nombre, min: byId[i.id].min, precio: byId[i.id].precio })),
          total: items.reduce((t, i) => t + byId[i.id].precio * i.qty, 0), creada: ahoraIso, aceptada: ahoraIso };
        await put(archivoReserva("a", sede, fecha, hora, bloques, id), JSON.stringify(data), { access: "public", contentType: "application/json", addRandomSuffix: false });
        return json(res, 201, { ok: true, id, bloques });
      }
      if (["aceptar", "rechazar", "cancelar"].includes(b.accion)) {
        if (!urlBlob(b.url)) return json(res, 400, { error: "Reserva no válida" });
        if (b.accion === "aceptar") {
          const r = await fetch(b.url, { cache: "no-store" });
          if (!r.ok) return json(res, 404, { error: "No se encontró la reserva" });
          const data = await r.json();
          const nuevo = new URL(b.url).pathname.slice(1).replace(/\/r-p-/, "/r-a-");
          if (!nuevo.includes("/r-a-")) return json(res, 400, { error: "La reserva ya estaba aceptada" });
          await put(nuevo, JSON.stringify({ ...data, aceptada: new Date().toISOString() }), { access: "public", contentType: "application/json", addRandomSuffix: false });
        }
        await del(b.url);
        return json(res, 200, { ok: true });
      }
      return json(res, 400, { error: "Acción no válida" });
    }
    res.setHeader("Allow", "GET, POST");
    return json(res, 405, { error: "Método no permitido" });
  } catch (e) {
    return json(res, 500, { error: "Algo falló. Intenta de nuevo." });
  }
}
