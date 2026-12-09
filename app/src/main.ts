import { isAxiosError, type AxiosError } from 'axios';
import {
  getComments,
  createComment,
  deleteComment,
  deleteAllComments,
} from './api';
import { getMode, setMode, type RenderMode } from './mode';
import { renderComments, appendComments } from './render';
import { renderPayloads } from './payloads';

// Se lee una sola vez al cargar: cambiar de modo recarga la página
const mode: RenderMode = getMode();

// error 
const handleAxiosError: (err: unknown, msg?: string) => void = (err, msg = "Error de red") => {
  const e = err as AxiosError<{ error?: string; mensaje?: string }>;
  let out:string = msg;
  if (e.response) out += ` (${e.response.status}) ${e.response.data?.error ?? e.response.data?.mensaje ?? ""}`;
  else if (e.request) out += " (sin respuesta del servidor)";
  else out += `: ${(e as Error).message}`;
  console.error(out);
  alert(out);
};

const commentsEl = document.getElementById("comments") as HTMLElement;
const form = document.getElementById("form") as HTMLFormElement;
const submitBtn = document.getElementById("submitBtn") as HTMLButtonElement;
const loadMoreBtn = document.getElementById("loadMoreBtn") as HTMLButtonElement;
const deleteAllBtn = document.getElementById("deleteAllBtn") as HTMLButtonElement;

// Cursor de la siguiente página; null = no hay más
let nextCursor: string | null = null;

const updateLoadMore = (): void => {
  loadMoreBtn.hidden = nextCursor === null;
};

const refresh: () => Promise<void> = async () => {
  try {
    const page = await getComments();
    renderComments(commentsEl, page.comments, mode);
    nextCursor = page.nextCursor;
    updateLoadMore();
  } catch (e) {
    handleAxiosError(e, "No se pudieron cargar los comentarios");
  }
};

const loadMore = async (): Promise<void> => {
  if (nextCursor === null) return;
  loadMoreBtn.disabled = true;

  try {
    const page = await getComments(nextCursor);
    appendComments(commentsEl, page.comments, mode);
    nextCursor = page.nextCursor;
    updateLoadMore();
  } catch (e) {
    handleAxiosError(e, "No se pudieron cargar más comentarios");
  } finally {
    loadMoreBtn.disabled = false;
  }
};

const onSubmit: (ev: SubmitEvent) => Promise<void> = async (ev) => {
  ev.preventDefault();
  submitBtn.disabled = true;

  const author:string = (document.getElementById("author") as HTMLInputElement).value.trim();
  const catName:string = (document.getElementById("catName") as HTMLInputElement).value.trim();
  const justification:string = (document.getElementById("justification") as HTMLTextAreaElement).value.trim();

  if (!author || !catName || !justification) { submitBtn.disabled = false; return; }

  try {
    await createComment({ author, catName, justification });
    form.reset();
    await refresh();
  } catch (e) {
    handleAxiosError(e, "No se pudo enviar tu propuesta");
  } finally {
    submitBtn.disabled = false;
  }
};

// Un solo listener en la lista para todos los botones de borrar, incluidos los que se agreguen después
const onCommentsClick = async (ev: MouseEvent): Promise<void> => {
  const btn = (ev.target as HTMLElement).closest<HTMLButtonElement>("button.delete-btn");
  const id = btn?.dataset.id;
  if (!btn || !id) return;

  btn.disabled = true;
  try {
    await deleteComment(id);
    btn.closest("article")?.remove();
  } catch (e) {
    // 404: ya no existía (lo borró el TTL u otra pestaña); el resultado es el mismo
    if (isAxiosError(e) && e.response?.status === 404) {
      btn.closest("article")?.remove();
      return;
    }
    btn.disabled = false;
    handleAxiosError(e, "No se pudo borrar el comentario");
  }
};

const onDeleteAll = async (): Promise<void> => {
  if (!confirm("¿Borrar todos tus comentarios? No se puede deshacer.")) return;

  deleteAllBtn.disabled = true;
  try {
    await deleteAllComments();
    await refresh();
  } catch (e) {
    handleAxiosError(e, "No se pudieron borrar los comentarios");
  } finally {
    deleteAllBtn.disabled = false;
  }
};

// Interruptor de modo: marcado = seguro; refleja el modo actual y recarga al cambiar
const modeToggle = document.getElementById("modeToggle") as HTMLInputElement;
modeToggle.checked = mode === "safe";
modeToggle.addEventListener("change", () => {
  setMode(modeToggle.checked ? "safe" : "vulnerable");
});

form.addEventListener("submit", onSubmit);
loadMoreBtn.addEventListener("click", loadMore);
commentsEl.addEventListener("click", onCommentsClick);
deleteAllBtn.addEventListener("click", onDeleteAll);
renderPayloads(document.getElementById("payloadList") as HTMLElement);
refresh(); 