import { readFileSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import { db } from "./db.js";
import dotenv from "dotenv";
import { GoogleGenerativeAI } from "@google/generative-ai";

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const PROMPT_PATH = join(__dirname, "prompts", "chefcito-system-prompt.txt");
const SYSTEM_PROMPT = readFileSync(PROMPT_PATH, "utf-8");

function formatAmount(value) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function normalize(s) {
  return s.toLowerCase().trim();
}

function matches(ingrediente, alimento) {
  const a = normalize(ingrediente);
  const b = normalize(alimento);
  if (!a || !b) return false;
  return a.includes(b) || b.includes(a);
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
  {
    nombre: "Pastas con crema de leche y champiñones",
    explicacion:
      "Aprovecha gustos de Martina (pastas, crema de leche, champiñones) y la flexibilidad de Thomas. Técnica simple en hornalla, sin horno. Noah recibe fideos solos con textura segura.",
    adulto:
      "{nombre}: comés pastas con crema de leche y champiñones. Porción {porcion}. Ajustamos la cantidad de crema y verduras según tu objetivo (más proteína/verdura o más carbohidratos).",
    nino:
      "Noah: fideos solos, tal como suele preferirlos, sin mezclar con la salsa, respetando su textura segura.",
    ingredientes: [
      { nombre: "Pastas", cantidadBase: 80, unidad: "g", categoria: "carbohidratos" },
      { nombre: "Champiñones", cantidadBase: 60, unidad: "g", categoria: "verduras" },
      { nombre: "Crema de leche", cantidadBase: 30, unidad: "ml", categoria: "otros" },
      { nombre: "Queso cremoso", cantidadBase: 25, unidad: "g", categoria: "proteínas" },
      { nombre: "Aceite", cantidadBase: 5, unidad: "ml", categoria: "otros" },
    ],
    pasos: [
      "Herví las pastas en agua con sal hasta que estén al dente.",
      "Salteá los champiñones en hornalla con un poco de aceite.",
      "Agregá la crema de leche y el queso cremoso, mezclá hasta integrar.",
      "Escurrí las pastas y mezclalas con la salsa para los adultos.",
      "Para Noah, serví una porción de fideos solos, sin salsa.",
    ],
    tiempos: { preparacion: 10, coccion: 15, total: 25 },
  },
  {
    nombre: "Tacos de pollo pata-muslo con verduras salteadas",
    explicacion:
      "Usa tacos y pollo pata-muslo que a Martina le gustan, con verduras salteadas. Thomas disfruta cualquier preparación y aporta variedad de técnica (hornalla). Noah recibe tortilla con pollo rebozado.",
    adulto:
      "{nombre}: comés tacos de pollo pata-muslo con verduras salteadas. Porción {porcion}. Distribuí más proteína y verdura o más carbohidratos según tu objetivo.",
    nino:
      "Noah: tortilla de grasa con pollo rebozado tipo milanesa, textura que acepta, sin verduras mezcladas.",
    ingredientes: [
      { nombre: "Pollo pata-muslo", cantidadBase: 150, unidad: "g", categoria: "proteínas" },
      { nombre: "Tortillas para tacos", cantidadBase: 1.5, unidad: "unidad", categoria: "carbohidratos" },
      { nombre: "Verduras salteadas", cantidadBase: 70, unidad: "g", categoria: "verduras" },
      { nombre: "Queso cremoso", cantidadBase: 20, unidad: "g", categoria: "proteínas" },
      { nombre: "Aceite", cantidadBase: 5, unidad: "ml", categoria: "otros" },
    ],
    pasos: [
      "Cortá el pollo pata-muslo en tiras y saltealo en hornalla con aceite.",
      "Salteá las verduras por separado.",
      "Calentá las tortillas en la hornalla.",
      "Armá los tacos con pollo, verduras y queso cremoso para los adultos.",
      "Para Noah, prepará la tortilla con una porción de pollo rebozado aparte.",
    ],
    tiempos: { preparacion: 15, coccion: 20, total: 35 },
  },
  {
    nombre: "Osobuco al horno con zapallo anco y papas",
    explicacion:
      "Receta que aprovecha el gusto de Martina por osobuco y zapallo anco, con papas. Cocción al horno para variar técnica. Thomas flexible y Noah con adaptación de puré.",
    adulto:
      "{nombre}: comés osobuco al horno con zapallo anco y papas. Porción {porcion}. Ajustá la proporción de carne y verduras según tu objetivo.",
    nino:
      "Noah: puré de zapallo/papa con una porción de carne tierna desmenuzada o su milanesa segura, sin forzar textura nueva.",
    ingredientes: [
      { nombre: "Osobuco", cantidadBase: 180, unidad: "g", categoria: "proteínas" },
      { nombre: "Zapallo anco", cantidadBase: 100, unidad: "g", categoria: "verduras" },
      { nombre: "Papas", cantidadBase: 100, unidad: "g", categoria: "carbohidratos" },
      { nombre: "Aceite", cantidadBase: 5, unidad: "ml", categoria: "otros" },
    ],
    pasos: [
      "Condimentá el osobuco y colocalo en una fuente con el zapallo y las papas en cubos.",
      "Rociá con aceite y llevá al horno a 180 °C.",
      "Horneá 60-70 minutos hasta que la carne esté tierna.",
      "Serví con el zapallo y las papas como acompañamiento.",
      "Para Noah, pisá una porción de zapallo/papa como puré y serví la carne desmenuzada bien tierna.",
    ],
    tiempos: { preparacion: 15, coccion: 65, total: 80 },
  },
  {
    nombre: "Albóndigas de pollo con berenjena y arroz",
    explicacion:
      "Combina albóndigas de pollo y berenjena que Martina disfruta, con arroz. Técnica en hornalla y variedad respecto a milanesas. Thomas y Noah comparten base con adaptación.",
    adulto:
      "{nombre}: comés albóndigas de pollo con berenjena y arroz. Porción {porcion}. Más proteína y verdura para Martina, más carbohidratos para Thomas.",
    nino:
      "Noah: albóndigas de pollo con arroz solo, sin berenjena mezclada, respetando que suele preferir arroz solo.",
    ingredientes: [
      { nombre: "Albóndigas de pollo", cantidadBase: 150, unidad: "g", categoria: "proteínas" },
      { nombre: "Berenjena", cantidadBase: 70, unidad: "g", categoria: "verduras" },
      { nombre: "Arroz", cantidadBase: 70, unidad: "g", categoria: "carbohidratos" },
      { nombre: "Salsa de tomate", cantidadBase: 40, unidad: "ml", categoria: "otros" },
      { nombre: "Aceite", cantidadBase: 5, unidad: "ml", categoria: "otros" },
    ],
    pasos: [
      "Formá las albóndigas de pollo y saltealas en hornalla hasta dorar.",
      "Agregá la berenjena en cubos y la salsa, cociná 10 minutos.",
      "Herví el arroz aparte.",
      "Serví las albóndigas con berenjena y arroz para los adultos.",
      "Para Noah, serví albóndigas con arroz solo, sin berenjena.",
    ],
    tiempos: { preparacion: 20, coccion: 20, total: 40 },
  },
  {
    nombre: "Merluza a la romana con papas fritas y puré",
    explicacion:
      "Aprovecha alimentos seguros de Noah (merluza a la romana, papas fritas, puré) y gustos de Martina por papas y rebozados. Técnica rebozada en hornalla, distinta a horno. Thomas comparte sin problema.",
    adulto:
      "{nombre}: comés merluza a la romana con papas fritas y puré. Porción {porcion}. Ajustá la porción de pescado y guarnición según tu objetivo.",
    nino:
      "Noah: merluza a la romana con papas fritas o puré, preparaciones que acepta sin presión, por separado.",
    ingredientes: [
      { nombre: "Merluza", cantidadBase: 150, unidad: "g", categoria: "proteínas" },
      { nombre: "Papas", cantidadBase: 120, unidad: "g", categoria: "carbohidratos" },
      { nombre: "Huevo", cantidadBase: 0.5, unidad: "unidad", categoria: "proteínas" },
      { nombre: "Pan rallado", cantidadBase: 20, unidad: "g", categoria: "otros" },
      { nombre: "Aceite", cantidadBase: 10, unidad: "ml", categoria: "otros" },
    ],
    pasos: [
      "Rebozá la merluza pasándola por huevo y pan rallado.",
      "Freí o dorá en hornalla con un poco de aceite hasta que esté dorada.",
      "Freí o dorá las papas aparte y prepará puré con otra porción si querés.",
      "Serví la merluza con papas fritas y puré para los adultos.",
      "Para Noah, serví su porción por separado, sin mezclar.",
    ],
    tiempos: { preparacion: 15, coccion: 15, total: 30 },
  },
  {
    nombre: "Costeletas de cerdo con zucchini y champiñones",
    explicacion:
      "Usa costeletas de cerdo, zucchini y champiñones que Martina prefiere, salteados en hornalla. Varía proteína (cerdo) y verduras respecto a días anteriores. Noah con adaptación rebozada.",
    adulto:
      "{nombre}: comés costeletas de cerdo con zucchini y champiñones. Porción {porcion}. Más verdura para Martina, más carbohidratos acompañando para Thomas.",
    nino:
      "Noah: costeleta rebozada tipo milanesa con puré o arroz solo, textura segura sin verduras mezcladas.",
    ingredientes: [
      { nombre: "Costeletas de cerdo", cantidadBase: 150, unidad: "g", categoria: "proteínas" },
      { nombre: "Zucchini", cantidadBase: 60, unidad: "g", categoria: "verduras" },
      { nombre: "Champiñones", cantidadBase: 50, unidad: "g", categoria: "verduras" },
      { nombre: "Arroz", cantidadBase: 60, unidad: "g", categoria: "carbohidratos" },
      { nombre: "Aceite", cantidadBase: 5, unidad: "ml", categoria: "otros" },
    ],
    pasos: [
      "Salteá las costeletas en hornalla con un poco de aceite hasta dorar.",
      "Agregá el zucchini y los champiñones en láminas, salteá 5 minutos.",
      "Herví el arroz aparte como acompañamiento para los adultos.",
      "Serví las costeletas con las verduras y arroz.",
      "Para Noah, rebozá una porción de cerdo y servila con puré o arroz solo.",
    ],
    tiempos: { preparacion: 15, coccion: 20, total: 35 },
  },
  {
    nombre: "Roast beef al horno con zapallo brasilero y verduras salteadas",
    explicacion:
      "Aprovecha roast beef, zapallo brasilero y verduras salteadas que Martina disfruta. Cocción al horno, proteína distinta (carne magra) para rotar. Buena aceptación familiar.",
    adulto:
      "{nombre}: comés roast beef al horno con zapallo brasilero y verduras salteadas. Porción {porcion}. Ajustá la porción de carne y verduras según tu objetivo.",
    nino:
      "Noah: porción de roast beef tierno en tiras finas o rebozado, con papas o puré, sin forzar verduras nuevas.",
    ingredientes: [
      { nombre: "Roast beef", cantidadBase: 150, unidad: "g", categoria: "proteínas" },
      { nombre: "Zapallo brasilero", cantidadBase: 100, unidad: "g", categoria: "verduras" },
      { nombre: "Verduras salteadas", cantidadBase: 70, unidad: "g", categoria: "verduras" },
      { nombre: "Papas", cantidadBase: 80, unidad: "g", categoria: "carbohidratos" },
      { nombre: "Aceite", cantidadBase: 5, unidad: "ml", categoria: "otros" },
    ],
    pasos: [
      "Condimentá el roast beef y colocalo en una fuente con el zapallo en cubos y papas.",
      "Rociá con aceite y horneá a 190 °C por 40 minutos.",
      "Salteá las verduras aparte en hornalla.",
      "Serví el roast beef en fetas con el zapallo y verduras.",
      "Para Noah, cortá una porción en tiras finas o rebozá y serví con papas.",
    ],
    tiempos: { preparacion: 15, coccion: 40, total: 55 },
  },
];

function pickRecipe(list) {
  const i = Math.floor(Math.random() * list.length);
  return list[i];
}

function buildGeminiPrompt(family, members, prefs, recent) {
  const memberBlocks = members
    .map((m) => {
      const mprefs = prefs.filter((p) => p.member_id === m.id);
      const byTipo = (tipo) =>
        mprefs
          .filter((p) => p.tipo === tipo)
          .map((p) => p.alimento)
          .join(", ") || "ninguno";
      return `- ${m.nombre} (${m.es_nino ? "niño" : "adulto"}, porción ${m.portion_scale}${m.plan_nutricional ? `, plan: ${m.plan_nutricional}` : ""})
  Gustos (like): ${byTipo("like")}
  Disgustos (dislike): ${byTipo("dislike")}
  Alimentos seguros (safe_food): ${byTipo("safe_food")}
  Evitar (avoid): ${byTipo("avoid")}
  Prohibido (cannot_eat): ${byTipo("cannot_eat")}`;
    })
    .join("\n");

  const historial = recent.length ? recent.map((r) => r.plato).join(", ") : "ninguno";

  return `${SYSTEM_PROMPT}

---
CONTEXTO ACTUAL - NO inventes, usa solo estos datos:

Familia: ${family.nombre}
Equipamiento: ${family.equipamiento}
Refrigeración: ${family.refrigeracion ? "sí" : "no"}

Integrantes:
${memberBlocks}

Historial últimos 5 días (evitar repetir): ${historial}

INSTRUCCIÓN:
Decide UNA comida base con adaptaciones SOLO si son necesarias, siguiendo todas las reglas del prompt de Chefcito (una comida base, priorizar aceptación del niño, adaptaciones por porción/distribución, evitar repeticiones).
Responde SOLO con JSON válido, sin markdown ni texto extra, con esta estructura exacta:
{
  "plato": "string - nombre del plato",
  "explicacion": "string breve por qué se eligió",
  "adaptaciones": { "Martina": "string", "Thomas": "string", "Noah": "string" },
  "ingredientes": [ {"nombre": "string", "cantidad": "string número", "unidad": "g|ml|unidad|cucharadas|tazas", "categoria": "proteínas|verduras|carbohidratos|otros"} ],
  "pasos": ["string", "string"],
  "tiempos": {"preparacion": 15, "coccion": 20, "total": 35}
}
IMPORTANTE: Las cantidades de "ingredientes" deben ser para UNA porción estándar (portion_scale=1.0), no para la familia completa. El backend las escalará automáticamente según la suma total de porciones.
Reglas JSON: plato no debe contener alimentos cannot_eat, prioriza safe_food/like (especialmente de niños), evita avoid/dislike, variedad real. No uses markdown, solo JSON puro.`;
}

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) throw new Error("GEMINI_API_KEY vacía");

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-3.5-flash-lite" });

  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout Gemini 8s")), 8000));

  const geminiPromise = model.generateContent(prompt).then((result) => result.response.text());

  const text = await Promise.race([geminiPromise, timeout]);

  let jsonStr = text.trim();
  const codeBlock = jsonStr.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (codeBlock) jsonStr = codeBlock[1];
  const start = jsonStr.indexOf("{");
  const end = jsonStr.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("Respuesta Gemini sin JSON");
  jsonStr = jsonStr.slice(start, end + 1);
  const data = JSON.parse(jsonStr);
  return data;
}

function validateGeminiResponse(data, members) {
  if (!data || typeof data.plato !== "string" || !data.plato.trim()) throw new Error("plato inválido");
  if (typeof data.explicacion !== "string" || !data.explicacion.trim()) throw new Error("explicacion inválida");
  if (!data.adaptaciones || typeof data.adaptaciones !== "object") throw new Error("adaptaciones inválidas");
  if (!Array.isArray(data.ingredientes) || data.ingredientes.length === 0) throw new Error("ingredientes inválidos");
  for (const ing of data.ingredientes) {
    if (!ing.nombre || !ing.cantidad || !ing.unidad || !ing.categoria) throw new Error("ingrediente incompleto");
  }
  if (!Array.isArray(data.pasos) || data.pasos.length === 0) throw new Error("pasos inválidos");
  if (!data.tiempos || typeof data.tiempos.preparacion !== "number" || typeof data.tiempos.coccion !== "number" || typeof data.tiempos.total !== "number")
    throw new Error("tiempos inválidos");
  // Validar que adaptaciones cubra al menos a los miembros (puede tener más)
  for (const m of members) {
    if (!data.adaptaciones[m.nombre]) throw new Error(`falta adaptación para ${m.nombre}`);
  }
  return data;
}

function fallbackDecide() {
  const family = db.prepare("SELECT id, nombre FROM families LIMIT 1").get();
  if (!family) throw new Error("No hay familia cargada");
  const members = db
    .prepare("SELECT id, nombre, portion_scale, es_nino FROM members WHERE family_id = ?")
    .all(family.id);

  const memberIds = members.map((m) => m.id);
  const prefs =
    memberIds.length > 0
      ? db
          .prepare(`SELECT member_id, tipo, alimento FROM preferences WHERE member_id IN (${memberIds.map(() => "?").join(",")})`)
          .all(...memberIds)
      : [];

  const cannotEatAlimentos = prefs.filter((p) => p.tipo === "cannot_eat").map((p) => p.alimento);
  const likeAlimentos = prefs.filter((p) => p.tipo === "like").map((p) => p.alimento);
  const safeFoodAlimentos = prefs.filter((p) => p.tipo === "safe_food").map((p) => p.alimento);
  const avoidAlimentos = prefs.filter((p) => p.tipo === "avoid").map((p) => p.alimento);
  const dislikeAlimentos = prefs.filter((p) => p.tipo === "dislike").map((p) => p.alimento);
  const childIds = new Set(members.filter((m) => m.es_nino === 1).map((m) => m.id));
  const childSafeFoods = prefs.filter((p) => p.tipo === "safe_food" && childIds.has(p.member_id)).map((p) => p.alimento);

  function recipeHasCannotEat(recipe) {
    return recipe.ingredientes.some((ing) => cannotEatAlimentos.some((al) => matches(ing.nombre, al)));
  }

  let cannotFiltered = RECIPES.filter((r) => !recipeHasCannotEat(r));
  if (cannotFiltered.length === 0) {
    throw new Error("No hay recetas seguras: todas contienen alimentos prohibidos (cannot_eat)");
  }

  const recentRows = db.prepare("SELECT plato FROM history WHERE fecha >= date('now', '-5 days')").all();
  const recent = new Set(recentRows.map((r) => r.plato));
  let available = cannotFiltered.filter((r) => !recent.has(r.nombre));
  if (available.length === 0) available = cannotFiltered;

  function scoreRecipe(recipe) {
    let score = 0;
    for (const ing of recipe.ingredientes) {
      const name = ing.nombre;
      if (likeAlimentos.some((a) => matches(name, a))) score += 1;
      if (safeFoodAlimentos.some((a) => matches(name, a))) score += 2;
      if (childSafeFoods.some((a) => matches(name, a))) score += 1;
      if (avoidAlimentos.some((a) => matches(name, a))) score -= 1;
      if (dislikeAlimentos.some((a) => matches(name, a))) score -= 1;
    }
    return score;
  }

  let recipe;
  if (available.length === 1) {
    recipe = available[0];
  } else {
    const scored = available.map((r) => ({ r, score: scoreRecipe(r) }));
    const maxScore = Math.max(...scored.map((s) => s.score));
    const top = scored.filter((s) => s.score === maxScore).map((s) => s.r);
    recipe = pickRecipe(top);
  }

  const today = new Date().toISOString().slice(0, 10);
  db.prepare("INSERT INTO history (fecha, plato) VALUES (?, ?)").run(today, recipe.nombre);

  const adaptaciones = {};
  for (const m of members) {
    const text = m.es_nino === 1 ? recipe.nino : recipe.adulto;
    adaptaciones[m.nombre] = text.replaceAll("{nombre}", m.nombre).replaceAll("{porcion}", String(m.portion_scale));
  }

  const totalPortions = members.reduce((sum, m) => sum + m.portion_scale, 0);
  const ingredientes = recipe.ingredientes.map((ing) => ({
    nombre: ing.nombre,
    cantidad: formatAmount(ing.cantidadBase * totalPortions),
    unidad: ing.unidad,
    categoria: ing.categoria,
  }));

  return {
    plato: recipe.nombre,
    explicacion: recipe.explicacion,
    adaptaciones,
    ingredientes,
    pasos: recipe.pasos,
    tiempos: recipe.tiempos,
    fallback: true,
    fuente: "fallback",
    systemPromptLength: SYSTEM_PROMPT.length,
  };
}

export async function decide() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return fallbackDecide();
  }

  try {
    const family = db.prepare("SELECT id, nombre, equipamiento, refrigeracion FROM families LIMIT 1").get();
    if (!family) return fallbackDecide();
    const members = db.prepare("SELECT id, nombre, portion_scale, es_nino, plan_nutricional FROM members WHERE family_id = ?").all(family.id);
    const memberIds = members.map((m) => m.id);
    const prefs =
      memberIds.length > 0
        ? db
            .prepare(`SELECT member_id, tipo, alimento FROM preferences WHERE member_id IN (${memberIds.map(() => "?").join(",")})`)
            .all(...memberIds)
        : [];
    const recent = db.prepare("SELECT plato FROM history WHERE fecha >= date('now', '-5 days')").all();

    const prompt = buildGeminiPrompt(family, members, prefs, recent);
    const data = await callGemini(prompt);

    // Validar estructura
    validateGeminiResponse(data, members);

    // Validar cannot_eat: ningún ingrediente puede contener prohibido
    const cannotEatAlimentos = prefs.filter((p) => p.tipo === "cannot_eat").map((p) => p.alimento);
    const hasProhibited = data.ingredientes.some((ing) => cannotEatAlimentos.some((al) => matches(ing.nombre, al)));
    if (hasProhibited) throw new Error("Gemini propuso ingrediente prohibido (cannot_eat)");

    // Escalar ingredientes por porción total (mismo cálculo que fallback) - Gemini devuelve para 1 porción
    const totalPortions = members.reduce((sum, m) => sum + m.portion_scale, 0);
    const escalados = data.ingredientes.map((ing) => {
      let cantidadNum = Number(ing.cantidad);
      if (!Number.isFinite(cantidadNum)) {
        console.warn(`[Gemini] cantidad no numérica para ${ing.nombre}: ${ing.cantidad}, usando 100 por defecto`);
        cantidadNum = 100;
      }
      return {
        ...ing,
        cantidad: formatAmount(cantidadNum * totalPortions),
      };
    });

    // Guardar historial y adaptar formato final (mantener misma estructura que fallback)
    const today = new Date().toISOString().slice(0, 10);
    db.prepare("INSERT INTO history (fecha, plato) VALUES (?, ?)").run(today, data.plato);

    // Si Gemini no devolvió adaptaciones para todos, completar con fallback style
    const adaptaciones = {};
    for (const m of members) {
      adaptaciones[m.nombre] = data.adaptaciones[m.nombre] || `${m.nombre}: adaptación según tu porción ${m.portion_scale}.`;
    }

    return {
      plato: data.plato,
      explicacion: data.explicacion,
      adaptaciones,
      ingredientes: escalados,
      pasos: data.pasos,
      tiempos: data.tiempos,
      fallback: false,
      fuente: "gemini",
      systemPromptLength: SYSTEM_PROMPT.length,
    };
  } catch (e) {
    return fallbackDecide();
  }
}
