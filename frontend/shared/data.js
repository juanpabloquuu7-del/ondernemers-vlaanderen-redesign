/* Carga el directorio: /api/directory si hay backend (lo editado en el panel se ve en la web); si no, el JSON estático (GitHub Pages). */
window.loadDirectory = async function (rel) {
  // El JSON estático envejece: un evento de ayer ya no es "próximo".
  const fresh = (d) => ({ ...d, upcoming: (d.upcoming || []).filter((e) => e.date >= new Date().toLocaleDateString("sv")) });
  const live = /^https?:/.test(location.protocol) && !/[?&]noapi=1/.test(location.search);
  if (live) {
    try {
      const r = await fetch("/api/directory", { cache: "no-store" });
      if (r.ok) {
        const d = await r.json();
        if (d && Array.isArray(d.people) && d.people.length) return fresh(d);
      }
    } catch (e) {}
  }
  const r = await fetch((rel || "../../shared/") + "directory.json");
  if (!r.ok) throw new Error("directory.json");
  return fresh(await r.json());
};
