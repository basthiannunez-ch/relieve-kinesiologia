// Dentro de cada tarjeta de servicio: duración, sede y botones (agregar al carrito, ver valores y agendar).
(function () {
  const CAT = window.CATALOGO || [];
  const SEDES = window.SEDES || {};
  const WA = typeof WHATSAPP !== "undefined" ? WHATSAPP : "56995729398";
  const byId = Object.fromEntries(CAT.map((s) => [s.id, s]));
  const clp = (n) => "$" + n.toLocaleString("es-CL");
  const wa = (txt) => "https://wa.me/" + WA + "?text=" + encodeURIComponent(txt);
  const RELOJ = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
  const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0113 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/></svg>';
  document.querySelectorAll(".xp").forEach((card) => {
    const s = byId[card.dataset.id];
    const nombre = card.dataset.agendar || (s ? s.nombre.toLowerCase() : (card.querySelector("h3") || {}).textContent);

    // Duración (y sede, si el servicio no se hace en todas)
    const min = s ? s.min : Number(card.dataset.min) || 0;
    if (min) {
      const meta = document.createElement("p"); meta.className = "xp-meta";
      const t = document.createElement("span"); t.innerHTML = RELOJ; t.append("Duración: " + min + " min"); meta.append(t);
      const solo = s && s.noEn && s.noEn.length ? Object.keys(SEDES).filter((k) => !s.noEn.includes(k)) : [];
      if (solo.length) { const p = document.createElement("span"); p.className = "xp-sede"; p.innerHTML = PIN; p.append("Solo en " + solo.map((k) => SEDES[k].nombre.replace("Sede ", "sede ")).join(" y ")); meta.append(p); }
      const antes = card.querySelector(".xp-for");
      if (antes) antes.after(meta); else card.append(meta);
    }

    const row = document.createElement("div"); row.className = "xp-actions";
    if (s) {
      const b = document.createElement("button"); b.type = "button"; b.className = "btn btn-main btn-sm";
      b.textContent = "Lo quiero · " + clp(s.precio);
      b.onclick = () => {
        if (window.RelieveTienda) window.RelieveTienda.agregar(s.id);
        b.textContent = "Agregado al carrito ✓"; setTimeout(() => (b.textContent = "Lo quiero · " + clp(s.precio)), 1600);
      };
      row.append(b);
    } else if (card.dataset.valores) {
      const v = document.createElement("a"); v.className = "btn btn-main btn-sm"; v.href = card.dataset.valores; v.textContent = "Ver valores";
      row.append(v);
    }
    const ag = document.createElement("a"); ag.className = "btn btn-ghost btn-sm"; ag.textContent = "Agendar mi hora";
    ag.href = wa("Hola Relieve, quiero agendar " + nombre + " 🌿"); ag.target = "_blank"; ag.rel = "noopener";
    if (s) {
      // Con la agenda en línea: se agrega al carrito y se abre el calendario para elegir sede, día y hora.
      ag.onclick = (e) => { if (!window.RelieveTienda) return; e.preventDefault(); window.RelieveTienda.agendar(s.id); };
    }
    row.append(ag);
    card.append(row);
  });
})();
