const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const brlCompact = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

export function money(value: number | string | null | undefined) {
  return brl.format(Number(value ?? 0));
}

/** R$ 1.000 (sem centavos quando redondo). */
export function moneyShort(value: number | string | null | undefined) {
  const n = Number(value ?? 0);
  return Number.isInteger(n) ? brlCompact.format(n) : brl.format(n);
}

const dateFmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", timeZone: "America/Sao_Paulo" });
const dateLongFmt = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "long",
  year: "numeric",
  timeZone: "America/Sao_Paulo",
});
const dateTimeFmt = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

/** Datas "puras" (yyyy-mm-dd) vêm sem fuso; tratamos como meio-dia em São Paulo. */
function parse(value: string) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T12:00:00-03:00`) : new Date(value);
}

export function shortDate(value: string) {
  return dateFmt.format(parse(value)).replace(".", "");
}

export function longDate(value: string) {
  return dateLongFmt.format(parse(value));
}

export function dateTime(value: string) {
  return dateTimeFmt.format(parse(value)).replace(".", "");
}

/** Hoje em São Paulo no formato yyyy-mm-dd. */
export function todayISO() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(new Date());
}

export function daysFromToday(isoDate: string) {
  const a = parse(isoDate).getTime();
  const b = parse(todayISO()).getTime();
  return Math.round((a - b) / 86_400_000);
}

export function followUpLabel(isoDate: string) {
  const d = daysFromToday(isoDate);
  if (d === 0) return "Hoje";
  if (d === 1) return "Amanhã";
  if (d === -1) return "Ontem";
  if (d < 0) return `${Math.abs(d)} dias atrasado`;
  return shortDate(isoDate);
}

/** Converte "1.500,00", "1500.5" ou "1500" para número. */
export function parseMoney(input: FormDataEntryValue | null): number {
  if (input == null) return 0;
  let s = String(input).trim().replace(/[R$\s]/g, "");
  if (!s) return 0;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  const n = Number(s);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : NaN;
}

export function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

