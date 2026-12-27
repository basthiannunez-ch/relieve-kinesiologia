// Catálogo de servicios de Relieve. Para cambiar un precio o agregar un servicio, edita esta lista.
// Lo usa la página (carrito) y también el pago en línea (api/pago.js), así los precios no se pueden alterar desde el navegador.
// min: minutos que dura UNA sesión (para la agenda; los packs cuentan la primera sesión).
// cat: "kinesiologia" | "kinestetica" | "bienestar"
// noEn: sedes donde ese servicio NO se hace (ej. productos que se echan a perder con el calor en Las Tacas).
globalThis.CATALOGO = [
  { id: "kine-1", nombre: "Sesión de kinesiología", detalle: "50 min · presencial", precio: 35000, min: 50, cat: "kinesiologia", claves: "dolor espalda cuello hombro lesion rehabilitacion terapia manual evaluacion" },
  { id: "kine-5", nombre: "Pack 5 sesiones de kinesiología", detalle: "50 min por sesión · $30.000 c/u", precio: 150000, min: 50, cat: "kinesiologia", claves: "pack paquete rehabilitacion" },
  { id: "kine-10", nombre: "Pack 10 sesiones de kinesiología", detalle: "50 min por sesión · $25.000 c/u", precio: 250000, min: 50, cat: "kinesiologia", claves: "pack paquete rehabilitacion" },
  { id: "kine-online", nombre: "Sesión de kinesiología online", detalle: "50 min · videollamada", precio: 25000, min: 50, cat: "kinesiologia", claves: "online video llamada distancia casa" },
  { id: "grupal-2", nombre: "Kinesiología grupal 2 veces por semana", detalle: "50 min por sesión · valor por persona, grupos de 2 a 4", precio: 120000, min: 50, cat: "kinesiologia", claves: "grupo grupal ejercicio amigos" },
  { id: "grupal-3", nombre: "Kinesiología grupal 3 veces por semana", detalle: "50 min por sesión · valor por persona, grupos de 2 a 4", precio: 150000, min: 50, cat: "kinesiologia", claves: "grupo grupal ejercicio amigos" },
  { id: "grupal-4", nombre: "Kinesiología grupal 4 veces por semana", detalle: "50 min por sesión · valor por persona, grupos de 2 a 4", precio: 180000, min: 50, cat: "kinesiologia", claves: "grupo grupal ejercicio amigos" },
  { id: "facial-limpieza", nombre: "Limpieza facial profunda", detalle: "50 min · productos Cásmara", precio: 35000, min: 50, cat: "kinestetica", noEn: ["las-tacas"], claves: "cara rostro piel poros puntos negros estetica facial" },
  { id: "spa-manos", nombre: "Spa de manos premium", detalle: "30 min · más hidratación", precio: 25000, min: 30, cat: "kinestetica", claves: "manos hidratacion unas estetica" },
  { id: "spa-pies", nombre: "Spa de pies premium", detalle: "30 min · más hidratación", precio: 30000, min: 30, cat: "kinestetica", claves: "pies hidratacion estetica" },
  { id: "manicura", nombre: "Manicura simple", detalle: "60 min · un solo color", precio: 20000, min: 60, cat: "kinestetica", noEn: ["las-tacas"], claves: "unas manicure esmalte manos" },
  { id: "pedicura", nombre: "Pedicura simple", detalle: "60 min · un solo color", precio: 20000, min: 60, cat: "kinestetica", noEn: ["las-tacas"], claves: "unas pedicure esmalte pies" },
  { id: "reductivo", nombre: "Masaje reductivo con aparatología", detalle: "50 min · por sesión", precio: 25000, min: 50, cat: "kinestetica", claves: "reducir medidas figura abdomen celulitis bajar" },
  { id: "reductivo-12", nombre: "Pack 12 sesiones reductivas", detalle: "50 min por sesión · con aparatología", precio: 250000, min: 50, cat: "kinestetica", claves: "reducir medidas figura pack paquete" },
  { id: "piedras", nombre: "Masaje con piedras calientes", detalle: "50 min", precio: 45000, min: 50, cat: "bienestar", claves: "relajacion calor estres" },
  { id: "piedras-marinas", nombre: "Masaje con piedras calientes marinas", detalle: "50 min", precio: 50000, min: 50, cat: "bienestar", claves: "piedras marinas mar relajacion calor estres" },
  { id: "descontracturante", nombre: "Masaje descontracturante", detalle: "50 min", precio: 40000, min: 50, cat: "bienestar", claves: "contractura espalda cuello dolor tension nudos" },
  { id: "relajacion", nombre: "Masaje de relajación", detalle: "50 min", precio: 35000, min: 50, cat: "bienestar", claves: "relajante estres ansiedad dormir" },
  { id: "drenaje-linfatico", nombre: "Masaje de drenaje linfático", detalle: "50 min", precio: 35000, min: 50, cat: "bienestar", claves: "retencion liquidos piernas hinchazon" },
  { id: "recovery", nombre: "Recovery deportivo", detalle: "50 min", precio: 35000, min: 50, cat: "bienestar", claves: "deporte deportivo entrenamiento recuperacion musculos" },
  { id: "reflexologia", nombre: "Reflexología", detalle: "30 min · masaje en los pies", precio: 35000, min: 30, cat: "bienestar", claves: "pies relajacion estres" },
  { id: "facial-drenaje", nombre: "Drenaje facial", detalle: "30 min · rostro y cuello", precio: 25000, min: 30, cat: "bienestar", claves: "cara rostro hinchazon ojeras bolsas facial drenaje" },
  { id: "localizado", nombre: "Masaje localizado", detalle: "30 min · una zona", precio: 25000, min: 30, cat: "bienestar", claves: "zona especifica cuello espalda" },
  { id: "puncion", nombre: "Punción seca", detalle: "30 min", precio: 25000, min: 30, cat: "bienestar", claves: "aguja puntos gatillo dolor muscular" },
  { id: "presoterapia", nombre: "Presoterapia", detalle: "30 min", precio: 25000, min: 30, cat: "bienestar", claves: "piernas circulacion botas retencion" },
];
// Sedes: la clienta elige dónde atenderse al reservar. Cada sede tiene su horario (api/_agenda.js, HORAS_BASE).
globalThis.SEDES = {
  "la-herradura": { nombre: "Sede La Herradura", direccion: "Pasaje Bucanero casa #13, La Herradura, Coquimbo", horario: "Lun a sáb · 9 a 14 y 15 a 18 h", mapa: "https://www.google.com/maps/dir/?api=1&destination=Pasaje+Bucanero+13,+La+Herradura,+Coquimbo" },
  "las-tacas": { nombre: "Sede Las Tacas", direccion: "Borde costero, sector norte de Playa Grande, Las Tacas", horario: "Todos los días · 15 a 19 h · verano", mapa: "https://www.google.com/maps/dir/?api=1&destination=-30.081896,-71.371041" },
};
globalThis.sedePermite = function (sede, id) {
  const s = (globalThis.CATALOGO || []).find((x) => x.id === id);
  return Boolean(s) && !(s.noEn || []).includes(sede);
};
globalThis.CATEGORIAS = {
  kinesiologia: { nombre: "Kinesiología", url: "/kinesiologia" },
  kinestetica: { nombre: "Kinestética", url: "/kinestetica" },
  bienestar: { nombre: "Masajes y bienestar", url: "/bienestar" },
};

// Agenda: se suman los minutos de cada sesión y 10 min de margen ENTRE una sesión y la siguiente (cambio y limpieza).
// Se reservan bloques de 1 hora. Ej.: manicura de 60 min = 1 hora. 2 sesiones de 50 min = 50 + 10 + 50 = 110 min = 2 horas.
globalThis.MARGEN_MIN = 10;
globalThis.calcularBloques = function (items) {
  const byId = Object.fromEntries(globalThis.CATALOGO.map((s) => [s.id, s]));
  let minutos = 0, sesiones = 0;
  for (const i of items || []) { const s = byId[i && i.id]; const q = Math.max(0, parseInt(i && i.qty, 10) || 0); if (s) { minutos += (s.min || 50) * q; sesiones += q; } }
  if (sesiones > 1) minutos += globalThis.MARGEN_MIN * (sesiones - 1);
  return { minutos, bloques: Math.max(1, Math.ceil(minutos / 60)) };
};

// RUT chileno (para la boleta): limpia, valida el dígito verificador y lo deja como 12.345.678-5.
globalThis.formatoRut = function (v) {
  const s = String(v || "").toUpperCase().replace(/[^0-9K]/g, "");
  if (s.length < 2) return "";
  const cuerpo = s.slice(0, -1), dv = s.slice(-1);
  if (!/^\d{7,8}$/.test(cuerpo)) return "";
  let suma = 0, m = 2;
  for (let i = cuerpo.length - 1; i >= 0; i--) { suma += Number(cuerpo[i]) * m; m = m === 7 ? 2 : m + 1; }
  const r = 11 - (suma % 11); const esperado = r === 11 ? "0" : r === 10 ? "K" : String(r);
  if (dv !== esperado) return "";
  return cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "-" + dv;
};
