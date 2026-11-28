import {
  DEFAULT_APPS_SCRIPT_URL,
  WorkoutEntry,
  calculatePace,
  getTodayLocalDate,
} from "../types/workout";

const STORAGE_KEYS = {
  WORKOUTS: "runtracker_sheets_workouts_v1",
  SCRIPT_URL: "runtracker_sheets_exec_url_v1",
  DEMO_MODE: "runtracker_sheets_demo_mode_v1",
} as const;

export function loadWorkouts(): WorkoutEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.WORKOUTS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is WorkoutEntry =>
        item &&
        typeof item.id === "string" &&
        typeof item.fecha === "string" &&
        typeof item.tipo === "string" &&
        typeof item.distancia_km === "number" &&
        typeof item.duracion_min === "number"
    );
  } catch {
    return [];
  }
}

export function saveWorkouts(workouts: WorkoutEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.WORKOUTS, JSON.stringify(workouts));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function loadScriptUrl(): string {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.SCRIPT_URL);
    return saved && saved.trim().length > 0 ? saved : DEFAULT_APPS_SCRIPT_URL;
  } catch {
    return DEFAULT_APPS_SCRIPT_URL;
  }
}

export function saveScriptUrl(url: string): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SCRIPT_URL, url.trim());
  } catch {
    // Ignore storage errors
  }
}

export function loadDemoMode(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEYS.DEMO_MODE) === "true";
  } catch {
    return false;
  }
}

export function saveDemoMode(enabled: boolean): void {
  try {
    localStorage.setItem(STORAGE_KEYS.DEMO_MODE, enabled ? "true" : "false");
  } catch {
    // Ignore storage errors
  }
}

export function createSampleDemoWorkouts(): WorkoutEntry[] {
  const today = getTodayLocalDate();
  const d1 = new Date();
  d1.setDate(d1.getDate() - 2);
  const d2 = new Date();
  d2.setDate(d2.getDate() - 5);

  const fmt = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  const samples: Array<Omit<WorkoutEntry, "id" | "ritmo" | "createdAt">> = [
    {
      fecha: today,
      tipo: "Correr",
      distancia_km: 8.4,
      duracion_min: 42,
      notas: "Rodaje aeróbico constante con últimos 2 km progresivos.",
      syncStatus: "local",
    },
    {
      fecha: fmt(d1),
      tipo: "Trail",
      distancia_km: 12.6,
      duracion_min: 81,
      notas: "Sendero con desnivel moderado y terreno seco.",
      syncStatus: "local",
    },
    {
      fecha: fmt(d2),
      tipo: "Caminata",
      distancia_km: 5.2,
      duracion_min: 54,
      notas: "Caminata de recuperación activa a ritmo vivo.",
      syncStatus: "local",
    },
  ];

  return samples.map((item, idx) => {
    const pace = calculatePace(item.duracion_min, item.distancia_km);
    return {
      ...item,
      id: `demo-${Date.now()}-${idx}`,
      ritmo: `${pace.formatted} min/km`,
      createdAt: new Date(Date.now() - idx * 3600_000).toISOString(),
    };
  });
}
