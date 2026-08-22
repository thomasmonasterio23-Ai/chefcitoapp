import { useEffect, useState } from "react";

const API_URL = "http://localhost:4000/api/family";
const DECIDE_URL = "http://localhost:4000/api/decide";
const HISTORY_URL = "http://localhost:4000/api/history";

export default function App() {
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [decision, setDecision] = useState(null);
  const [deciding, setDeciding] = useState(false);
  const [decideError, setDecideError] = useState(null);
  const [comprados, setComprados] = useState({});

  const [view, setView] = useState("inicio");
  const [history, setHistory] = useState([]);

  const [editingMemberId, setEditingMemberId] = useState(null);
  const [newLike, setNewLike] = useState({});
  const [newDislike, setNewDislike] = useState({});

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
    loadFamilies();
  }

  async function decidir() {
    setDeciding(true);
    setDecideError(null);
    try {
      const r = await fetch(DECIDE_URL, { method: "POST" });
      const data = await r.json();
      if (data.error) throw new Error(data.error);
      setDecision(data);
      setComprados({});
      loadHistory();
    } catch (e) {
      setDecideError(e.message);
    } finally {
      setDeciding(false);
    }
  }

  const familiaNombre = families[0]?.nombre || "";

  return (
    <div className="min-h-screen bg-[#FFF9F2] text-slate-800 antialiased">
      <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-6 px-8 py-5">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-orange-600">
              Chefcito
            </h1>
            {familiaNombre && (
              <p className="mt-1 text-sm font-medium tracking-wide text-stone-500">
                {familiaNombre}
              </p>
            )}
          </div>
          <nav className="flex items-center gap-2">
            <button
              onClick={() => setView("inicio")}
              className={
                "rounded-full px-5 py-2 text-sm font-semibold transition " +
                (view === "inicio"
                  ? "bg-stone-900 text-white shadow-sm"
                  : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-50")
              }
            >
              Inicio
            </button>
            <button
              onClick={() => {
                setView("historial");
                loadHistory();
              }}
              className={
                "rounded-full px-5 py-2 text-sm font-semibold transition " +
                (view === "historial"
                  ? "bg-stone-900 text-white shadow-sm"
                  : "border border-stone-200 bg-white text-stone-600 hover:bg-stone-50")
              }
            >
              Historial
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-8 py-10">
        {view === "historial" ? (
          <section className="mx-auto max-w-3xl rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
            <h2 className="text-2xl font-bold tracking-tight text-stone-900">
              Historial
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Comidas decididas, de más reciente a más antigua.
            </p>
            <div className="mt-6">
              {history.length === 0 ? (
                <p className="rounded-xl border border-dashed border-stone-200 bg-stone-50 px-4 py-8 text-center text-sm text-stone-500">
                  Todavía no hay comidas guardadas.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {history.map((h) => (
                    <li
                      key={h.id}
                      className="flex items-center justify-between rounded-xl border border-stone-100 bg-stone-50 px-5 py-4"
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
        ) : (
          <>
            {loading && (
              <p className="text-center text-sm text-stone-500">Cargando…</p>
            )}
            {error && (
              <p className="mx-auto max-w-3xl rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-600">
                No se pudo cargar: {error}
              </p>
            )}

            <div className="mx-auto flex max-w-3xl flex-col gap-8">
              {families.map((f) => (
                <section
                  key={f.id}
                  className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm"
                >
                  <div className="border-b border-stone-100 pb-5">
                    <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                      {f.nombre}
                    </h2>
                    <p className="mt-1 text-sm text-stone-500">
                      {f.members.length} integrantes · porciones y preferencias
                    </p>
                  </div>
                  <div className="mt-6 flex flex-col gap-5">
                    {f.members.map((m) => {
                      const gustos = m.preferences.filter((p) => p.tipo === "like");
                      const disgustos = m.preferences.filter(
                        (p) => p.tipo === "dislike"
                      );
                      const isEditing = editingMemberId === m.id;
                      return (
                        <div key={m.id} className="rounded-2xl border border-stone-200 bg-stone-50/50 p-6 shadow-sm">
                          <div className="flex items-center justify-between gap-4">
                            <div className="flex items-baseline gap-3">
                              <h3 className="text-base font-bold text-stone-900">{m.nombre}</h3>
                              {m.es_nino === 1 && (
                                <span className="rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
                                  niño
                                </span>
                              )}
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() =>
                                  setEditingMemberId(isEditing ? null : m.id)
                                }
                                className={
                                  "rounded-full px-4 py-1.5 text-xs font-semibold transition " +
                                  (isEditing
                                    ? "bg-stone-900 text-white shadow-sm"
                                    : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50")
                                }
                              >
                                {isEditing ? "Listo" : "Editar"}
                              </button>
                              <button
                                onClick={() => handleDeleteMember(m.id, m.nombre)}
                                className="rounded-full border border-red-200 bg-white px-4 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                              >
                                Eliminar
                              </button>
                            </div>
                          </div>
                          <p className="mt-2 text-xs font-medium text-stone-500">
                            Porción: {m.portion_scale}
                          </p>

                          <div className="mt-5 grid grid-cols-2 gap-6">
                            <div>
                              <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
                                Gustos
                              </p>
                              <ul className="mt-3 flex flex-col gap-2 text-sm text-stone-700">
                                {gustos.length ? (
                                  gustos.map((p) => (
                                    <li
                                      key={p.id}
                                      className="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow-sm"
                                    >
                                      <span className="text-sm text-stone-800">{p.alimento}</span>
                                      {isEditing && (
                                        <button
                                          onClick={() => handleDelete(p.id)}
                                          className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-500 transition hover:bg-red-100 hover:text-red-700"
                                          title="Eliminar gusto"
                                        >
                                          ×
                                        </button>
                                      )}
                                    </li>
                                  ))
                                ) : (
                                  <li className="rounded-lg bg-white px-3 py-2 text-sm text-stone-400 shadow-sm">
                                    —
                                  </li>
                                )}
                              </ul>
                              {isEditing && (
                                <div className="mt-3 flex gap-2">
                                  <input
                                    value={newLike[m.id] || ""}
                                    onChange={(e) =>
                                      setNewLike((prev) => ({
                                        ...prev,
                                        [m.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Nuevo gusto"
                                    className="flex-1 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-sm outline-none placeholder:text-stone-400 focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
                                  />
                                  <button
                                    onClick={() => handleAdd(m.id, "like")}
                                    className="rounded-full bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                                  >
                                    Agregar
                                  </button>
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="text-xs font-bold uppercase tracking-widest text-red-700">
                                Disgustos
                              </p>
                              <ul className="mt-3 flex flex-col gap-2 text-sm text-stone-700">
                                {disgustos.length ? (
                                  disgustos.map((p) => (
                                    <li
                                      key={p.id}
                                      className="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow-sm"
                                    >
                                      <span className="text-sm text-stone-800">{p.alimento}</span>
                                      {isEditing && (
                                        <button
                                          onClick={() => handleDelete(p.id)}
                                          className="ml-2 rounded-full bg-red-50 px-2 py-0.5 text-xs font-bold text-red-500 transition hover:bg-red-100 hover:text-red-700"
                                          title="Eliminar disgusto"
                                        >
                                          ×
                                        </button>
                                      )}
                                    </li>
                                  ))
                                ) : (
                                  <li className="rounded-lg bg-white px-3 py-2 text-sm text-stone-400 shadow-sm">
                                    —
                                  </li>
                                )}
                              </ul>
                              {isEditing && (
                                <div className="mt-3 flex gap-2">
                                  <input
                                    value={newDislike[m.id] || ""}
                                    onChange={(e) =>
                                      setNewDislike((prev) => ({
                                        ...prev,
                                        [m.id]: e.target.value,
                                      }))
                                    }
                                    placeholder="Nuevo disgusto"
                                    className="flex-1 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-sm outline-none placeholder:text-stone-400 focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
                                  />
                                  <button
                                    onClick={() => handleAdd(m.id, "dislike")}
                                    className="rounded-full bg-red-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-red-700"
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

              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-6 shadow-sm">
                {!showAddMember ? (
                  <button
                    onClick={() => setShowAddMember(true)}
                    className="w-full rounded-full border border-stone-200 bg-stone-50 px-4 py-3 text-sm font-semibold text-stone-700 transition hover:bg-white"
                  >
                    Agregar integrante
                  </button>
                ) : (
                  <div className="flex flex-col gap-4">
                    <p className="text-sm font-bold text-stone-900">Nuevo integrante</p>
                    <input
                      value={newMemberNombre}
                      onChange={(e) => setNewMemberNombre(e.target.value)}
                      placeholder="Nombre"
                      className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm outline-none placeholder:text-stone-400 focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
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
                        className="h-4 w-4 accent-stone-900"
                      />
                      Es niño
                    </label>
                    <label className="flex flex-col gap-1.5 text-xs font-semibold uppercase tracking-widest text-stone-500">
                      Porción
                      <input
                        type="number"
                        step="0.25"
                        min="0.25"
                        value={newMemberPorcion}
                        onChange={(e) => setNewMemberPorcion(e.target.value)}
                        className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-normal normal-case tracking-normal text-stone-800 outline-none focus:border-orange-300 focus:ring-2 focus:ring-orange-100"
                      />
                    </label>
                    <div className="flex gap-2 pt-1">
                      <button
                        onClick={handleAddMember}
                        className="rounded-full bg-stone-900 px-6 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-black"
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
                        className="rounded-full border border-stone-200 bg-white px-6 py-2 text-sm font-semibold text-stone-600 transition hover:bg-stone-50"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={decidir}
                disabled={deciding}
                className="rounded-full bg-orange-600 px-8 py-4 text-base font-bold tracking-tight text-white shadow-md transition hover:bg-orange-700 hover:shadow-lg disabled:opacity-60"
              >
                {deciding ? "Decidiendo…" : "Decidir por nosotros"}
              </button>

              {decideError && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-center text-sm text-red-600">
                  Error: {decideError}
                </p>
              )}

              {decision && (
                <section className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
                  <h2 className="text-2xl font-bold tracking-tight text-stone-900">
                    {decision.plato}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-stone-600">{decision.explicacion}</p>

                  <div className="mt-6 flex flex-col gap-4">
                    {Object.entries(decision.adaptaciones).map(([nombre, texto]) => (
                      <div key={nombre} className="rounded-xl border border-stone-100 bg-stone-50 px-5 py-4">
                        <h3 className="text-sm font-bold text-stone-900">{nombre}</h3>
                        <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{texto}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 border-t border-stone-100 pt-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-stone-500">
                      Ingredientes
                    </h3>
                    <ul className="mt-3 flex flex-col gap-2 text-sm text-stone-700">
                      {decision.ingredientes.map((ing) => (
                        <li key={ing.nombre} className="flex items-center justify-between rounded-lg bg-stone-50 px-4 py-2.5">
                          <span className="text-sm font-medium text-stone-800">{ing.nombre}</span>
                          <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-600 shadow-sm">
                            {ing.cantidad} {ing.unidad}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-stone-500">
                      Preparación
                    </h3>
                    <ol className="mt-3 flex flex-col gap-2.5">
                      {decision.pasos.map((paso, i) => (
                        <li key={i} className="flex gap-3 text-sm leading-relaxed text-stone-700">
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-stone-900 text-xs font-bold text-white">
                            {i + 1}
                          </span>
                          <span className="pt-0.5">{paso}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="mt-6 flex items-center gap-2 rounded-xl bg-stone-50 px-4 py-3 text-sm text-stone-600">
                    <span className="font-semibold text-stone-800">Tiempo</span>
                    <span className="text-stone-400">·</span>
                    <span>Preparación: {decision.tiempos.preparacion} min</span>
                    <span className="text-stone-300">|</span>
                    <span>Cocción: {decision.tiempos.coccion} min</span>
                    <span className="text-stone-300">|</span>
                    <span className="font-semibold text-stone-800">Total: {decision.tiempos.total} min</span>
                  </div>

                  <div className="mt-8 rounded-2xl border border-stone-200 bg-stone-50/50 p-6">
                    <h3 className="text-sm font-bold tracking-tight text-stone-900">
                      Lista de compras
                    </h3>
                    <div className="mt-5 flex flex-col gap-6">
                      {Object.entries(
                        decision.ingredientes.reduce((groups, ing) => {
                          const key = ing.categoria || "otros";
                          (groups[key] ||= []).push(ing);
                          return groups;
                        }, {})
                      ).map(([categoria, items]) => (
                        <div key={categoria}>
                          <p className="text-xs font-bold uppercase tracking-widest text-stone-500">
                            {categoria}
                          </p>
                          <ul className="mt-3 flex flex-col gap-2">
                            {items.map((ing) => {
                              const comprado = Boolean(comprados[ing.nombre]);
                              return (
                                <li key={ing.nombre} className="flex items-center gap-3 rounded-xl bg-white px-4 py-2.5 shadow-sm">
                                  <input
                                    type="checkbox"
                                    checked={comprado}
                                    onChange={() =>
                                      setComprados((prev) => ({
                                        ...prev,
                                        [ing.nombre]: !prev[ing.nombre],
                                      }))
                                    }
                                    className="h-4 w-4 accent-stone-900"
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
                  </div>

                  {decision.fallback && (
                    <p className="mt-6 text-center text-xs text-stone-400">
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
