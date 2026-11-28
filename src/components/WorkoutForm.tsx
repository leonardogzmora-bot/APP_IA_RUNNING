import { FormEvent, useMemo, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Send,
  Sparkles,
} from "lucide-react";
import {
  WORKOUT_TYPES,
  WorkoutPayload,
  WorkoutType,
  calculatePace,
  getTodayLocalDate,
} from "../types/workout";
import { analyzeWorkoutWithAI } from "../services/sheets";

interface StatusFeedback {
  kind: "success" | "info" | "error";
  message: string;
}

interface WorkoutFormProps {
  isDemoMode: boolean;
  scriptUrl: string;
  onSaveWorkout: (
    payload: WorkoutPayload,
    aiAnalysis?: string
  ) => Promise<void>;
}

export function WorkoutForm({
  isDemoMode,
  scriptUrl,
  onSaveWorkout,
}: WorkoutFormProps) {
  const [fecha, setFecha] = useState<string>(() => getTodayLocalDate());
  const [tipo, setTipo] = useState<WorkoutType>("Correr");
  const [distanciaStr, setDistanciaStr] = useState<string>("5.0");
  const [duracionStr, setDuracionStr] = useState<string>("28");
  const [notas, setNotas] = useState<string>("");

  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiComment, setAiComment] = useState<string>("");
  const [aiError, setAiError] = useState<string>("");
  const [statusFeedback, setStatusFeedback] = useState<StatusFeedback | null>(
    null
  );

  const distanciaNum = Number(distanciaStr.replace(",", "."));
  const duracionNum = Number(duracionStr.replace(",", "."));

  const pace = useMemo(
    () => calculatePace(duracionNum, distanciaNum),
    [duracionNum, distanciaNum]
  );

  const speedKmh = useMemo(() => {
    if (!pace.isValid) return "--.-";
    return ((distanciaNum / duracionNum) * 60).toFixed(1);
  }, [pace.isValid, distanciaNum, duracionNum]);

  const isFormValid =
    Boolean(fecha) &&
    Number.isFinite(distanciaNum) &&
    distanciaNum > 0 &&
    Number.isFinite(duracionNum) &&
    duracionNum > 0;

  async function handleAnalyzeAI() {
    setAiError("");
    if (!isFormValid) {
      setAiError(
        "Ingresa una distancia y duración válidas mayores a 0 para analizar la sesión."
      );
      return;
    }

    setIsAnalyzing(true);
    try {
      const result = await analyzeWorkoutWithAI({
        fecha,
        tipo,
        distancia_km: Number(distanciaNum.toFixed(2)),
        duracion_min: Number(duracionNum.toFixed(2)),
        notas: notas.trim(),
      });
      setAiComment(result.analysis);
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "No se pudo analizar la sesión con Gemini."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatusFeedback(null);

    if (!isFormValid) {
      setStatusFeedback({
        kind: "error",
        message:
          "Completa la fecha, una distancia mayor a 0 km y una duración mayor a 0 min.",
      });
      return;
    }

    if (!isDemoMode && !scriptUrl.trim()) {
      setStatusFeedback({
        kind: "error",
        message:
          "Configura la URL de Google Apps Script (/exec) en la sección Conexión o activa el Modo Demo.",
      });
      return;
    }

    setIsSaving(true);
    try {
      const payload: WorkoutPayload = {
        fecha,
        tipo,
        distancia_km: Number(distanciaNum.toFixed(2)),
        duracion_min: Number(duracionNum.toFixed(2)),
        notas: notas.trim(),
      };

      await onSaveWorkout(payload, aiComment || undefined);

      setStatusFeedback(
        isDemoMode
          ? {
              kind: "info",
              message:
                "Sesión guardada en historial local (Modo Demo / sin conexión activo).",
            }
          : {
              kind: "success",
              message:
                "Envío disparado hacia Google Sheets y sesión guardada en tu historial local.",
            }
      );

      setNotas("");
      setAiComment("");
      setAiError("");
    } catch (err) {
      setStatusFeedback({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "Ocurrió un error al enviar el entrenamiento.",
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <section
      id="registrar"
      aria-labelledby="registrar-heading"
      className="bg-white rounded-2xl border border-slate-200 overflow-hidden"
    >
      {/* Live Pace Telemetry HUD - Adidas Running inspired stark contrast */}
      <div className="bg-[#111317] text-white p-5 sm:p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h1
            id="registrar-heading"
            className="text-lg font-bold tracking-tight text-slate-200"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Nueva sesión
          </h1>
          <span className="text-xs font-medium text-slate-400 tabular-nums">
            {tipo} · {speedKmh} km/h
          </span>
        </div>

        <div className="mt-3 flex items-baseline gap-2.5">
          <span
            data-testid="live-pace"
            className="text-5xl sm:text-6xl font-extrabold italic tracking-tight tabular-nums leading-none text-[#C8F135]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            {pace.formatted}
          </span>
          <span className="text-base sm:text-lg font-semibold text-slate-300 tracking-tight">
            min/km
          </span>
        </div>

        <p className="mt-2 text-xs text-slate-400">
          Ritmo medio calculado en tiempo real según distancia y duración.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-5">
        {/* Tipo selector */}
        <div>
          <span className="block text-sm font-semibold text-[#111317] mb-2">
            Tipo de entrenamiento
          </span>
          <div
            role="radiogroup"
            aria-label="Tipo de entrenamiento"
            className="grid grid-cols-3 gap-1.5 p-1 bg-[#F4F5F7] rounded-xl border border-slate-200"
          >
            {WORKOUT_TYPES.map((option) => {
              const active = tipo === option;
              return (
                <button
                  key={option}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setTipo(option)}
                  className={`min-h-[44px] px-3 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                    active
                      ? "bg-[#111317] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#111317]"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        </div>

        {/* Fecha */}
        <div>
          <label
            htmlFor="workout-fecha"
            className="block text-sm font-semibold text-[#111317] mb-1.5"
          >
            Fecha
          </label>
          <input
            id="workout-fecha"
            type="date"
            required
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="w-full min-h-[48px] px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-[#111317] text-base font-medium tabular-nums focus:outline-none focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
          />
        </div>

        {/* Distancia y Duración */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          <div>
            <label
              htmlFor="workout-distancia"
              className="block text-sm font-semibold text-[#111317] mb-1.5"
            >
              Distancia (km)
            </label>
            <div className="relative">
              <input
                id="workout-distancia"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                max="500"
                required
                value={distanciaStr}
                onChange={(e) => setDistanciaStr(e.target.value)}
                placeholder="5.00"
                className="w-full min-h-[48px] pl-3.5 pr-11 py-2.5 rounded-xl border border-slate-300 bg-white text-[#111317] text-lg font-bold tabular-nums focus:outline-none focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                km
              </span>
            </div>
          </div>

          <div>
            <label
              htmlFor="workout-duracion"
              className="block text-sm font-semibold text-[#111317] mb-1.5"
            >
              Duración (min)
            </label>
            <div className="relative">
              <input
                id="workout-duracion"
                type="number"
                inputMode="decimal"
                step="0.1"
                min="0.1"
                max="3000"
                required
                value={duracionStr}
                onChange={(e) => setDuracionStr(e.target.value)}
                placeholder="28"
                className="w-full min-h-[48px] pl-3.5 pr-12 py-2.5 rounded-xl border border-slate-300 bg-white text-[#111317] text-lg font-bold tabular-nums focus:outline-none focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
              />
              <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-500">
                min
              </span>
            </div>
          </div>
        </div>

        {/* Notas */}
        <div>
          <label
            htmlFor="workout-notas"
            className="block text-sm font-semibold text-[#111317] mb-1.5"
          >
            Notas de la sesión
          </label>
          <textarea
            id="workout-notas"
            rows={2}
            maxLength={500}
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            placeholder="Sensaciones, terreno, clima o pulsaciones..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-[#111317] text-sm placeholder:text-slate-400 focus:outline-none focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15 resize-none"
          />
        </div>

        {/* Gemini AI Coach Feedback */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={handleAnalyzeAI}
            disabled={isAnalyzing || !isFormValid}
            className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 bg-[#F4F5F7] text-[#111317] text-sm font-semibold hover:bg-slate-200/70 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Analizando sesión...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Analizar con IA</span>
              </>
            )}
          </button>

          {aiError && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm text-red-800 flex items-start gap-2.5"
            >
              <AlertCircle
                className="w-4 h-4 mt-0.5 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <span>{aiError}</span>
            </div>
          )}

          {aiComment && (
            <div
              aria-live="polite"
              className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4"
            >
              <p className="text-xs font-semibold text-slate-500 mb-1">
                Análisis del entrenador IA
              </p>
              <p className="text-sm leading-relaxed text-[#111317]">
                {aiComment}
              </p>
            </div>
          )}
        </div>

        {/* Status feedback */}
        {statusFeedback && (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-xl border p-3.5 text-sm flex items-start gap-2.5 ${
              statusFeedback.kind === "error"
                ? "border-red-200 bg-red-50 text-red-800"
                : statusFeedback.kind === "info"
                  ? "border-slate-300 bg-slate-100 text-[#111317]"
                  : "border-emerald-200 bg-emerald-50 text-emerald-900"
            }`}
          >
            {statusFeedback.kind === "error" ? (
              <AlertCircle
                className="w-4 h-4 mt-0.5 shrink-0 text-red-600"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="w-4 h-4 mt-0.5 shrink-0 text-emerald-700"
                aria-hidden="true"
              />
            )}
            <span className="font-medium">{statusFeedback.message}</span>
          </div>
        )}

        {/* Primary Submit CTA */}
        <button
          type="submit"
          disabled={isSaving || !isFormValid}
          className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#C8F135] text-[#111317] text-base font-bold hover:bg-[#b8e224] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {isSaving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>Enviando registro...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>
                {isDemoMode
                  ? "Guardar en modo local"
                  : "Guardar y enviar a Sheets"}
              </span>
            </>
          )}
        </button>
      </form>
    </section>
  );
}
