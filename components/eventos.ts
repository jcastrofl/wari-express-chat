// Pequeño "puente" para que cualquier botón de la página abra el chat con una pregunta.
export const EVENTO_PREGUNTA = 'wari:preguntar';
export function preguntarAlAsistente(texto: string) {
  window.dispatchEvent(new CustomEvent(EVENTO_PREGUNTA, { detail: texto }));
}
