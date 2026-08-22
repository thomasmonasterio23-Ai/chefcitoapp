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
    systemPromptLength: SYSTEM_PROMPT.length,
  };
}
