import "server-only";

export function text(fd: FormData, key: string, max = 500): string | null {
  const v = fd.get(key);
  if (typeof v !== "string") return null;
  const s = v.trim().slice(0, max);
  return s.length ? s : null;
}

export function list(fd: FormData, key: string): string[] {
  const v = fd.get(key);
  if (typeof v !== "string") return [];
  const sep = v.includes("\n") ? /\n/ : /,/;
  return Array.from(
    new Set(
      v
        .split(sep)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => s.slice(0, 120)),
    ),
  ).slice(0, 40);
}

export function dbError(error: { message: string; code?: string } | null, fallback: string) {
  if (!error) return fallback;
  if (error.code === "23514") return "Algum campo está fora do formato esperado. Confira e salve de novo.";
  if (error.code === "42501") return "Sua sessão expirou. Entre de novo para continuar.";
  return fallback;
}
