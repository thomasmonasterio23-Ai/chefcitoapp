import { db } from "./db.js";

function seed() {
  const familyCount = db.prepare("SELECT COUNT(*) AS n FROM families").get().n;

  if (familyCount > 0) {
    console.log("Ya existen datos. Seed omitido para no duplicar.");
    return;
  }

  const insertFamily = db.prepare(
    "INSERT INTO families (nombre, equipamiento, refrigeracion) VALUES (?, ?, ?)"
  );
  const familyId = insertFamily.run(
    "Familia Demo",
    JSON.stringify(["horno", "hornalla", "licuadora"]),
    0
  ).lastInsertRowid;

  const insertMember = db.prepare(
    "INSERT INTO members (family_id, nombre, portion_scale, es_nino) VALUES (?, ?, ?, ?)"
  );
  const martinaId = insertMember.run(familyId, "Martina", 1.0, 0).lastInsertRowid;
  const thomasId = insertMember.run(familyId, "Thomas", 1.0, 0).lastInsertRowid;
  const noahId = insertMember.run(familyId, "Noah", 0.75, 1).lastInsertRowid;

  const insertPref = db.prepare(
    "INSERT INTO preferences (member_id, tipo, alimento) VALUES (?, ?, ?)"
  );
  const prefs = [
    [martinaId, "like", "papas"],
    [martinaId, "like", "pollo pata-muslo"],
    [martinaId, "avoid", "ensaladas"],
    [martinaId, "dislike", "zanahoria"],
    [thomasId, "like", "pollo"],
    [thomasId, "like", "carne"],
    [thomasId, "dislike", "mondongo"],
    [noahId, "safe_food", "nuggets"],
    [noahId, "safe_food", "puré"],
    [noahId, "cannot_eat", "cebolla cruda"],
  ];
  for (const [mid, tipo, alimento] of prefs) {
    insertPref.run(mid, tipo, alimento);
  }

  console.log("Seed completado: 1 familia, 3 integrantes, 10 preferencias.");
}

seed();
