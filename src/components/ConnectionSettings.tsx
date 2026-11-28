import { useState } from "react";
import { Check, Link2, RotateCcw, WifiOff } from "lucide-react";
import { DEFAULT_APPS_SCRIPT_URL, isValidHttpUrl } from "../types/workout";

interface ConnectionSettingsProps {
  scriptUrl: string;
  isDemoMode: boolean;
  hasWorkouts: boolean;
  onChangeScriptUrl: (url: string) => void;
  onToggleDemoMode: (enabled: boolean) => void;
  onClearHistory: () => void;
}

export function ConnectionSettings({
  scriptUrl,
  isDemoMode,
  hasWorkouts,
  onChangeScriptUrl,
  onToggleDemoMode,
  onClearHistory,
}: ConnectionSettingsProps) {
  const [urlInput, setUrlInput] = useState(scriptUrl);
  const [urlSavedNotice, setUrlSavedNotice] = useState(false);
  const [urlError, setUrlError] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  function handleSaveUrl() {
    setUrlError("");
    const trimmed = urlInput.trim();
    if (!isValidHttpUrl(trimmed)) {
      setUrlError("Ingresa una URL válida que comience con https://");
      return;
    }
    onChangeScriptUrl(trimmed);
    setUrlSavedNotice(true);
    setTimeout(() => setUrlSavedNotice(false), 2500);
  }

  function handleResetDefault() {
    setUrlError("");
    setUrlInput(DEFAULT_APPS_SCRIPT_URL);
    onChangeScriptUrl(DEFAULT_APPS_SCRIPT_URL);
    setUrlSavedNotice(true);
    setTimeout(() => setUrlSavedNotice(false), 2500);
  }

  return (
    <section
      id="conexion"
      aria-labelledby="conexion-heading"
      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 space-y-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2
            id="conexion-heading"
            className="text-2xl font-bold tracking-tight text-[#111317]"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Conexión con Google Sheets
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Envío directo sin OAuth mediante Google Apps Script Web App
          </p>
        </div>
        <Link2 className="w-5 h-5 text-slate-400 shrink-0 mt-1" aria-hidden="true" />
      </div>

      {/* Apps Script /exec URL */}
      <div className="space-y-2">
        <label
          htmlFor="apps-script-url"
          className="block text-sm font-semibold text-[#111317]"
        >
          URL de Google Apps Script (/exec)
        </label>
        <input
          id="apps-script-url"
          type="url"
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
          placeholder="https://script.google.com/macros/s/.../exec"
          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-[#F8FAFC] text-xs text-[#111317] focus:outline-none focus:border-[#111317] focus:ring-2 focus:ring-[#111317]/15"
          style={{ fontFamily: "var(--font-mono)" }}
        />

        {urlError && <p className="text-xs text-red-600 font-medium">{urlError}</p>}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={handleSaveUrl}
            className="min-h-[44px] px-4 py-2 rounded-xl bg-[#111317] text-white text-xs font-semibold hover:bg-slate-800 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            {urlSavedNotice ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#C8F135]" aria-hidden="true" />
                <span>URL guardada</span>
              </>
            ) : (
              <span>Guardar URL</span>
            )}
          </button>

          <button
            type="button"
            onClick={handleResetDefault}
            className="min-h-[44px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Restaurar predeterminada</span>
          </button>
        </div>
      </div>

      {/* Demo / Local offline toggle */}
      <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
            <span className="text-sm font-semibold text-[#111317]">
              Modo Demo / Local (sin conexión)
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Guarda entrenamientos solo en localStorage sin disparar peticiones POST
            externas. Ideal para pruebas offline.
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={isDemoMode}
          aria-label="Activar o desactivar Modo Demo Local"
          onClick={() => onToggleDemoMode(!isDemoMode)}
          className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors cursor-pointer ${
            isDemoMode
              ? "bg-[#111317] border-[#111317]"
              : "bg-slate-200 border-slate-300"
          }`}
        >
          <span
            className={`inline-block h-6 w-6 transform rounded-full transition-transform ${
              isDemoMode
                ? "translate-x-7 bg-[#C8F135]"
                : "translate-x-1 bg-white"
            }`}
          />
        </button>
      </div>

      {/* Payload contract note & local clear */}
      <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-xs text-slate-500">
          Formato JSON enviado (no-cors):{" "}
          <span style={{ fontFamily: "var(--font-mono)" }}>
            {"{ fecha, tipo, distancia_km, duracion_min, notas }"}
          </span>
        </p>

        {hasWorkouts && (
          <div className="shrink-0">
            {confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-semibold hover:bg-red-700 transition-colors cursor-pointer"
                >
                  Confirmar borrado
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
              >
                Limpiar historial local
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
