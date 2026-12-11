export type DealStage =
  | "novo"
  | "qualificado"
  | "proposta"
  | "negociacao"
  | "ganho"
  | "perdido";

export type Client = {
  id: string;
  name: string;
  kind: "empresa" | "pessoa";
  document: string | null;
  email: string | null;
  phone: string | null;
  website: string | null;
  instagram: string | null;
  city: string | null;
  source: string | null;
  tags: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
};

export type Contact = {
  id: string;
  client_id: string;
  name: string;
  role: string | null;
  email: string | null;
  phone: string | null;
  is_primary: boolean;
  created_at: string;
};

export type NoteKind = "nota" | "ligacao" | "reuniao" | "whatsapp" | "email";

export type ClientNote = {
  id: string;
  client_id: string;
  kind: NoteKind;
  body: string;
  created_at: string;
};

export type ServiceCategory = "landing_page" | "social_media" | "outro";

export type Service = {
  id: string;
  name: string;
  category: ServiceCategory;
  description: string | null;
  base_price: number;
  price_is_starting: boolean;
  billing: "unico" | "mensal";
  default_days: number | null;
  includes: string[];
  active: boolean;
  created_at: string;
};

export type Deal = {
  id: string;
  title: string;
  client_id: string | null;
  service_id: string | null;
  value: number;
  stage: DealStage;
  position: number;
  source: string | null;
  follow_up_on: string | null;
  lost_reason: string | null;
  notes: string | null;
  closed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type DealWithRefs = Deal & {
  client: Pick<Client, "id" | "name"> | null;
  service: Pick<Service, "id" | "name"> | null;
};

export type ActionResult = { ok: true; message?: string } | { ok: false; error: string };
