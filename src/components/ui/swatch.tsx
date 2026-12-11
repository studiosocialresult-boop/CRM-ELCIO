import { STAGE_BY_ID } from "@/lib/stages";
import type { DealStage } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Amostra de cor da etapa do funil. */
export function Swatch({ stage, className }: { stage: DealStage; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-3 shrink-0 rounded-[2px]", className)}
      style={{ backgroundColor: STAGE_BY_ID[stage].swatch }}
    />
  );
}

export function StageTag({ stage }: { stage: DealStage }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] text-ink">
      <Swatch stage={stage} className="size-2.5" />
      {STAGE_BY_ID[stage].label}
    </span>
  );
}
