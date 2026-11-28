import { useCallback, useEffect, useState } from "react";
import { ConnectionSettings } from "./components/ConnectionSettings";
import { HistorySection } from "./components/HistorySection";
import { MobileBottomNav, MobileTab } from "./components/MobileBottomNav";
import { TopBar } from "./components/TopBar";
import { WorkoutForm } from "./components/WorkoutForm";
import { sendWorkoutToSheets } from "./services/sheets";
import {
  WorkoutEntry,
  WorkoutPayload,
  calculatePace,
  getTodayLocalDate,
} from "./types/workout";
import {
  createSampleDemoWorkouts,
  loadDemoMode,
  loadScriptUrl,
  loadWorkouts,
  saveDemoMode,
  saveScriptUrl,
  saveWorkouts,
} from "./utils/storage";

export default function App() {
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>(() => loadWorkouts());
  const [scriptUrl, setScriptUrl] = useState<string>(() => loadScriptUrl());
  const [isDemoMode, setIsDemoMode] = useState<boolean>(() => loadDemoMode());
  const [mobileTab, setMobileTab] = useState<MobileTab>("registrar");

  useEffect(() => {
    saveWorkouts(workouts);
  }, [workouts]);

  const handleChangeScriptUrl = useCallback((url: string) => {
    setScriptUrl(url);
    saveScriptUrl(url);
  }, []);

  const handleToggleDemoMode = useCallback((enabled: boolean) => {
    setIsDemoMode(enabled);
    saveDemoMode(enabled);
  }, []);

  const handleSaveWorkout = useCallback(
    async (payload: WorkoutPayload, aiAnalysis?: string) => {
      const pace = calculatePace(payload.duracion_min, payload.distancia_km);

      if (!isDemoMode) {
        await sendWorkoutToSheets(scriptUrl, payload);
      }

      const newEntry: WorkoutEntry = {
        ...payload,
        id: `run-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ritmo: `${pace.formatted} min/km`,
        syncStatus: isDemoMode ? "local" : "sent",
        createdAt: new Date().toISOString(),
        aiAnalysis,
      };

      setWorkouts((prev) => [newEntry, ...prev]);
    },
    [isDemoMode, scriptUrl]
  );

  const handleResendWorkout = useCallback(
    async (workout: WorkoutEntry) => {
      await sendWorkoutToSheets(scriptUrl, {
        fecha: workout.fecha,
        tipo: workout.tipo,
        distancia_km: workout.distancia_km,
        duracion_min: workout.duracion_min,
        notas: workout.notas,
      });

      setWorkouts((prev) =>
        prev.map((item) =>
          item.id === workout.id ? { ...item, syncStatus: "sent" } : item
        )
      );
    },
    [scriptUrl]
  );

  const handleDeleteWorkout = useCallback((id: string) => {
    setWorkouts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleClearHistory = useCallback(() => {
    setWorkouts([]);
  }, []);

  const handleLoadDemoSamples = useCallback(() => {
    const samples = createSampleDemoWorkouts();
    setWorkouts((prev) => [...samples, ...prev]);
  }, []);

  const handleExportCsv = useCallback(() => {
    if (workouts.length === 0) return;

    const escapeCsv = (val: string | number) => {
      const str = String(val ?? "");
      if (/[",\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = [
      "fecha",
      "tipo",
      "distancia_km",
      "duracion_min",
      "ritmo",
      "notas",
      "estado",
    ];
    const rows = workouts.map((w) =>
      [
        escapeCsv(w.fecha),
        escapeCsv(w.tipo),
        escapeCsv(w.distancia_km),
        escapeCsv(w.duracion_min),
        escapeCsv(w.ritmo),
        escapeCsv(w.notas),
        escapeCsv(w.syncStatus === "sent" ? "Enviado a Sheets" : "Local"),
      ].join(",")
    );

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `runtracker-sheets-${getTodayLocalDate()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [workouts]);

  const handleNavigateSection = useCallback((section: MobileTab) => {
    setMobileTab(section);
    const target = document.getElementById(section);
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111317] flex flex-col">
      <TopBar
        onExportCsv={handleExportCsv}
        hasWorkouts={workouts.length > 0}
        onNavigateSection={handleNavigateSection}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-4 md:pt-8 pb-24 md:pb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Quick Workout Form */}
          <div
            className={`lg:col-span-5 ${
              mobileTab === "registrar" ? "block" : "hidden md:block"
            }`}
          >
            <WorkoutForm
              isDemoMode={isDemoMode}
              scriptUrl={scriptUrl}
              onSaveWorkout={handleSaveWorkout}
            />
          </div>

          {/* Right column: History + Apps Script Connection */}
          <div className="lg:col-span-7 space-y-6">
            <div
              className={
                mobileTab === "historial" ? "block" : "hidden md:block"
              }
            >
              <HistorySection
                workouts={workouts}
                isDemoMode={isDemoMode}
                onResendWorkout={handleResendWorkout}
                onDeleteWorkout={handleDeleteWorkout}
                onLoadDemoSamples={handleLoadDemoSamples}
              />
            </div>

            <div
              className={
                mobileTab === "conexion" ? "block" : "hidden md:block"
              }
            >
              <ConnectionSettings
                scriptUrl={scriptUrl}
                isDemoMode={isDemoMode}
                hasWorkouts={workouts.length > 0}
                onChangeScriptUrl={handleChangeScriptUrl}
                onToggleDemoMode={handleToggleDemoMode}
                onClearHistory={handleClearHistory}
              />
            </div>
          </div>
        </div>
      </main>

      <MobileBottomNav
        activeTab={mobileTab}
        onSelectTab={setMobileTab}
        workoutCount={workouts.length}
      />
    </div>
  );
}
