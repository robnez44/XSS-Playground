import { isAxiosError } from "axios";

// Forma de las respuestas de error de la API
type ApiErrorBody = {
  error?: string;
  details?: Record<string, string[] | undefined>;
};

const FIELD_LABELS: Record<string, string> = {
  author: "Tu nombre",
  catName: "Nombre para el gato",
  justification: "Justificación",
};

// Convierte cualquier error en un mensaje para el usuario; el detalle técnico queda en la consola
export function describeError(err: unknown, fallback: string): string {
  console.error(err);

  if (!isAxiosError<ApiErrorBody>(err)) return fallback;

  // Sin respuesta: sin internet, servidor caído o bloqueado por CORS
  if (!err.response) {
    return "No hay conexión con el servidor. Revisa tu internet o intenta de nuevo en un momento.";
  }

  const { status, data } = err.response;

  // Validación de zod: decir qué campos revisar
  if (status === 400 && data?.details) {
    const fields = Object.keys(data.details).map((field) => FIELD_LABELS[field] ?? field);
    if (fields.length > 0) return `Revisa estos campos: ${fields.join(", ")}.`;
  }

  // Rate limit y body muy grande: el servidor ya manda un mensaje pensado para el usuario
  if ((status === 429 || status === 413) && data?.error) return data.error;

  return fallback;
}
