export type RenderMode = "vulnerable" | "safe";

const MODE_KEY = "xss-playground:mode";

// Cualquier valor que no sea exactamente "safe" (o que no exista) cuenta como vulnerable
export function getMode(): RenderMode {
  return localStorage.getItem(MODE_KEY) === "safe" ? "safe" : "vulnerable";
}

// Guarda el modo y recarga
export function setMode(mode: RenderMode): void {
  localStorage.setItem(MODE_KEY, mode);
  location.reload();
}
