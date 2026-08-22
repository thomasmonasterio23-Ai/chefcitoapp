import { useEffect, useState } from "react";
import {
  Heart,
  ThumbsDown,
  ShoppingBasket,
  ChefHat,
  Clock,
  ShoppingCart,
  History,
  Home,
  Sparkles,
  Pencil,
  Trash2,
  UserPlus,
  Users,
  HeartPulse,
} from "lucide-react";

const API_URL = "http://localhost:4000/api/family";
const DECIDE_URL = "http://localhost:4000/api/decide";
const HISTORY_URL = "http://localhost:4000/api/history";

function avatarStyle(nombre) {
  const map = {
    Martina: { bg: "#FF7A30", color: "#FFFFFF" },
    Thomas: { bg: "#D01F00", color: "#FFFFFF" },
    Noah: { bg: "#FFB088", color: "#7A1F00" },
  };
  return map[nombre] || { bg: "#FFE1C7", color: "#7A2E00" };
}

function getDishEmoji(nombre) {
  const n = (nombre || "").toLowerCase();
  if (n.includes("pollo")) return "🍗";
  if (n.includes("milanesa")) return "🍖";
  if (n.includes("hamburguesa")) return "🍔";
  if (n.includes("carne")) return "🥩";
  if (n.includes("pasta") || n.includes("fideo")) return "🍝";
  if (n.includes("guiso") || n.includes("estofado")) return "🥘";
  if (n.includes("arroz")) return "🍚";
  if (n.includes("taco")) return "🌮";
  if (n.includes("puré") || n.includes("pure")) return "🥔";
  if (n.includes("merluza") || n.includes("pescado")) return "🐟";
  return "🍽️";
}

function getCategoryEmoji(categoria) {
  const c = (categoria || "").toLowerCase();
  if (c === "proteínas" || c === "proteinas") return "🥩";
  if (c === "verduras") return "🥦";
  if (c === "carbohidratos") return "🍚";
  return "🧂";
}

export default function App() {
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [decision, setDecision] = useState(null);
  const [deciding, setDeciding] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [decideError, setDecideError] = useState(null);
  const [comprados, setComprados] = useState({});

  const [view, setView] = useState("inicio");
  const [history, setHistory] = useState([]);

  const [editingMemberId, setEditingMemberId] = useState(null);
  const [newLike, setNewLike] = useState({});
  const [newDislike, setNewDislike] = useState({});
  const [newPlan, setNewPlan] = useState({});

  const [showAddMember, setShowAddMember] = useState(false);
  const [newMemberNombre, setNewMemberNombre] = useState("");
  const [newMemberEsNino, setNewMemberEsNino] = useState(false);
  const [newMemberPorcion, setNewMemberPorcion] = useState("1.0");

  function loadHistory() {
    fetch(HISTORY_URL)
      .then((r) => r.json())
      .then((data) => setHistory(data))
      .catch(() => {});
  }

  function loadFamilies() {
    fetch(API_URL)
      .then((r) => r.json())
      .then((data) => setFamilies(data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    loadFamilies();
  }, []);

  async function handleAdd(memberId, tipo) {
    const draft =
      tipo === "like"
        ? (newLike[memberId] || "").trim()
        : (newDislike[memberId] || "").trim();
    if (!draft) return;
    await fetch(`http://localhost:4000/api/members/${memberId}/preferences`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tipo, alimento: draft }),
    });
    if (tipo === "like") setNewLike((p) => ({ ...p, [memberId]: "" }));
    else setNewDislike((p) => ({ ...p, [memberId]: "" }));
    loadFamilies();
  }

  async function handleDelete(prefId) {
    await fetch(`http://localhost:4000/api/preferences/${prefId}`, {
      method: "DELETE",
    });
    loadFamilies();
  }

  async function handleAddMember() {
    const nombre = newMemberNombre.trim();
    if (!nombre) return;
    const porcion = Number(newMemberPorcion);
    const familyId = families[0]?.id;
    await fetch("http://localhost:4000/api/members", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nombre,
        es_nino: newMemberEsNino,
        portion_scale: Number.isFinite(porcion) && porcion > 0 ? porcion : newMemberEsNino ? 0.75 : 1.0,
        family_id: familyId,
      }),
    });
    setNewMemberNombre("");
    setNewMemberEsNino(false);
    setNewMemberPorcion("1.0");
    setShowAddMember(false);
    loadFamilies();
  }

  async function handleDeleteMember(memberId, nombre) {
    if (!window.confirm(`¿Seguro que querés eliminar a ${nombre}?`)) return;
    await fetch(`http://localhost:4000/api/members/${memberId}`, {
      method: "DELETE",
    });
    if (editingMemberId === memberId) setEditingMemberId(null);
    setNewPlan((prev) => {
      const n = { ...prev };
      delete n[memberId];
      return n;
    });
    loadFamilies();
  }

  async function decidir() {
    setDeciding(true);
    setThinking(true);
    setDecideError(null);
    const delay = new Promise((r) => setTimeout(r, 1400));
    try {
      const fetchPromise = fetch(DECIDE_URL, { method: "POST" }).then((r) => r.json());
      const [data] = await Promise.all([fetchPromise, delay]);
      if (data.error) throw new Error(data.error);
      setDecision(data);
      setComprados({});
      loadHistory();
    } catch (e) {
      setDecideError(e.message);
    } finally {
      setThinking(false);
      setDeciding(false);
    }
  }

  const familiaNombre = families[0]?.nombre || "";

  return (
    <div className="min-h-screen bg-[#F5EDE0] text-stone-800 antialiased">
      <header className="sticky top-0 z-20 border-b border-[#E9DDC8] bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-2.5 sm:gap-4 sm:px-6 sm:py-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FF7A30] shadow-sm sm:h-10 sm:w-10 sm:rounded-2xl">
              <svg viewBox="0 0 36 36" className="h-5 w-5 sm:h-6 sm:w-6" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <circle cx="10" cy="12" r="6" fill="white" />
                <circle cx="18" cy="9.5" r="7" fill="white" />
                <circle cx="26" cy="12" r="6" fill="white" />
                <rect x="10" y="15" width="16" height="9" rx="2" fill="white" />
                <rect x="12" y="22.5" width="12" height="2.5" rx="1" fill="#FF7A30" />
              </svg>
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#FF7A30] sm:text-3xl">
                Chefcito
              </h1>
              {familiaNombre && (
                <p className="hidden text-xs font-semibold tracking-wide text-stone-500 sm:block">
                  {familiaNombre}
                </p>
              )}
            </div>
          </div>
          <nav className="flex items-center gap-1 sm:gap-1.5">
            <button
              onClick={() => setView("inicio")}
              className={
                "inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-semibold transition sm:px-3.5 sm:py-2 " +
                (view === "inicio"
                  ? "bg-[#FF7A30] text-white shadow-md"
                  : "border border-[#E9DDC8] bg-white text-stone-600 hover:bg-[#F5EDE0]")
              }
            >
              <Home size={16} />
              <span className="hidden sm:inline">Inicio</span>
            </button>
            <button
              onClick={() => setView("familia")}
              className={
                "inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-semibold transition sm:px-3.5 sm:py-2 " +
                (view === "familia"
                  ? "bg-[#FF7A30] text-white shadow-md"
                  : "border border-[#E9DDC8] bg-white text-stone-600 hover:bg-[#F5EDE0]")
              }
            >
              <Users size={16} />
              <span className="hidden sm:inline">Familia</span>
            </button>
            <button
              onClick={() => setView("compras")}
              className={
                "inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-semibold transition sm:px-3.5 sm:py-2 " +
                (view === "compras"
                  ? "bg-[#FF7A30] text-white shadow-md"
                  : "border border-[#E9DDC8] bg-white text-stone-600 hover:bg-[#F5EDE0]")
              }
            >
              <ShoppingCart size={16} />
              <span className="hidden sm:inline">Compras</span>
            </button>
            <button
              onClick={() => {
                setView("historial");
                loadHistory();
              }}
              className={
                "inline-flex items-center justify-center gap-1.5 rounded-full px-2.5 py-2 text-sm font-semibold transition sm:px-3.5 sm:py-2 " +
                (view === "historial"
                  ? "bg-[#FF7A30] text-white shadow-md"
                  : "border border-[#E9DDC8] bg-white text-stone-600 hover:bg-[#F5EDE0]")
              }
            >
              <History size={16} />
              <span className="hidden sm:inline">Historial</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-4 sm:px-6 sm:py-6">
        {view === "historial" ? (
          <section className="mx-auto max-w-3xl rounded-[22px] border border-[#E9DDC8] bg-white p-6 shadow-sm">
            <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight text-stone-900">
              <History size={20} className="text-[#FF7A30]" />
              Historial
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Comidas decididas, de más reciente a más antigua.
            </p>
            <div className="mt-5">
              {history.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-[#E9DDC8] bg-[#F5EDE0]/60 px-4 py-6 text-center text-sm text-stone-500">
                  Todavía no hay comidas guardadas.
                </p>
              ) : (
                <ul className="flex flex-col gap-2.5">
                  {history.map((h) => (
                    <li
                      key={h.id}
                      className="flex items-center justify-between rounded-xl border border-[#E9DDC8] bg-[#F5EDE0]/40 px-4 py-3"
                    >
                      <span className="text-sm font-semibold text-stone-800">{h.plato}</span>
                      <span className="rounded-full bg-white px-3 py-1 text-xs font-medium text-stone-500 shadow-sm">
                        {h.fecha}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        ) : view === "familia" ? (
          <>
            {loading && (
              <p className="text-center text-sm text-stone-500">Cargando…</p>
            )}
            {error && (
              <p className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-center text-sm text-[#D01F00]">
                No se pudo cargar: {error}
              </p>
            )}
            <div className="mx-auto flex max-w-3xl flex-col gap-5">
              {families.map((f) => (
                <section
                  key={f.id}
                  className="rounded-[22px] border border-[#E9DDC8] bg-white p-5 shadow-sm"
                >
                  <div className="border-b border-[#F5EDE0] pb-3">
                    <h2 className="text-lg font-bold tracking-tight text-stone-900">
                      {f.nombre}
                    </h2>
                    <p className="mt-0.5 text-xs text-stone-500">
                      {f.members.length} integrantes · porciones y preferencias
                    </p>
                  </div>
                  <div className="mt-4 flex flex-col gap-3">
                    {f.members.map((m) => {
                      const gustos = m.preferences.filter((p) => p.tipo === "like");
                      const disgustos = m.preferences.filter(
                        (p) => p.tipo === "dislike"
                      );
                      const isEditing = editingMemberId === m.id;
                      const av = avatarStyle(m.nombre);
                      return (
                        <div key={m.id} className="rounded-xl border border-[#E9DDC8] bg-[#FFFBF5] p-4 shadow-sm">
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5">
                              <div
                                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold shadow-sm"
                                style={{ backgroundColor: av.bg, color: av.color }}
                              >
                                {m.nombre.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div className="flex items-center gap-2">
                                  <h3 className="text-sm font-bold text-stone-900">{m.nombre}</h3>
                                  {m.es_nino === 1 && (
                                    <span className="rounded-full bg-[#FF7A30]/15 px-2 py-0.5 text-[11px] font-semibold text-[#FF7A30]">
                                      niño
                                    </span>
                                  )}
                                </div>
                                <p className="text-xs font-medium text-stone-500">
                                  Porción: {m.portion_scale}
                                </p>
                              </div>
                            </div>
                            <div className="flex gap-1.5">
                              <button
                                onClick={async () => {
                                  if (isEditing) {
                                    const current = m.plan_nutricional || "";
                                    const draft = newPlan[m.id];
                                    const value = draft !== undefined ? draft : current;
                                    if (value !== current) {
                                      await fetch(`http://localhost:4000/api/members/${m.id}`, {
                                        method: "PUT",
                                        headers: { "Content-Type": "application/json" },
                                        body: JSON.stringify({ plan_nutricional: value }),
                                      });
                                      loadFamilies();
                                    }
                                    setNewPlan((prev) => {
                                      const n = { ...prev };
                                      delete n[m.id];
                                      return n;
                                    });
                                  } else {
                                    setNewPlan((prev) => ({ ...prev, [m.id]: m.plan_nutricional || "" }));
                                  }
                                  setEditingMemberId(isEditing ? null : m.id);
                                }}
                                className={
                                  "inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition " +
                                  (isEditing
                                    ? "bg-stone-900 text-white shadow-sm"
                                    : "border border-[#E9DDC8] bg-white text-stone-700 hover:bg-[#F5EDE0]")
                                }
                              >
                                <Pencil size={12} />
                                {isEditing ? "Listo" : "Editar"}
                              </button>
                              <button
                                onClick={() => handleDeleteMember(m.id, m.nombre)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#FFB3B3] bg-white px-3 py-1.5 text-xs font-semibold text-[#D01F00] transition hover:bg-red-50"
                              >
                                <Trash2 size={12} />
                                Eliminar
                              </button>
                            </div>
                          </div>

                                <div className="mt-3 rounded-lg border border-[#E9DDC8] bg-white px-3 py-2.5">
                                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FF7A30]">
                                    <HeartPulse size={12} className="text-[#D01F00]" />
                                    Plan nutricional
                                  </p>
                                  {isEditing ? (
                                    <textarea
                                      value={newPlan[m.id] !== undefined ? newPlan[m.id] : (m.plan_nutricional || "")}
                                      onChange={(e) =>
                                        setNewPlan((prev) => ({ ...prev, [m.id]: e.target.value }))
                                      }
                                      placeholder="Ej: Máx. 1800 calorías, evitar frituras"
                                      rows={2}
                                      className="mt-2 w-full rounded-xl border border-[#E9DDC8] bg-white px-3 py-2 text-xs outline-none placeholder:text-stone-400 focus:border-[#FF7A30] focus:ring-2 focus:ring-[#FF7A30]/20"
                                    />
                                  ) : (
                                    <>
                                      <p className="mt-1.5 text-xs leading-relaxed text-stone-700">
                                        {m.plan_nutricional ? (
                                          m.plan_nutricional
                                        ) : (
                                          <span className="text-stone-400">Sin plan</span>
                                        )}
                                      </p>
                                      <p className="mt-1 text-[11px] italic text-stone-400">
                                        (próximamente Chefcito usará esto para decidir)
                                      </p>
                                    </>
                                  )}
                                </div>

                                <div className="mt-3 grid grid-cols-2 gap-4">
                            <div>
                              <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-emerald-700">
                                <Heart size={12} className="text-emerald-600" />
                                Gustos
                              </p>
                              <ul className="mt-2 flex flex-col gap-1.5 text-sm text-stone-700">
                                {gustos.length ? (
                                  gustos.map((p) => (
                                    <li
                                      key={p.id}
                                      className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 shadow-sm"
                                    >
                                      <span className="text-xs text-stone-800">{p.alimento}</span>
                                      {isEditing && (
                                        <button
                                          onClick={() => handleDelete(p.id)}
                                          className="ml-1.5 rounded-full bg-red-50 px-1.5 py-0.5 text-xs font-bold text-[#D01F00] transition hover:bg-red-100"
                                          title="Eliminar gusto"
                                        >
                                          ×
                                        </button>
                                      )}
                                    </li>
                                  ))
                                ) : (
                                  <li className="rounded-lg bg-white px-2.5 py-1.5 text-xs text-stone-400 shadow-sm">
                                    —
                                  </li>
                                )}
                              </ul>
                              {isEditing && (
                                <div className="mt-2 flex gap-1.5">
                                  <input
                                    value={newLike[m.id] || ""}
                                    onChange={(e) =>
                                      setNewLike((prev) => ({
                                        ...prev,
                                        [m.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Nuevo gusto"
                                    className="flex-1 rounded-full border border-[#E9DDC8] bg-white px-2.5 py-1.5 text-xs outline-none placeholder:text-stone-400 focus:border-[#FF7A30] focus:ring-2 focus:ring-[#FF7A30]/20"
                                  />
                                  <button
                                    onClick={() => handleAdd(m.id, "like")}
                                    className="rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                                  >
                                    Agregar
                                  </button>
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="flex items-center gap-1 text-xs font-bold uppercase tracking-widest text-[#D01F00]">
                                <ThumbsDown size={12} />
                                Disgustos
                              </p>
                              <ul className="mt-2 flex flex-col gap-1.5 text-sm text-stone-700">
                                {disgustos.length ? (
                                  disgustos.map((p) => (
                                    <li
                                      key={p.id}
                                      className="flex items-center justify-between rounded-lg bg-white px-2.5 py-1.5 shadow-sm"
                                    >
                                      <span className="text-xs text-stone-800">{p.alimento}</span>
                                      {isEditing && (
                                        <button
                                          onClick={() => handleDelete(p.id)}
                                          className="ml-1.5 rounded-full bg-red-50 px-1.5 py-0.5 text-xs font-bold text-[#D01F00] transition hover:bg-red-100"
                                          title="Eliminar disgusto"
                                        >
                                          ×
                                        </button>
                                      )}
                                    </li>
                                  ))
                                ) : (
                                  <li className="rounded-lg bg-white px-2.5 py-1.5 text-xs text-stone-400 shadow-sm">
                                    —
                                  </li>
                                )}
                              </ul>
                              {isEditing && (
                                <div className="mt-2 flex gap-1.5">
                                  <input
                                    value={newDislike[m.id] || ""}
                                    onChange={(e) =>
                                      setNewDislike((prev) => ({
                                        ...prev,
                                        [m.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Nuevo disgusto"
                                    className="flex-1 rounded-full border border-[#E9DDC8] bg-white px-2.5 py-1.5 text-xs outline-none placeholder:text-stone-400 focus:border-[#FF7A30] focus:ring-2 focus:ring-[#FF7A30]/20"
                                  />
                                  <button
                                    onClick={() => handleAdd(m.id, "dislike")}
                                    className="rounded-full bg-[#D01F00] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#B81B00]"
                                  >
                                    Agregar
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}

              <div className="rounded-[22px] border border-dashed border-[#E9DDC8] bg-white p-4 shadow-sm">
                {!showAddMember ? (
                  <button
                    onClick={() => setShowAddMember(true)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#E9DDC8] bg-[#F5EDE0]/50 px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-[#F5EDE0]"
                  >
                    <UserPlus size={16} className="text-[#FF7A30]" />
                    Agregar integrante
                  </button>
                ) : (
                  <div className="flex flex-col gap-3">
                    <p className="flex items-center gap-2 text-sm font-bold text-stone-900">
                      <UserPlus size={14} className="text-[#FF7A30]" />
                      Nuevo integrante
                    </p>
                    <input
                      value={newMemberNombre}
                      onChange={(e) => setNewMemberNombre(e.target.value)}
                      placeholder="Nombre"
                      className="rounded-xl border border-[#E9DDC8] bg-white px-3 py-2 text-sm outline-none placeholder:text-stone-400 focus:border-[#FF7A30] focus:ring-2 focus:ring-[#FF7A30]/20"
                    />
                    <label className="flex items-center gap-2 text-sm font-medium text-stone-700">
                      <input
                        type="checkbox"
                        checked={newMemberEsNino}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setNewMemberEsNino(checked);
                          setNewMemberPorcion(checked ? "0.75" : "1.0");
                        }}
                        className="h-4 w-4 accent-[#FF7A30]"
                      />
                      Es niño
                    </label>
                    <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-widest text-stone-500">
                      Porción
                      <input
                        type="number"
                        step="0.25"
                        min="0.25"
                        value={newMemberPorcion}
                        onChange={(e) => setNewMemberPorcion(e.target.value)}
                        className="rounded-xl border border-[#E9DDC8] bg-white px-3 py-2 text-sm font-normal normal-case tracking-normal text-stone-800 outline-none focus:border-[#FF7A30] focus:ring-2 focus:ring-[#FF7A30]/20"
                      />
                    </label>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={handleAddMember}
                        className="rounded-full bg-[#FF7A30] px-5 py-2 text-sm font-semibold text-white shadow-md transition hover:bg-[#E66A2A]"
                      >
                        Guardar
                      </button>
                      <button
                        onClick={() => {
                          setShowAddMember(false);
                          setNewMemberNombre("");
                          setNewMemberEsNino(false);
                          setNewMemberPorcion("1.0");
                        }}
                        className="rounded-full border border-[#E9DDC8] bg-white px-5 py-2 text-sm font-semibold text-stone-600 transition hover:bg-[#F5EDE0]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
        ) : view === "compras" ? (
          <div className="mx-auto max-w-3xl">
            {!decision ? (
              <section className="rounded-[22px] border border-[#E9DDC8] bg-white p-8 text-center shadow-sm">
                <ShoppingCart size={28} className="mx-auto text-[#FF7A30]" />
                <h2 className="mt-3 text-lg font-bold text-stone-900">Todavía no hay lista</h2>
                <p className="mt-1 text-sm text-stone-500">
                  Decidí una comida en Inicio para generar tu lista de compras.
                </p>
                <button
                  onClick={() => setView("inicio")}
                  className="mt-5 rounded-full bg-[#FF7A30] px-6 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-[#E66A2A]"
                >
                  Ir a Inicio
                </button>
              </section>
            ) : (
              <section className="rounded-[22px] border border-[#E9DDC8] bg-white p-6 shadow-sm">
                <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-stone-900">
                  <ShoppingCart size={20} className="text-[#FF7A30]" />
                  Lista de compras
                </h2>
                <p className="mt-1 text-sm text-stone-500">
                  Para {decision.plato} · {decision.ingredientes.length} ingredientes
                </p>
                <div className="mt-5 flex flex-col gap-5">
                  {Object.entries(
                    decision.ingredientes.reduce((groups, ing) => {
                      const key = ing.categoria || "otros";
                      (groups[key] ||= []).push(ing);
                      return groups;
                    }, {})
                  ).map(([categoria, items]) => (
                    <div key={categoria}>
                      <p className="text-xs font-bold uppercase tracking-widest text-stone-500">
                        {getCategoryEmoji(categoria)} {categoria}
                      </p>
                      <ul className="mt-2 flex flex-col gap-1.5">
                        {items.map((ing) => {
                          const comprado = Boolean(comprados[ing.nombre]);
                          return (
                            <li key={ing.nombre} className="flex items-center gap-2.5 rounded-xl bg-[#F5EDE0]/50 px-4 py-2.5 shadow-sm">
                              <input
                                type="checkbox"
                                checked={comprado}
                                onChange={() =>
                                  setComprados((prev) => ({
                                    ...prev,
                                    [ing.nombre]: !prev[ing.nombre],
                                  }))
                                }
                                className="h-4 w-4 accent-[#FF7A30]"
                              />
                              <span
                                className={
                                  comprado
                                    ? "text-sm text-stone-400 line-through"
                                    : "text-sm font-medium text-stone-700"
                                }
                              >
                                {ing.nombre} - {ing.cantidad} {ing.unidad}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        ) : (
          <>
            {loading && (
              <p className="text-center text-sm text-stone-500">Cargando…</p>
            )}
            {error && (
              <p className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-center text-sm text-[#D01F00]">
                No se pudo cargar: {error}
              </p>
            )}

            <div className="mx-auto flex max-w-3xl flex-col gap-5">
              <div className="text-center">
                <h2 className="inline-flex items-center gap-2 text-xl font-bold tracking-tight text-stone-900">
                  <Sparkles size={18} className="text-[#FF7A30]" />
                  ¿Qué comemos hoy?
                </h2>
              </div>

              <button
                onClick={decidir}
                disabled={deciding}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FF7A30] px-6 py-3.5 text-base font-extrabold tracking-tight text-white shadow-md transition hover:bg-[#E66A2A] hover:shadow-lg active:scale-[0.98] disabled:opacity-60"
              >
                <Sparkles size={20} />
                {deciding ? "Decidiendo…" : "Decidir por nosotros"}
              </button>

              {decideError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-center text-sm text-[#D01F00]">
                  Error: {decideError}
                </p>
              )}

              {thinking && (
                <div className="rounded-[22px] border border-[#E9DDC8] bg-white p-8 text-center shadow-sm">
                  <Sparkles size={28} className="mx-auto animate-pulse text-[#FF7A30]" />
                  <p className="mt-3 text-sm font-semibold text-stone-700">
                    Chefcito está pensando<span className="animate-pulse">...</span>
                  </p>
                  <div className="mt-4 flex justify-center gap-1.5">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#FF7A30]" style={{ animationDelay: "0ms" }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#FF7A30]" style={{ animationDelay: "150ms" }} />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#FF7A30]" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              )}

              {!thinking && decision && (
                <section className="rounded-[22px] border border-[#E9DDC8] bg-white p-6 shadow-sm">
                  <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight text-stone-900">
                    <ChefHat size={20} className="text-[#FF7A30]" />
                    <span>{getDishEmoji(decision.plato)}</span>
                    {decision.plato}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-stone-600">{decision.explicacion}</p>

                  <div className="mt-4 flex flex-col gap-3">
                    {Object.entries(decision.adaptaciones).map(([nombre, texto]) => (
                      <div key={nombre} className="rounded-xl border border-[#F5EDE0] bg-[#FFFBF5] px-4 py-3">
                        <h3 className="text-sm font-bold text-stone-900">{nombre}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-stone-600">{texto}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 border-t border-[#F5EDE0] pt-4">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-500">
                      <ShoppingBasket size={14} className="text-[#FF7A30]" />
                      Ingredientes
                    </h3>
                    <ul className="mt-2.5 flex flex-col gap-1.5 text-sm text-stone-700">
                      {decision.ingredientes.map((ing) => (
                        <li key={ing.nombre} className="flex items-center justify-between rounded-lg bg-[#F5EDE0]/50 px-3 py-2">
                          <span className="text-sm font-medium text-stone-800">{ing.nombre}</span>
                          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-stone-600 shadow-sm">
                            {ing.cantidad} {ing.unidad}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4">
                    <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-stone-500">
                      <ChefHat size={14} className="text-[#FF7A30]" />
                      Preparación
                    </h3>
                    <ol className="mt-2.5 flex flex-col gap-2">
                      {decision.pasos.map((paso, i) => (
                        <li key={i} className="flex gap-2.5 text-sm leading-relaxed text-stone-700">
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FF7A30] text-xs font-bold text-white">
                            {i + 1}
                          </span>
                          <span className="pt-0.5">{paso}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#F5EDE0]/60 px-3 py-2.5 text-sm text-stone-600">
                    <Clock size={14} className="text-[#FF7A30]" />
                    <span className="font-semibold text-stone-800">Tiempo</span>
                    <span className="text-stone-400">·</span>
                    <span>Preparación: {decision.tiempos.preparacion} min</span>
                    <span className="text-stone-300">|</span>
                    <span>Cocción: {decision.tiempos.coccion} min</span>
                    <span className="text-stone-300">|</span>
                    <span className="font-semibold text-stone-800">Total: {decision.tiempos.total} min</span>
                  </div>

                  {decision.fallback && (
                    <p className="mt-4 text-center text-xs text-stone-400">
                      Decidido con motor de respaldo (sin Gemini).
                    </p>
                  )}
                </section>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
