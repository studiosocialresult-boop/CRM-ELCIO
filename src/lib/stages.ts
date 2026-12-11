import type { DealStage } from "./types";

export type StageInfo = {
  id: DealStage;
  label: string;
  /** Cor do "swatch" da etapa, usada no kanban e no painel. */
  swatch: string;
  /** Texto legível sobre o swatch. */
  onSwatch: string;
  open: boolean;
};

export const STAGES: StageInfo[] = [
  { id: "novo", label: "Novo lead", swatch: "#A7AFBD", onSwatch: "#18202E", open: true },
  { id: "qualificado", label: "Qualificado", swatch: "#3E74E8", onSwatch: "#FFFFFF", open: true },
  { id: "proposta", label: "Proposta enviada", swatch: "#7A4BDB", onSwatch: "#FFFFFF", open: true },
  { id: "negociacao", label: "Negociação", swatch: "#E3A21A", onSwatch: "#18202E", open: true },
  { id: "ganho", label: "Ganho", swatch: "#17905A", onSwatch: "#FFFFFF", open: false },
  { id: "perdido", label: "Perdido", swatch: "#B4472E", onSwatch: "#FFFFFF", open: false },
];

export const STAGE_BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s])) as Record<
  DealStage,
  StageInfo
>;

export const OPEN_STAGES = STAGES.filter((s) => s.open).map((s) => s.id);

export function isStage(value: unknown): value is DealStage {
  return typeof value === "string" && value in STAGE_BY_ID;
}
