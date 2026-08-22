import { db } from "./db.js";

const martinaLikes = [
  "papas",
  "carne molida",
  "hamburguesas de pollo",
  "puré",
  "verduras salteadas",
  "queso cremoso",
  "alimentos rebozados",
  "milanesas de carne",
  "arroz",
  "berenjena",
  "champiñones",
  "osobuco",
  "roast beef",
  "zapallo anco",
  "zapallo brasilero",
  "zucchini",
  "pastas",
  "tacos",
  "pollo pata-muslo",
  "crema de leche",
  "albóndigas de pollo",
  "albóndigas de carne",
  "costeletas de cerdo",
  "carne magra",
];

const martinaAvoid = [
  "ensaladas",
  "zanahoria",
  "cebolla cruda",
  "pepino",
  "entraña de res",
  "entraña de pollo",
  "guisos",
];

const thomasLikes = [
  "todas las verduras",
  "pollo",
  "carne",
  "guisos",
  "estofados",
  "hamburguesas",
  "tartas",
  "queso cremoso",
  "queso untable",
  "prácticamente cualquier preparación",
];

const thomasAvoid = [
  "entraña de res",
  "entraña de pollo",
  "mondongo",
];

const noahAcepta = [
  "nuggets",
  "patitas",
  "omelette",
  "guisos",
  "sopas",
  "salsa",
  "milanesas",
  "pan",
  "tortillas de grasa",
  "bombitas de queso",
  "papas fritas",
  "puré",
  "merluza rebozada",
  "merluza a la romana",
  "panchuque",
  "fideos",
  "arroz",
];

function replacePreferences() {
  const findMember = db.prepare("SELECT id FROM members WHERE nombre = ?");
  const martina = findMember.get("Martina");
  const thomas = findMember.get("Thomas");
  const noah = findMember.get("Noah");

  if (!martina || !thomas || !noah) {
    console.error("No se encontraron los 3 integrantes base (Martina, Thomas, Noah)");
    process.exit(1);
  }

  const deletePrefs = db.prepare("DELETE FROM preferences WHERE member_id = ?");
  const insertPref = db.prepare("INSERT INTO preferences (member_id, tipo, alimento) VALUES (?, ?, ?)");

  // Borrar prueba
  deletePrefs.run(martina.id);
  deletePrefs.run(thomas.id);
  deletePrefs.run(noah.id);

  // Insertar reales — LE GUSTAN / ACEPTA como "like" para que se vea en Gustos,
  // EVITAR* como "dislike" para que se vea en Disgustos (sin inventar alimentos)
  for (const a of martinaLikes) insertPref.run(martina.id, "like", a);
  for (const a of martinaAvoid) insertPref.run(martina.id, "dislike", a);
  for (const a of thomasLikes) insertPref.run(thomas.id, "like", a);
  for (const a of thomasAvoid) insertPref.run(thomas.id, "dislike", a);
  for (const a of noahAcepta) insertPref.run(noah.id, "like", a);

  const counts = db
    .prepare(
      `SELECT m.nombre,
              SUM(CASE WHEN p.tipo='like' THEN 1 ELSE 0 END) AS gustos,
              SUM(CASE WHEN p.tipo='dislike' THEN 1 ELSE 0 END) AS disgustos,
              COUNT(*) AS total
       FROM members m LEFT JOIN preferences p ON p.member_id=m.id
       WHERE m.nombre IN ('Martina','Thomas','Noah')
       GROUP BY m.id ORDER BY m.id`
    )
    .all();

  console.log("Reemplazo completado:");
  for (const r of counts) {
    console.log(`- ${r.nombre}: ${r.gustos} gustos, ${r.disgustos} disgustos (total ${r.total})`);
  }
}

replacePreferences();
