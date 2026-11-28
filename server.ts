import "dotenv/config";
import express from "express";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.NODE_ENV === "production" ? Number(process.env.PORT) || 3000 : 3000;
const ALLOWED_TYPES = new Set(["Correr", "Caminata", "Trail"]);

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function formatPace(durationMin: number, distanceKm: number): string {
  if (!Number.isFinite(durationMin) || !Number.isFinite(distanceKm) || durationMin <= 0 || distanceKm <= 0) {
    return "--:-- min/km";
  }
  const totalSeconds = Math.round((durationMin / distanceKm) * 60);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")} min/km`;
}

async function createServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: "64kb" }));

  app.post("/api/analyze", async (req, res) => {
    try {
      const body = req.body ?? {};
      const tipo = typeof body.tipo === "string" ? body.tipo.trim() : "";
      const fecha = typeof body.fecha === "string" ? body.fecha.trim().slice(0, 20) : "";
      const distanciaKm = Number(body.distancia_km);
      const duracionMin = Number(body.duracion_min);
      const notas = typeof body.notas === "string" ? body.notas.trim().slice(0, 600) : "";

      if (!ALLOWED_TYPES.has(tipo)) {
        res.status(400).json({ error: "Tipo de entrenamiento inválido. Usa Correr, Caminata o Trail." });
        return;
      }

      if (!Number.isFinite(distanciaKm) || distanciaKm <= 0 || distanciaKm > 500) {
        res.status(400).json({ error: "La distancia debe ser un número mayor a 0 km." });
        return;
      }

      if (!Number.isFinite(duracionMin) || duracionMin <= 0 || duracionMin > 3000) {
        res.status(400).json({ error: "La duración debe ser un número mayor a 0 minutos." });
        return;
      }

      const ai = getGeminiClient();
      if (!ai) {
        res.status(503).json({
          error: "Falta configurar GEMINI_API_KEY en el servidor (Settings > Secrets) para analizar con IA.",
        });
        return;
      }

      const paceLabel = formatPace(duracionMin, distanciaKm);
      const prompt = [
        `Fecha: ${fecha || "Hoy"}`,
        `Disciplina: ${tipo}`,
        `Distancia: ${distanciaKm} km`,
        `Duración: ${duracionMin} min`,
        `Ritmo medio: ${paceLabel}`,
        `Notas del atleta: ${notas ? notas : "Sin notas adicionales"}`,
      ].join("\n");

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          systemInstruction:
            "Eres un entrenador de running y resistencia práctico y directo. Responde en español en máximo 3 frases breves (entre 35 y 65 palabras en total). Evalúa el ritmo y el volumen de la sesión registrada y da una recomendación concreta de recuperación o siguiente entrenamiento. No uses markdown, viñetas, asteriscos ni saludos largos.",
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const analysis = response.text?.trim();
      if (!analysis) {
        res.status(502).json({ error: "La IA no devolvió texto de análisis. Intenta nuevamente." });
        return;
      }

      res.json({ analysis, pace: paceLabel });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Error inesperado al consultar Gemini.";
      console.error("Error in /api/analyze:", message);
      res.status(502).json({
        error: "No se pudo completar el análisis con Gemini. Verifica tu clave o intenta más tarde.",
      });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("/{*path}", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`RunTracker Sheets server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
