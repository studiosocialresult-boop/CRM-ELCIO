import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Client, ClientNote, Contact, DealWithRefs, Service } from "@/lib/types";

const DEAL_SELECT = "*, client:clients(id, name), service:services(id, name)";

function num<T extends { value?: unknown; base_price?: unknown }>(row: T): T {
  const out = { ...row } as Record<string, unknown>;
  if ("value" in out) out.value = Number(out.value);
  if ("base_price" in out) out.base_price = Number(out.base_price);
  return out as T;
}

export async function listClients(query?: string) {
  const supabase = await createClient();
  let q = supabase.from("clients").select("*").order("name", { ascending: true });
  if (query) {
    const term = query.replace(/[%_,()]/g, " ").trim();
    if (term) q = q.or(`name.ilike.%${term}%,email.ilike.%${term}%,city.ilike.%${term}%,instagram.ilike.%${term}%`);
  }
  const { data, error } = await q;
  if (error) throw error;
  return (data ?? []) as Client[];
}

export async function listClientOptions() {
  const supabase = await createClient();
  const { data } = await supabase.from("clients").select("id, name").order("name");
  return (data ?? []) as Pick<Client, "id" | "name">[];
}

export async function getClientDetail(id: string) {
  const supabase = await createClient();
  const [client, contacts, notes, deals] = await Promise.all([
    supabase.from("clients").select("*").eq("id", id).maybeSingle(),
    supabase.from("contacts").select("*").eq("client_id", id).order("is_primary", { ascending: false }).order("name"),
    supabase.from("client_notes").select("*").eq("client_id", id).order("created_at", { ascending: false }).limit(100),
    supabase.from("deals").select(DEAL_SELECT).eq("client_id", id).order("created_at", { ascending: false }),
  ]);
  if (!client.data) return null;
  return {
    client: client.data as Client,
    contacts: (contacts.data ?? []) as Contact[],
    notes: (notes.data ?? []) as ClientNote[],
    deals: ((deals.data ?? []) as DealWithRefs[]).map(num),
  };
}

/** Contagem de negócios em aberto e valor por cliente, para a lista. */
export async function openDealsByClient() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("deals")
    .select("client_id, value")
    .in("stage", ["novo", "qualificado", "proposta", "negociacao"]);
  const map = new Map<string, { count: number; value: number }>();
  for (const d of data ?? []) {
    if (!d.client_id) continue;
    const cur = map.get(d.client_id) ?? { count: 0, value: 0 };
    cur.count += 1;
    cur.value += Number(d.value);
    map.set(d.client_id, cur);
  }
  return map;
}

export async function listServices(onlyActive = false) {
  const supabase = await createClient();
  let q = supabase.from("services").select("*").order("active", { ascending: false }).order("created_at");
  if (onlyActive) q = q.eq("active", true);
  const { data, error } = await q;
  if (error) throw error;
  return ((data ?? []) as Service[]).map(num);
}

export async function listDeals() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("deals")
    .select(DEAL_SELECT)
    .order("position", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return ((data ?? []) as DealWithRefs[]).map(num);
}
