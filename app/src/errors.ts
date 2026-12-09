import { isAxiosError } from "axios";

// Forma de las respuestas de error de la API
type ApiErrorBody = {
  error?: string;
  details?: Record<string, string[] | undefined>;
};

const FIELD_LABELS: Record<string, string> = {
  author: "Your name",
  catName: "Name for the cat",
  justification: "Reason",
};

// Convierte cualquier error en un mensaje para el usuario; el detalle técnico queda en la consola
export function describeError(err: unknown, fallback: string): string {
  console.error(err);

  if (!isAxiosError<ApiErrorBody>(err)) return fallback;

  // Sin respuesta: sin internet, servidor caído o bloqueado por CORS
  if (!err.response) {
    return "Can't reach the server. Check your connection or try again in a moment.";
  }

  const { status, data } = err.response;

  // Validación de zod: decir qué campos revisar
  if (status === 400 && data?.details) {
    const fields = Object.keys(data.details).map((field) => FIELD_LABELS[field] ?? field);
    if (fields.length > 0) return `Please check these fields: ${fields.join(", ")}.`;
  }

  // Rate limit y body muy grande: el servidor ya manda un mensaje pensado para el usuario
  if ((status === 429 || status === 413) && data?.error) return data.error;

  return fallback;
}
