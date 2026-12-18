export const DEFAULT_OLLAMA_URL = "http://localhost:11434";
export const OLLAMA_URL_STORAGE_KEY = "ollama-server-url";

export function normalizeOllamaUrl(url: string): string {
  const trimmed = url.trim().replace(/\/+$/, "");
  return trimmed || DEFAULT_OLLAMA_URL;
}

export function getOllamaUrl(): string {
  try {
    const stored = localStorage.getItem(OLLAMA_URL_STORAGE_KEY);
    return stored ? normalizeOllamaUrl(stored) : DEFAULT_OLLAMA_URL;
  } catch {
    return DEFAULT_OLLAMA_URL;
  }
}

export function setOllamaUrl(url: string): string {
  const normalized = normalizeOllamaUrl(url);
  try {
    localStorage.setItem(OLLAMA_URL_STORAGE_KEY, normalized);
  } catch {
    // Ignore storage failures.
  }
  return normalized;
}

export function resetOllamaUrl(): string {
  try {
    localStorage.removeItem(OLLAMA_URL_STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
  return DEFAULT_OLLAMA_URL;
}
