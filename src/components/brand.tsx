import { STAGES } from "@/lib/stages";
import { cn } from "@/lib/utils";

/** Marca: a paleta das seis etapas do funil, lado a lado. */
export function PaletteMark({ className, size = 10 }: { className?: string; size?: number }) {
  return (
    <span aria-hidden className={cn("inline-flex", className)}>
      {STAGES.map((s) => (
        <span key={s.id} style={{ backgroundColor: s.swatch, width: size, height: size * 1.6 }} />
      ))}
    </span>
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <PaletteMark size={6} />
      <span className="text-[15px] font-bold tracking-[-0.01em] text-ink">CRM Elcio</span>
    </span>
  );
}
