"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult, NoteKind } from "@/lib/types";
import { dbError, list, text } from "./shared";

function clientFields(fd: FormData) {
  const kind = fd.get("kind") === "pessoa" ? "pessoa" : "empresa";
  return {
    name: text(fd, "name", 200),
    kind,
    document: text(fd, "document", 30),
    email: text(fd, "email", 200),
    phone: text(fd, "phone", 40),
    website: text(fd, "website", 300),
    instagram: text(fd, "instagram", 100)?.replace(/^@/, "") ?? null,
    city: text(fd, "city", 120),
    source: text(fd, "source", 120),
    tags: list(fd, "tags"),
    notes: text(fd, "notes", 5000),
  };
}

export async function createClientAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const fields = clientFields(fd);
  if (!fields.name) return { ok: false, error: "Dê um nome ao cliente." };

  const supabase = await createClient();
  const { data, error } = await supabase.from("clients").insert(fields).select("id").single();
  if (error || !data) return { ok: false, error: dbError(error, "Não foi possível salvar o cliente.") };

  const contactName = text(fd, "contact_name", 200);
  if (contactName) {
    await supabase.from("contacts").insert({
      client_id: data.id,
      name: contactName,
      role: text(fd, "contact_role", 120),
      email: text(fd, "contact_email", 200),
      phone: text(fd, "contact_phone", 40),
      is_primary: true,
    });
  }

  revalidatePath("/clientes");
  redirect(`/clientes/${data.id}`);
}

export async function updateClientAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const id = text(fd, "id", 64);
  const fields = clientFields(fd);
  if (!id) return { ok: false, error: "Cliente não encontrado." };
  if (!fields.name) return { ok: false, error: "Dê um nome ao cliente." };

  const supabase = await createClient();
  const { error } = await supabase.from("clients").update(fields).eq("id", id);
  if (error) return { ok: false, error: dbError(error, "Não foi possível salvar as alterações.") };

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${id}`);
  return { ok: true, message: "Cliente atualizado." };
}

export async function deleteClientAction(id: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("clients").delete().eq("id", id);
  if (error) return { ok: false, error: dbError(error, "Não foi possível excluir o cliente.") };
  revalidatePath("/clientes");
  revalidatePath("/pipeline");
  redirect("/clientes");
}

export async function addContactAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const clientId = text(fd, "client_id", 64);
  const name = text(fd, "name", 200);
  if (!clientId) return { ok: false, error: "Cliente não encontrado." };
  if (!name) return { ok: false, error: "Informe o nome do contato." };

  const supabase = await createClient();
  const isPrimary = fd.get("is_primary") === "on";
  if (isPrimary) {
    await supabase.from("contacts").update({ is_primary: false }).eq("client_id", clientId);
  }
  const { error } = await supabase.from("contacts").insert({
    client_id: clientId,
    name,
    role: text(fd, "role", 120),
    email: text(fd, "email", 200),
    phone: text(fd, "phone", 40),
    is_primary: isPrimary,
  });
  if (error) return { ok: false, error: dbError(error, "Não foi possível adicionar o contato.") };

  revalidatePath(`/clientes/${clientId}`);
  return { ok: true, message: "Contato adicionado." };
}

export async function deleteContactAction(id: string, clientId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("contacts").delete().eq("id", id);
  if (error) return { ok: false, error: dbError(error, "Não foi possível remover o contato.") };
  revalidatePath(`/clientes/${clientId}`);
  return { ok: true, message: "Contato removido." };
}

const NOTE_KINDS: NoteKind[] = ["nota", "ligacao", "reuniao", "whatsapp", "email"];

export async function addNoteAction(_prev: ActionResult | null, fd: FormData): Promise<ActionResult> {
  const clientId = text(fd, "client_id", 64);
  const body = text(fd, "body", 5000);
  const kindRaw = String(fd.get("kind") ?? "nota");
  const kind = (NOTE_KINDS as string[]).includes(kindRaw) ? kindRaw : "nota";
  if (!clientId) return { ok: false, error: "Cliente não encontrado." };
  if (!body) return { ok: false, error: "Escreva o que aconteceu antes de registrar." };

  const supabase = await createClient();
  const { error } = await supabase.from("client_notes").insert({ client_id: clientId, body, kind });
  if (error) return { ok: false, error: dbError(error, "Não foi possível registrar no histórico.") };

  revalidatePath(`/clientes/${clientId}`);
  return { ok: true, message: "Registrado no histórico." };
}

export async function deleteNoteAction(id: string, clientId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const { error } = await supabase.from("client_notes").delete().eq("id", id);
  if (error) return { ok: false, error: dbError(error, "Não foi possível apagar o registro.") };
  revalidatePath(`/clientes/${clientId}`);
  return { ok: true, message: "Registro apagado." };
}
