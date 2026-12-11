"use server";

import { revalidatePath } from "next/cache";
import { parseMoney } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, ServiceCategory } from "@/lib/types";
import { dbError, list, text } from "./shared";

const CATEGORIES: ServiceCategory[] = ["landing_page", "social_media", "outro"];

function serviceFields(fd: FormData) {
  const cat = String(fd.get("category") ?? "outro");
  const days = Number(fd.get("default_days"));
  return {
    name: text(fd, "name", 120),
    category: ((CATEGORIES as string[]).includes(cat) ? cat : "outro") as ServiceCategory,
    description: text(fd, "description", 1000),
    base_price: parseMoney(fd.get("base_price")),
    price_is_starting: fd.get("price_is_starting") === "on",
    billing: fd.get("billing") === "mensal" ? "mensal" : "unico",
    default_days: Number.isInteger(days) && days > 0 ? days : null,
    includes: list(fd, "includes"),
  };
}

export async function saveServiceAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const id = text(fd, "id", 64);
  const fields = serviceFields(fd);
  if (!fields.name) return { ok: false, error: "Dê um nome ao serviço." };
  if (Number.isNaN(fields.base_price)) return { ok: false, error: "Preço inválido. Use um valor como 1.000,00." };

  const supabase = await createClient();
  const { error } = id
    ? await supabase.from("services").update(fields).eq("id", id)
    : await supabase.from("services").insert(fields);
  if (error) return { ok: false, error: dbError(error, "Não foi possível salvar o serviço.") };

  revalidatePath("/servicos");
  return { ok: true, message: id ? "Serviço atualizado." : "Serviço criado." };
}

export async function setServiceActiveAction(id: string, active: boolean): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("services").update({ active }).eq("id", id);
  if (error) return { ok: false, error: dbError(error, "Não foi possível alterar o serviço.") };
  revalidatePath("/servicos");
  return { ok: true, message: active ? "Serviço reativado." : "Serviço pausado." };
}

export async function deleteServiceAction(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) return { ok: false, error: dbError(error, "Não foi possível excluir o serviço.") };
  revalidatePath("/servicos");
  return { ok: true, message: "Serviço excluído." };
}

export async function restoreStarterServicesAction(): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("restore_starter_services");
  if (error) return { ok: false, error: dbError(error, "Não foi possível criar o catálogo inicial.") };
  revalidatePath("/servicos");
  return { ok: true, message: "Landing page e pacote de artes adicionados." };
}
