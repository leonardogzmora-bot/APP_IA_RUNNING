export type WorkoutType = "Correr" | "Caminata" | "Trail";

export type WorkoutFilter = "Todas" | WorkoutType;

export type SyncStatus = "sent" | "local";

export interface WorkoutPayload {
  fecha: string;
  tipo: WorkoutType;
  distancia_km: number;
  duracion_min: number;
  notas: string;
}

export interface WorkoutEntry extends WorkoutPayload {
  id: string;
  ritmo: string;
  syncStatus: SyncStatus;
  createdAt: string;
  aiAnalysis?: string;
}

export const DEFAULT_APPS_SCRIPT_URL =
  "https://script.google.com/macros/s/AKfycbxjbEFAnqm3MV0-8EBCJPLwKhWDnUiRfPt2ZZ1faW32PZbULJQFcwZ8TGYQu6PEqsk/exec";

export const WORKOUT_TYPES: WorkoutType[] = ["Correr", "Caminata", "Trail"];

export const WORKOUT_FILTERS: WorkoutFilter[] = ["Todas", "Correr", "Caminata", "Trail"];

export function getTodayLocalDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function calculatePace(durationMin: number, distanceKm: number): {
  formatted: string;
  isValid: boolean;
  secondsPerKm: number | null;
} {
  if (!Number.isFinite(durationMin) || !Number.isFinite(distanceKm) || durationMin <= 0 || distanceKm <= 0) {
    return { formatted: "--:--", isValid: false, secondsPerKm: null };
  }
  const secondsPerKm = Math.round((durationMin / distanceKm) * 60);
  const mins = Math.floor(secondsPerKm / 60);
  const secs = secondsPerKm % 60;
  return {
    formatted: `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`,
    isValid: true,
    secondsPerKm,
  };
}

export function formatDisplayDate(isoDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) {
    return isoDate;
  }
  const [y, m, d] = isoDate.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(dateObj);
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}
