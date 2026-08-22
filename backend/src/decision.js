import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { db } from "./db.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROMPT_PATH = join(__dirname, "prompts", "chefcito-system-prompt.txt");
const SYSTEM_PROMPT = readFileSync(PROMPT_PATH, "utf-8");

function formatAmount(value) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

const RECIPES = [
  {
    nombre: "Pollo al horno con papas y verduras",
    explicacion:
      "Es una comida base familiar: todos comparten el plato y se adaptan las porciones. Aprovecha gustos de Martina y Thomas (pollo, papas) y aporta variedad. Noah recibe una versión acorde a sus texturas.",
    adulto:
      "{nombre}: comés el pollo al horno con papas y verduras. Porción {porcion}. Ajustamos la proporción a tu objetivo (más proteína y verdura, o más proteína y carbohidratos según corresponda).",
    nino:
      "Noah: versión adaptada a sus alimentos seguros y textura aceptada (por ejemplo milanesas de pollo o nuggets con puré), sin forzar variedad ni presionarlo.",
    ingredientes: [
      { nombre: "Pollo", cantidadBase: 150, unidad: "g", categoria: "proteínas" },
      { nombre: "Papas", cantidadBase: 120, unidad: "g", categoria: "carbohidratos" },
      { nombre: "Verduras (zucchini/berenjena)", cantidadBase: 80, unidad: "g", categoria: "verduras" },
      { nombre: "Aceite", cantidadBase: 5, unidad: "ml", categoria: "otros" },
    ],
    pasos: [
      "Precalentá el horno a 200 °C.",
      "Condimentá el pollo y colocarlo en una bandeja con las papas y las verduras.",
      "Rociá todo con un poco de aceite.",
      "Horneá 35-40 minutos hasta que el pollo esté cocido y las papas doradas.",
      "Para Noah, prepará su porción rebozada (milanesa o nuggets) aparte, respetando su textura.",
    ],
    tiempos: { preparacion: 15, coccion: 40, total: 55 },
  },
  {
    nombre: "Milanesas de carne con puré y ensalada",
    explicacion:
      "Comida base que a Martina y Thomas les gusta (milanesas de carne, puré). Variedad respecto de opciones anteriores y preparación práctica. Noah obtiene su versión compatible.",
    adulto:
      "{nombre}: comés milanesas de carne con puré y ensalada. Porción {porcion}. Distribuimos el plato según tu objetivo (más proteína/verdura o más carbohidratos).",
    nino:
      "Noah: adaptamos a su textura segura — puré y una preparación rebozada que acepta (tipo milanesa o nuggets), respetando sus alimentos seguros.",
    ingredientes: [
      { nombre: "Carne molida", cantidadBase: 140, unidad: "g", categoria: "proteínas" },
      { nombre: "Puré (papa)", cantidadBase: 120, unidad: "g", categoria: "carbohidratos" },
      { nombre: "Huevo", cantidadBase: 0.5, unidad: "unidad", categoria: "proteínas" },
      { nombre: "Pan rallado", cantidadBase: 20, unidad: "g", categoria: "otros" },
      { nombre: "Ensalada", cantidadBase: 60, unidad: "g", categoria: "verduras" },
    ],
    pasos: [
      "Mezclá la carne con huevo y pan rallado, y formá las milanesas.",
      "Rebozalas en pan rallado y cocinalas en hornalla o horno.",
      "Herví las papas y pisalas para el puré.",
      "Prepará la ensalada lavando y cortando las verduras.",
      "Para Noah, serví puré y su milanesa por separado, sin mezclar.",
    ],
    tiempos: { preparacion: 20, coccion: 20, total: 40 },
  },
  {
    nombre: "Hamburguesas de pollo con arroz",
    explicacion:
      "Opción familiar que aprovecha gustos (hamburguesas de pollo, arroz). Cocción simple en hornalla/horno. Noah comparte base con ajuste de textura.",
    adulto:
      "{nombre}: comés hamburguesas de pollo con arroz. Porción {porcion}. Sumamos verduras al plato para equilibrar según tu objetivo.",
    nino:
      "Noah: hamburguesa de pollo (textura aceptada) con arroz solo, tal como suele preferirlo, sin mezclar ingredientes.",
    ingredientes: [
      { nombre: "Pollo picado", cantidadBase: 140, unidad: "g", categoria: "proteínas" },
      { nombre: "Arroz", cantidadBase: 70, unidad: "g", categoria: "carbohidratos" },
      { nombre: "Huevo", cantidadBase: 0.3, unidad: "unidad", categoria: "proteínas" },
      { nombre: "Pan rallado", cantidadBase: 15, unidad: "g", categoria: "otros" },
      { nombre: "Verduras", cantidadBase: 50, unidad: "g", categoria: "verduras" },
    ],
    pasos: [
      "Mezclá el pollo picado con huevo y pan rallado, y formá las hamburguesas.",
      "Cocinalas en hornalla o horno hasta dorar.",
      "Herví el arroz aparte.",
      "Salteá las verduras para sumar al plato de los adultos.",
      "Para Noah, serví la hamburguesa con arroz solo, sin verduras mezcladas.",
    ],
    tiempos: { preparacion: 15, coccion: 20, total: 35 },
  },
];

function pickRecipe(list) {
  const i = Math.floor(Math.random() * list.length);
  return list[i];
}

export function decide() {
  const family = db
    .prepare("SELECT id, nombre FROM families LIMIT 1")
    .get();
  const members = db
    .prepare(
      "SELECT id, nombre, portion_scale, es_nino FROM members WHERE family_id = ?"
    )
    .all(family.id);

  const recentRows = db
    .prepare(
      "SELECT plato FROM history WHERE fecha >= date('now', '-5 days')"
    )
    .all();
  const recent = new Set(recentRows.map((r) => r.plato));
  let available = RECIPES.filter((r) => !recent.has(r.nombre));
  if (available.length === 0) available = RECIPES;

  const recipe = pickRecipe(available);

  const today = new Date().toISOString().slice(0, 10);
  db.prepare("INSERT INTO history (fecha, plato) VALUES (?, ?)").run(
    today,
    recipe.nombre
  );

  const adaptaciones = {};
  for (const m of members) {
    const text = m.es_nino === 1 ? recipe.nino : recipe.adulto;
    adaptaciones[m.nombre] = text
      .replaceAll("{nombre}", m.nombre)
      .replaceAll("{porcion}", String(m.portion_scale));
  }

  const totalPortions = members.reduce((sum, m) => sum + m.portion_scale, 0);
  const ingredientes = recipe.ingredientes.map((ing) => ({
    nombre: ing.nombre,
    cantidad: formatAmount(ing.cantidadBase * totalPortions),
    unidad: ing.unidad,
  }));

  return {
    plato: recipe.nombre,
    explicacion: recipe.explicacion,
    adaptaciones,
    ingredientes,
    pasos: recipe.pasos,
    tiempos: recipe.tiempos,
    fallback: true,
    systemPromptLength: SYSTEM_PROMPT.length,
  };
}
