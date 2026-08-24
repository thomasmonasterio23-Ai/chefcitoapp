import express from "express";
import cors from "cors";
import { db } from "./db.js";
import { decide } from "./decision.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/family", (_req, res) => {
  const families = db
    .prepare("SELECT id, nombre, equipamiento, refrigeracion FROM families")
    .all();

  const result = families.map((f) => {
    const members = db
      .prepare(
        "SELECT id, nombre, portion_scale, es_nino, plan_nutricional FROM members WHERE family_id = ?"
      )
      .all(f.id)
      .map((m) => {
        const preferences = db
          .prepare("SELECT id, tipo, alimento FROM preferences WHERE member_id = ?")
          .all(m.id);
        return { ...m, preferences };
      });
    return { ...f, members };
  });

  res.json(result);
});

app.post("/api/decide", async (_req, res) => {
  try {
    res.json(await decide());
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get("/api/history", (_req, res) => {
  const rows = db
    .prepare("SELECT id, fecha, plato FROM history ORDER BY fecha DESC, id DESC")
    .all();
  res.json(rows);
});

app.post("/api/members/:memberId/preferences", (req, res) => {
  const memberId = Number(req.params.memberId);
  const { tipo, alimento } = req.body;
  if (!["like", "dislike", "safe_food", "avoid", "cannot_eat"].includes(tipo)) {
    return res.status(400).json({ error: "tipo debe ser like, dislike, safe_food, avoid o cannot_eat" });
  }
  const clean = (alimento || "").trim();
  if (!clean) return res.status(400).json({ error: "alimento requerido" });
  const member = db.prepare("SELECT id FROM members WHERE id = ?").get(memberId);
  if (!member) return res.status(404).json({ error: "integrante no encontrado" });
  const result = db
    .prepare("INSERT INTO preferences (member_id, tipo, alimento) VALUES (?, ?, ?)")
    .run(memberId, tipo, clean);
  res.status(201).json({ id: result.lastInsertRowid, tipo, alimento: clean });
});

app.delete("/api/preferences/:id", (req, res) => {
  const id = Number(req.params.id);
  const pref = db.prepare("SELECT id, tipo FROM preferences WHERE id = ?").get(id);
  if (!pref) return res.status(404).json({ error: "preferencia no encontrada" });
  if (!["like", "dislike", "safe_food", "avoid", "cannot_eat"].includes(pref.tipo)) {
    return res.status(400).json({ error: "tipo inválido" });
  }
  db.prepare("DELETE FROM preferences WHERE id = ?").run(id);
  res.json({ ok: true });
});

app.post("/api/members", (req, res) => {
  const { nombre, es_nino, portion_scale, family_id, plan_nutricional } = req.body;
  const cleanNombre = (nombre || "").trim();
  if (!cleanNombre) return res.status(400).json({ error: "nombre requerido" });
  const esNinoValue = es_nino ? 1 : 0;
  let porcion = Number(portion_scale);
  if (!Number.isFinite(porcion) || porcion <= 0) {
    porcion = esNinoValue ? 0.75 : 1.0;
  }
  let familyId = Number(family_id);
  if (!Number.isFinite(familyId)) {
    const first = db.prepare("SELECT id FROM families LIMIT 1").get();
    if (!first) return res.status(400).json({ error: "no hay familia" });
    familyId = first.id;
  } else {
    const fam = db.prepare("SELECT id FROM families WHERE id = ?").get(familyId);
    if (!fam) return res.status(404).json({ error: "familia no encontrada" });
  }
  const plan = (plan_nutricional || "").trim();
  const result = db
    .prepare("INSERT INTO members (family_id, nombre, portion_scale, es_nino, plan_nutricional) VALUES (?, ?, ?, ?, ?)")
    .run(familyId, cleanNombre, porcion, esNinoValue, plan);
  res.status(201).json({ id: result.lastInsertRowid, nombre: cleanNombre, portion_scale: porcion, es_nino: esNinoValue, family_id: familyId, plan_nutricional: plan });
});

app.delete("/api/members/:id", (req, res) => {
  const id = Number(req.params.id);
  const member = db.prepare("SELECT id FROM members WHERE id = ?").get(id);
  if (!member) return res.status(404).json({ error: "integrante no encontrado" });
  db.prepare("DELETE FROM members WHERE id = ?").run(id);
  res.json({ ok: true });
});

app.put("/api/members/:id", (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare("SELECT * FROM members WHERE id = ?").get(id);
  if (!existing) return res.status(404).json({ error: "integrante no encontrado" });
  let nombre = existing.nombre;
  if (req.body.nombre !== undefined) {
    const clean = req.body.nombre.toString().trim();
    if (!clean) return res.status(400).json({ error: "nombre requerido" });
    nombre = clean;
  }
  let portion_scale = existing.portion_scale;
  if (req.body.portion_scale !== undefined) {
    const p = Number(req.body.portion_scale);
    if (!Number.isFinite(p) || p <= 0) return res.status(400).json({ error: "portion_scale inválido" });
    portion_scale = p;
  }
  let es_nino = existing.es_nino;
  if (req.body.es_nino !== undefined) {
    const v = req.body.es_nino;
    if (typeof v === "boolean") es_nino = v ? 1 : 0;
    else if (typeof v === "number") es_nino = v ? 1 : 0;
    else if (typeof v === "string") es_nino = v === "1" || v.toLowerCase() === "true" ? 1 : 0;
    else es_nino = v ? 1 : 0;
  }
  let plan_nutricional = existing.plan_nutricional;
  if (req.body.plan_nutricional !== undefined) {
    plan_nutricional = req.body.plan_nutricional.toString().trim();
  }
  db.prepare("UPDATE members SET nombre = ?, portion_scale = ?, es_nino = ?, plan_nutricional = ? WHERE id = ?").run(
    nombre,
    portion_scale,
    es_nino,
    plan_nutricional,
    id
  );
  const updated = db.prepare("SELECT id, nombre, portion_scale, es_nino, plan_nutricional FROM members WHERE id = ?").get(id);
  res.json(updated);
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Chefcito backend escuchando en http://localhost:${PORT}`);
});

export { app, db };
