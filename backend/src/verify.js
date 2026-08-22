import { db } from "./db.js";

const joins = db
  .prepare(
    `SELECT f.nombre AS familia, m.nombre AS integrante, m.portion_scale AS porcion,
            m.es_nino AS nino, p.tipo, p.alimento
     FROM families f
     JOIN members m ON m.family_id = f.id
     JOIN preferences p ON p.member_id = m.id
     ORDER BY m.id, p.tipo, p.alimento`
  )
  .all();

console.log(JSON.stringify(joins, null, 2));

const counts = db
  .prepare(
    `SELECT (SELECT COUNT(*) FROM families) AS familias,
            (SELECT COUNT(*) FROM members) AS integrantes,
            (SELECT COUNT(*) FROM preferences) AS preferencias`
  )
  .get();
console.log("RESUMEN:", JSON.stringify(counts));
