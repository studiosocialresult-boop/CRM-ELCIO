"use server";

import { revalidatePath } from "next/cache";
import { parseMoney } from "@/lib/format";
import { isStage } from "@/lib/stages";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, DealStage } from "@/lib/types";
import { dbError, text } from "./shared";

function refresh() {
  revalidatePath("/pipeline");
  revalidatePath("/");
  revalidatePath("/clientes", "layout");
}

function dealFields(fd: FormData) {
  const stageRaw = fd.get("stage");
  const followUp = text(fd, "follow_up_on", 10);
  return {
    title: text(fd, "title", 200),
    client_id: text(fd, "client_id", 64),
    service_id: text(fd, "service_id", 64),
    value: parseMoney(fd.get("value")),
    stage: (isStage(stageRaw) ? stageRaw : "novo") as DealStage,
    source: text(fd, "source", 120),
    follow_up_on: followUp && /^\d{4}-\d{2}-\d{2}$/.test(followUp) ? followUp : null,
    lost_reason: text(fd, "lost_reason", 500),
    notes: text(fd, "notes", 5000),
  };
}

export async function saveDealAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const id = text(fd, "id", 64);
  const fields = dealFields(fd);
  if (!fields.title) return { ok: false, error: "Dê um nome ao negócio, por exemplo: Landing page da Clínica Sorriso." };
  if (Number.isNaN(fields.value)) return { ok: false, error: "Valor inválido. Use um valor como 1.500,00." };

  const supabase = await createClient();

  if (id) {
    const { error } = await supabase.from("deals").update(fields).eq("id", id);
    if (error) return { ok: false, error: dbError(error, "Não foi possível salvar o negócio.") };
  } else {
    // Entra no topo da coluna
    const { data: top } = await supabase
      .from("deals")
      .select("position")
      .eq("stage", fields.stage)
      .order("position", { ascending: true })
      .limit(1)
      .maybeSingle();
    const position = (top?.position ?? 1000) - 1000;
    const { error } = await supabase.from("deals").insert({ ...fields, position });
    if (error) return { ok: false, error: dbError(error, "Não foi possível criar o negócio.") };
  }

  refresh();
  return { ok: true, message: id ? "Negócio atualizado." : "Negócio criado." };
}

export async function moveDealAction(id: string, stage: DealStage, position: number): Promise<ActionResult> {
  if (!isStage(stage) || !Number.isFinite(position)) return { ok: false, error: "Movimento inválido." };
  const supabase = await createClient();
  const { error } = await supabase.from("deals").update({ stage, position }).eq("id", id);
  if (error) return { ok: false, error: dbError(error, "Não foi possível mover o negócio.") };
  refresh();
  return { ok: true };
}

export async function deleteDealAction(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("deals").delete().eq("id", id);
  if (error) return { ok: false, error: dbError(error, "Não foi possível excluir o negócio.") };
  refresh();
  return { ok: true, message: "Negócio excluído." };
}
