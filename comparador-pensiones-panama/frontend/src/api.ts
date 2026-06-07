import type { ExtractedData } from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export async function extractPdf(file: File): Promise<ExtractedData> {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${API_URL}/api/pdf/extract`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(payload?.detail ?? "No se pudo extraer la informacion del PDF.");
  }

  return response.json();
}
