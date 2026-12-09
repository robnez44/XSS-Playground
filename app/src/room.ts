const ROOM_KEY = "xss-playground:roomId";

// Devuelve la sala del visitante; si no tiene, crea una y la guarda
export function getRoomId(): string {
  let roomId = localStorage.getItem(ROOM_KEY);
  if (!roomId) {
    roomId = crypto.randomUUID();
    localStorage.setItem(ROOM_KEY, roomId);
  }
  return roomId;
}

// Olvida la sala actual: la próxima llamada a getRoomId() crea una nueva y vacía
export function resetRoom(): void {
  localStorage.removeItem(ROOM_KEY);
}

// Salida de emergencia: si la URL trae ?reset, empieza con una sala nueva y limpia la URL.
// Tiene que correr antes de cargar comentarios, para que ningún payload llegue a ejecutarse.
export function handleResetParam(): void {
  const params = new URLSearchParams(location.search);
  if (!params.has("reset")) return;

  resetRoom();

  params.delete("reset");
  const query = params.toString();
  history.replaceState(null, "", location.pathname + (query ? `?${query}` : "") + location.hash);
}
