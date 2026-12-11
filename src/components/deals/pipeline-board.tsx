"use client";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { CalendarClock, Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { moveDealAction } from "@/lib/actions/deals";
import { daysFromToday, followUpLabel, moneyShort } from "@/lib/format";
import { STAGE_BY_ID, STAGES } from "@/lib/stages";
import type { DealStage, DealWithRefs } from "@/lib/types";
import { cn } from "@/lib/utils";
import { DealDialog, type DealFormOptions } from "./deal-form";

type Columns = Record<DealStage, DealWithRefs[]>;

function group(deals: DealWithRefs[]): Columns {
  const cols = Object.fromEntries(STAGES.map((s) => [s.id, [] as DealWithRefs[]])) as Columns;
  for (const d of deals) cols[d.stage].push(d);
  for (const s of STAGES) cols[s.id].sort((a, b) => a.position - b.position);
  return cols;
}

function findStage(cols: Columns, id: string): DealStage | null {
  if (id in cols) return id as DealStage;
  for (const s of STAGES) if (cols[s.id].some((d) => d.id === id)) return s.id;
  return null;
}

function positionAt(list: DealWithRefs[], index: number) {
  const before = list[index - 1]?.position;
  const after = list[index + 1]?.position;
  if (before === undefined && after === undefined) return 0;
  if (before === undefined) return after! - 1000;
  if (after === undefined) return before + 1000;
  return (before + after) / 2;
}

function DealCardBody({ deal, lifted = false }: { deal: DealWithRefs; lifted?: boolean }) {
  const open = STAGE_BY_ID[deal.stage].open;
  const late = open && deal.follow_up_on ? daysFromToday(deal.follow_up_on) < 0 : false;
  const today = open && deal.follow_up_on ? daysFromToday(deal.follow_up_on) === 0 : false;

  return (
    <div
      className={cn(
        "rounded-[3px] border bg-artboard px-3.5 py-3 text-left",
        lifted ? "selection-handles border-transparent shadow-[0_18px_40px_-16px_rgba(24,32,46,0.45)]" : "border-hairline",
      )}
    >
      {lifted ? (
        <>
          <span className="handle-bl" />
          <span className="handle-br" />
        </>
      ) : null}
      <p className="text-[14px] font-semibold leading-snug text-ink">{deal.title}</p>
      {deal.client ? <p className="mt-0.5 truncate text-[13px] text-graphite">{deal.client.name}</p> : null}
      <div className="mt-3 flex items-end justify-between gap-2">
        <span className="tabular text-[15px] font-bold tracking-[-0.01em]">{moneyShort(deal.value)}</span>
        {open && deal.follow_up_on ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 text-[12px]",
              late ? "font-medium text-danger" : today ? "font-medium text-magenta" : "text-graphite",
            )}
          >
            <CalendarClock className="size-3.5" />
            {followUpLabel(deal.follow_up_on)}
          </span>
        ) : null}
      </div>
      {deal.stage === "perdido" && deal.lost_reason ? (
        <p className="mt-2 border-t border-hairline-soft pt-2 text-[12px] text-graphite">{deal.lost_reason}</p>
      ) : null}
    </div>
  );
}

function SortableDeal({ deal, onOpen }: { deal: DealWithRefs; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: deal.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("touch-manipulation", isDragging && "opacity-35")}
    >
      <div
        {...attributes}
        {...listeners}
        onClick={onOpen}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            onOpen();
            return;
          }
          listeners?.onKeyDown?.(e);
        }}
        aria-roledescription="negócio arrastável"
        aria-label={`${deal.title}, ${moneyShort(deal.value)}. Enter abre. Espaço pega para mover.`}
        className="block w-full cursor-grab rounded-[3px] outline-offset-2 hover:[&>div]:border-graphite active:cursor-grabbing"
      >
        <DealCardBody deal={deal} />
      </div>
    </li>
  );
}

function Column({
  stage,
  deals,
  onAdd,
  onOpen,
}: {
  stage: DealStage;
  deals: DealWithRefs[];
  onAdd: () => void;
  onOpen: (d: DealWithRefs) => void;
}) {
  const info = STAGE_BY_ID[stage];
  const { setNodeRef, isOver } = useDroppable({ id: stage });
  const total = deals.reduce((s, d) => s + d.value, 0);

  return (
    <section aria-label={info.label} className="flex w-[248px] shrink-0 flex-col">
      <header className="mb-1.5 px-0.5">
        <div className="flex items-center gap-2">
          <span aria-hidden className="h-3 w-5 rounded-[1px]" style={{ backgroundColor: info.swatch }} />
          <h2 className="text-[13px] font-semibold text-ink">{info.label}</h2>
          <span className="tabular text-[12px] text-graphite">{deals.length}</span>
        </div>
        <p className="tabular mt-0.5 text-[12px] text-graphite">{moneyShort(total)}</p>
      </header>
      <div
        ref={setNodeRef}
        className={cn(
          "flex min-h-[200px] flex-1 flex-col rounded-[var(--radius-frame)] border bg-[#f1f2f5] transition-colors",
          isOver ? "border-magenta bg-magenta-soft/60" : "border-[#d3d7de]",
        )}
        style={{ borderTop: `3px solid ${info.swatch}` }}
      >
        <SortableContext items={deals.map((d) => d.id)} strategy={verticalListSortingStrategy}>
          <ul className="flex flex-col gap-2 p-2">
            {deals.map((d) => (
              <SortableDeal key={d.id} deal={d} onOpen={() => onOpen(d)} />
            ))}
          </ul>
        </SortableContext>
        {info.open ? (
          <button
            type="button"
            onClick={onAdd}
            className="mx-2 mb-2 mt-auto flex items-center gap-1.5 rounded-[3px] px-2 py-1.5 text-[13px] text-graphite hover:bg-artboard hover:text-ink"
          >
            <Plus className="size-3.5" /> Adicionar
          </button>
        ) : deals.length === 0 ? (
          <p className="px-3 py-3 text-[12px] text-graphite">Arraste um negócio para cá.</p>
        ) : null}
      </div>
    </section>
  );
}

export function PipelineBoard({ deals, options }: { deals: DealWithRefs[]; options: DealFormOptions }) {
  const router = useRouter();
  const search = useSearchParams();
  const [cols, setCols] = useState<Columns>(() => group(deals));
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dragFrom, setDragFrom] = useState<DealStage | null>(null);
  const [dialog, setDialog] = useState<{ deal?: DealWithRefs; stage?: DealStage } | null>(null);
  const [, start] = useTransition();

  // Dados novos do servidor substituem o estado local
  const [prevDeals, setPrevDeals] = useState(deals);
  if (prevDeals !== deals) {
    setPrevDeals(deals);
    setCols(group(deals));
  }

  // ?negocio=<id> abre o negócio (link vindo da ficha do cliente ou do painel)
  const target = search.get("negocio");
  const [handledTarget, setHandledTarget] = useState<string | null>(null);
  if (target && target !== handledTarget) {
    setHandledTarget(target);
    const d = deals.find((x) => x.id === target);
    if (d) setDialog({ deal: d });
  }
  useEffect(() => {
    if (target) router.replace("/pipeline", { scroll: false });
  }, [target, router]);

  // Setas para os lados pulam de etapa em etapa; para cima e para baixo reordenam.
  const colsRef = useRef(cols);
  useEffect(() => {
    colsRef.current = cols;
  }, [cols]);
  const coordinateGetter = useMemo<KeyboardCoordinateGetter>(
    () => (event, args) => {
      if (event.code === "ArrowRight" || event.code === "ArrowLeft") {
        event.preventDefault();
        const { active, droppableRects, collisionRect } = args.context;
        if (!active || !collisionRect) return undefined;
        const current = findStage(colsRef.current, String(active.id));
        if (!current) return undefined;
        const index = STAGES.findIndex((s) => s.id === current) + (event.code === "ArrowRight" ? 1 : -1);
        const next = STAGES[index];
        if (!next) return undefined;
        const rect = droppableRects.get(next.id);
        if (!rect) return undefined;
        return { x: rect.left + 8, y: rect.top + 8 };
      }
      return sortableKeyboardCoordinates(event, args);
    },
    [],
  );

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    // No celular: segure o cartão por um instante para arrastar; deslizar rola o quadro.
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter }),
  );

  const active = useMemo(() => {
    if (!activeId) return null;
    for (const s of STAGES) {
      const d = cols[s.id].find((x) => x.id === activeId);
      if (d) return d;
    }
    return null;
  }, [activeId, cols]);

  function onDragStart(e: DragStartEvent) {
    const id = String(e.active.id);
    setActiveId(id);
    setDragFrom(findStage(cols, id));
  }

  function onDragOver(e: DragOverEvent) {
    const { active, over } = e;
    if (!over) return;
    const from = findStage(cols, String(active.id));
    const to = findStage(cols, String(over.id));
    if (!from || !to || from === to) return;

    setCols((prev) => {
      const source = prev[from];
      const dest = prev[to];
      const item = source.find((d) => d.id === active.id);
      if (!item) return prev;
      const overIndex = dest.findIndex((d) => d.id === over.id);
      const index = overIndex >= 0 ? overIndex : dest.length;
      return {
        ...prev,
        [from]: source.filter((d) => d.id !== active.id),
        [to]: [...dest.slice(0, index), { ...item, stage: to }, ...dest.slice(index)],
      };
    });
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    const id = String(active.id);
    setActiveId(null);
    const origin = dragFrom;
    setDragFrom(null);
    if (!over) {
      setCols(group(deals));
      return;
    }

    const stage = findStage(cols, id);
    if (!stage) return;
    let list = cols[stage];
    const oldIndex = list.findIndex((d) => d.id === id);
    const overIndex = list.findIndex((d) => d.id === over.id);
    if (overIndex >= 0 && overIndex !== oldIndex) {
      list = arrayMove(list, oldIndex, overIndex);
    }
    const newIndex = list.findIndex((d) => d.id === id);
    const position = positionAt(list, newIndex);
    const moved = { ...list[newIndex], stage, position };
    list = list.map((d) => (d.id === id ? moved : d));
    setCols((prev) => ({ ...prev, [stage]: list }));

    const original = deals.find((d) => d.id === id);
    if (original && original.stage === stage && original.position === position) return;

    start(async () => {
      const res = await moveDealAction(id, stage, position);
      if (!res.ok) {
        toast.error(res.error);
        setCols(group(deals));
        return;
      }
      if (origin !== stage) {
        if (stage === "ganho") toast.success(`Fechado: ${moneyShort(moved.value)}`);
        if (stage === "perdido" && !moved.lost_reason) {
          setDialog({ deal: moved });
          toast("Anote o motivo da perda para aprender com ela.");
        }
      }
      router.refresh();
    });
  }

  const openDeal = dialog?.deal;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13px] text-graphite">
          Arraste os cartões entre as etapas (no celular, segure antes de arrastar). Pelo teclado: espaço pega, setas movem, espaço solta.
        </p>
        <Button onClick={() => setDialog({ stage: "novo" })}>
          <Plus /> Novo negócio
        </Button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
        onDragCancel={() => {
          setActiveId(null);
          setDragFrom(null);
          setCols(group(deals));
        }}
        accessibility={{
          announcements: {
            onDragStart: ({ active }) => `Pegou ${cols[findStage(cols, String(active.id)) ?? "novo"].find((d) => d.id === active.id)?.title ?? "negócio"}.`,
            onDragOver: ({ over }) => (over ? `Sobre ${STAGE_BY_ID[findStage(cols, String(over.id)) ?? "novo"].label}.` : "Fora das etapas."),
            onDragEnd: ({ over }) => (over ? `Solto em ${STAGE_BY_ID[findStage(cols, String(over.id)) ?? "novo"].label}.` : "Movimento cancelado."),
            onDragCancel: () => "Movimento cancelado.",
          },
          screenReaderInstructions: {
            draggable: "Espaço pega o negócio. Setas movem. Espaço de novo solta. Esc cancela.",
          },
        }}
      >
        <div className="-mx-4 overflow-x-auto px-4 pb-6 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
          <div className="flex gap-4">
            {STAGES.map((s) => (
              <Column
                key={s.id}
                stage={s.id}
                deals={cols[s.id]}
                onAdd={() => setDialog({ stage: s.id })}
                onOpen={(d) => setDialog({ deal: d })}
              />
            ))}
          </div>
        </div>
        <DragOverlay dropAnimation={{ duration: 160, easing: "cubic-bezier(0.2, 0, 0, 1)" }}>
          {active ? (
            <div className="w-[232px] rotate-[-1.5deg]">
              <DealCardBody deal={active} lifted />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <DealDialog
        open={dialog !== null}
        onOpenChange={(o) => {
          if (!o) setDialog(null);
        }}
        deal={openDeal}
        options={options}
        defaults={{ stage: dialog?.stage }}
      />
    </>
  );
}

