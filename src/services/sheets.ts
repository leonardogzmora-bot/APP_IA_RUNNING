import { WorkoutPayload, isValidHttpUrl } from "../types/workout";

export async function sendWorkoutToSheets(
  execUrl: string,
  payload: WorkoutPayload
): Promise<void> {
  const targetUrl = execUrl.trim();
  if (!isValidHttpUrl(targetUrl)) {
    throw new Error("La URL de Google Apps Script (/exec) no es válida.");
  }

  const exactBody: WorkoutPayload = {
    fecha: payload.fecha,
    tipo: payload.tipo,
    distancia_km: payload.distancia_km,
    duracion_min: payload.duracion_min,
    notas: payload.notas,
  };

  await fetch(targetUrl, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify(exactBody),
  });
}

export async function analyzeWorkoutWithAI(
  payload: WorkoutPayload
): Promise<{ analysis: string; pace: string }> {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as {
    analysis?: string;
    pace?: string;
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error || "No se pudo obtener el análisis de Gemini.");
  }

  if (!data.analysis) {
    throw new Error("La respuesta de Gemini llegó vacía.");
  }

  return {
    analysis: data.analysis,
    pace: data.pace || "",
  };
}
