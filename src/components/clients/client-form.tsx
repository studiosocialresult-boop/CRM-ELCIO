"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, FormError, Input, Select, Textarea } from "@/components/ui/field";
import { useActionToast } from "@/components/use-action-toast";
import { createClientAction, updateClientAction } from "@/lib/actions/clients";
import type { Client } from "@/lib/types";

export const SOURCES = ["Indicação", "Instagram", "Google", "WhatsApp", "Site", "Outro"];

export function ClientForm({ client, onDone }: { client?: Client; onDone?: () => void }) {
  const editing = Boolean(client);
  const { formAction, pending, error } = useActionToast(
    editing ? updateClientAction : createClientAction,
    onDone,
  );

  return (
    <form action={formAction} className="flex flex-col gap-6">
      {client ? <input type="hidden" name="id" value={client.id} /> : null}

      <fieldset>
        <legend className="sr-only">Identificação</legend>
        <div className="grid gap-4 sm:grid-cols-[1fr_160px]">
        <Field label="Nome do cliente" htmlFor="name">
          <Input id="name" name="name" required defaultValue={client?.name} placeholder="Clínica Sorriso" autoFocus={!editing} />
        </Field>
        <Field label="Tipo" htmlFor="kind">
          <Select id="kind" name="kind" defaultValue={client?.kind ?? "empresa"}>
            <option value="empresa">Empresa</option>
            <option value="pessoa">Pessoa</option>
          </Select>
        </Field>
        <Field label="CNPJ ou CPF" htmlFor="document">
          <Input id="document" name="document" defaultValue={client?.document ?? ""} inputMode="numeric" />
        </Field>
        <Field label="Cidade" htmlFor="city">
          <Input id="city" name="city" defaultValue={client?.city ?? ""} />
        </Field>
      </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 block text-[13px] font-semibold text-ink">Onde encontrar</legend>
        <div className="grid gap-4 sm:grid-cols-2">
        <Field label="E-mail" htmlFor="email">
          <Input id="email" name="email" type="email" defaultValue={client?.email ?? ""} />
        </Field>
        <Field label="Telefone ou WhatsApp" htmlFor="phone">
          <Input id="phone" name="phone" type="tel" defaultValue={client?.phone ?? ""} placeholder="(11) 99999-9999" />
        </Field>
        <Field label="Site" htmlFor="website">
          <Input id="website" name="website" defaultValue={client?.website ?? ""} placeholder="clinicasorriso.com.br" />
        </Field>
        <Field label="Instagram" htmlFor="instagram">
          <Input id="instagram" name="instagram" defaultValue={client?.instagram ?? ""} placeholder="@clinicasorriso" />
        </Field>
      </div>
      </fieldset>

      <fieldset>
        <legend className="mb-3 block text-[13px] font-semibold text-ink">Organização</legend>
        <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Como chegou até você" htmlFor="source">
          <Select id="source" name="source" defaultValue={client?.source ?? ""}>
            <option value="">Não sei</option>
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tags" htmlFor="tags" hint="Separe por vírgula. Ex.: saúde, recorrente">
          <Input id="tags" name="tags" defaultValue={client?.tags.join(", ") ?? ""} />
        </Field>
        <Field label="Observações" htmlFor="notes" className="sm:col-span-2">
          <Textarea id="notes" name="notes" defaultValue={client?.notes ?? ""} />
        </Field>
      </div>
      </fieldset>

      {!editing ? (
        <fieldset>
          <legend className="mb-1 block text-[13px] font-semibold text-ink">Pessoa de contato</legend>
          <div className="grid gap-4 sm:grid-cols-2">
          <p className="text-[13px] text-graphite sm:col-span-2">
            Opcional. Quem fala com você por esse cliente. Dá para adicionar outras depois.
          </p>
          <Field label="Nome" htmlFor="contact_name">
            <Input id="contact_name" name="contact_name" />
          </Field>
          <Field label="Cargo" htmlFor="contact_role">
            <Input id="contact_role" name="contact_role" placeholder="Sócia, marketing…" />
          </Field>
          <Field label="E-mail" htmlFor="contact_email">
            <Input id="contact_email" name="contact_email" type="email" />
          </Field>
          <Field label="Telefone ou WhatsApp" htmlFor="contact_phone">
            <Input id="contact_phone" name="contact_phone" type="tel" />
          </Field>
        </div>
      </fieldset>
      ) : null}

      <FormError message={error} />

      <div className="flex items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : editing ? "Salvar alterações" : "Salvar cliente"}
        </Button>
        {!editing ? (
          <Link href="/clientes" className="px-3 text-[14px] text-graphite hover:text-ink">
            Cancelar
          </Link>
        ) : null}
      </div>
    </form>
  );
}
