import { useMemo, useState } from "react";
import { RefreshCw, Trash2, Footprints, Mountain, Timer } from "lucide-react";
import {
  WORKOUT_FILTERS,
  WorkoutEntry,
  WorkoutFilter,
  WorkoutType,
  calculatePace,
  formatDisplayDate,
} from "../types/workout";

interface HistorySectionProps {
  workouts: WorkoutEntry[];
  isDemoMode: boolean;
  onResendWorkout: (workout: WorkoutEntry) => Promise<void>;
  onDeleteWorkout: (id: string) => void;
  onLoadDemoSamples: () => void;
}

function DisciplineIcon({ type }: { type: WorkoutType }) {
  if (type === "Trail") {
    return <Mountain className="w-4 h-4 text-[#111317]" aria-hidden="true" />;
  }
  if (type === "Caminata") {
    return <Footprints className="w-4 h-4 text-[#111317]" aria-hidden="true" />;
  }
  return <Timer className="w-4 h-4 text-[#111317]" aria-hidden="true" />;
}

export function HistorySection({
  workouts,
  isDemoMode,
  onResendWorkout,
  onDeleteWorkout,
  onLoadDemoSamples,
}: HistorySectionProps) {
  const [filter, setFilter] = useState<WorkoutFilter>("Todas");
  const [resendingId, setResendingId] = useState<string | null>(null);
  const [resendFeedback, setResendFeedback] = useState<string>("");

  const filteredWorkouts = useMemo(() => {
    if (filter === "Todas") return workouts;
    return workouts.filter((w) => w.tipo === filter);
  }, [workouts, filter]);

  const summary = useMemo(() => {
    const totalKm = filteredWorkouts.reduce((acc, w) => acc + w.distancia_km, 0);
    const totalMin = filteredWorkouts.reduce((acc, w) => acc + w.duracion_min, 0);
    const avgPace = calculatePace(totalMin, totalKm);
    return {
      count: filteredWorkouts.length,
      totalKm: totalKm.toFixed(1),
      totalMin: Math.round(totalMin),
      avgPace: avgPace.formatted,
    };
  }, [filteredWorkouts]);

  async function handleResend(item: WorkoutEntry) {
    setResendFeedback("");
    setResendingId(item.id);
    try {
      await onResendWorkout(item);
      setResendFeedback(
        `Reenvío disparado hacia Google Sheets para la sesión del ${formatDisplayDate(item.fecha)}.`
      );
    } catch (err) {
      setResendFeedback(
        err instanceof Error
          ? err.message
          : "No se pudo reenviar la sesión a Google Sheets."
      );
    } finally {
      setResendingId(null);
    }
  }

  return (
    <section
      id="historial"
      aria-labelledby="historial-heading"
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
    >
      <div className="p-5 sm:p-6 border-b border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2
              id="historial-heading"
              className="text-2xl font-bold tracking-tight text-[#111317]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Historial de sesiones
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Guardado automáticamente en este dispositivo
            </p>
          </div>

          {/* Interactive filter tabs */}
          <div
            role="tablist"
            aria-label="Filtrar por tipo de entrenamiento"
            className="flex items-center gap-1 p-1 bg-[#F4F5F7] rounded-xl border border-slate-200 overflow-x-auto"
          >
            {WORKOUT_FILTERS.map((option) => {
              const active = filter === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(option)}
                  className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? "bg-[#111317] text-white"
                      : "text-slate-600 hover:text-[#111317]"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200 border border-slate-200 rounded-xl bg-[#F8FAFC]">
          <div className="p-3 sm:p-4">
            <span className="block text-xs text-slate-500">Sesiones</span>
            <span
              className="mt-0.5 block text-2xl sm:text-3xl font-extrabold text-[#111317] tabular-nums"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {summary.count}
            </span>
          </div>
          <div className="p-3 sm:p-4">
            <span className="block text-xs text-slate-500">Distancia</span>
            <span
              className="mt-0.5 block text-2xl sm:text-3xl font-extrabold text-[#111317] tabular-nums"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {summary.totalKm} km
            </span>
          </div>
          <div className="p-3 sm:p-4">
            <span className="block text-xs text-slate-500">Ritmo medio</span>
            <span
              className="mt-0.5 block text-2xl sm:text-3xl font-extrabold text-[#111317] tabular-nums"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {summary.avgPace}
            </span>
          </div>
        </div>

        {resendFeedback && (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2"
          >
            {resendFeedback}
          </p>
        )}
      </div>

      {/* Workout List */}
      {filteredWorkouts.length === 0 ? (
        <div className="p-8 sm:p-10 text-center">
          <p className="text-base font-semibold text-[#111317]">
            {filter === "Todas"
              ? "Aún no hay entrenamientos registrados"
              : `No hay sesiones de ${filter}`}
          </p>
          <p className="mt-1 text-sm text-slate-500 max-w-sm mx-auto">
            Registra tu primera salida desde el formulario o carga datos de
            ejemplo para probar los filtros y el historial sin conexión.
          </p>
          {workouts.length === 0 && (
            <button
              type="button"
              onClick={onLoadDemoSamples}
              className="mt-4 inline-flex items-center justify-center min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-[#F4F5F7] text-sm font-semibold text-[#111317] hover:bg-slate-200/70 transition-colors cursor-pointer"
            >
              Cargar sesiones de prueba
            </button>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-slate-200">
          {filteredWorkouts.map((item) => {
            const paceValue = item.ritmo || `${calculatePace(item.duracion_min, item.distancia_km).formatted} min/km`;
            return (
              <li
                key={item.id}
                className="p-4 sm:px-6 sm:py-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="mt-0.5 w-9 h-9 rounded-full bg-[#F4F5F7] border border-slate-200 flex items-center justify-center shrink-0">
                      <DisciplineIcon type={item.tipo} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span
                          className="text-xl font-extrabold text-[#111317] tabular-nums"
                          style={{ fontFamily: "var(--font-display)" }}
                        >
                          {item.distancia_km.toFixed(2)} km
                        </span>
                        <span className="text-sm font-semibold text-slate-700 tabular-nums">
                          {item.duracion_min} min
                        </span>
                        <span className="text-sm font-bold text-[#4D6B00] tabular-nums">
                          {paceValue}
                        </span>
                      </div>

                      {/* Zero-pill clean unboxed metadata */}
                      <p className="mt-0.5 text-xs text-slate-500 tabular-nums">
                        {item.tipo} · {formatDisplayDate(item.fecha)} ·{" "}
                        {item.syncStatus === "sent"
                          ? "Enviado a Sheets"
                          : "Guardado local"}
                      </p>

                      {item.notas && (
                        <p className="mt-1.5 text-sm text-slate-700 break-words">
                          {item.notas}
                        </p>
                      )}

                      {item.aiAnalysis && (
                        <p className="mt-1.5 text-xs text-slate-600 bg-[#F4F5F7] rounded-lg px-3 py-2">
                          Entrenador IA: {item.aiAnalysis}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    {!isDemoMode && (
                      <button
                        type="button"
                        onClick={() => handleResend(item)}
                        disabled={resendingId === item.id}
                        title="Reenviar a Google Sheets"
                        aria-label={`Reenviar entrenamiento del ${item.fecha} a Google Sheets`}
                        className="min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center text-slate-500 hover:text-[#111317] hover:bg-slate-100 disabled:opacity-40 transition-colors cursor-pointer"
                      >
                        <RefreshCw
                          className={`w-4 h-4 ${
                            resendingId === item.id ? "animate-spin" : ""
                          }`}
                          aria-hidden="true"
                        />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteWorkout(item.id)}
                      title="Eliminar del historial local"
                      aria-label={`Eliminar entrenamiento del ${item.fecha}`}
                      className="min-h-[44px] min-w-[44px] rounded-lg flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
