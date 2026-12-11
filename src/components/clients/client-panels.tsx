"use client";

import { Mail, Pencil, Phone, Plus, Star, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import { DealDialog, type DealFormOptions } from "@/components/deals/deal-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, FormError, Input, Select, Textarea } from "@/components/ui/field";
import { StageTag } from "@/components/ui/swatch";
import { useActionToast } from "@/components/use-action-toast";
import {
  addContactAction,
  addNoteAction,
  deleteClientAction,
  deleteContactAction,
  deleteNoteAction,
} from "@/lib/actions/clients";
import { dateTime, followUpLabel, moneyShort } from "@/lib/format";
import type { ActionResult, Client, ClientNote, Contact, DealWithRefs, NoteKind } from "@/lib/types";
import { ClientForm } from "./client-form";

function useRun() {
  const [pending, start] = useTransition();
  return {
    pending,
    run: (fn: () => Promise<ActionResult>) =>
      start(async () => {
        const res = await fn();
        if (res.ok) {
          if (res.message) toast.success(res.message);
        } else toast.error(res.error);
      }),
  };
}

export function EditClientButton({ client }: { client: Client }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="outline" onClick={() => setOpen(true)}>
        <Pencil /> Editar dados
      </Button>
      <DialogContent title="Editar cliente" className="max-w-[720px]">
        <ClientForm client={client} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

export function DeleteClientButton({ client }: { client: Client }) {
  const [open, setOpen] = useState(false);
  const { pending, run } = useRun();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Button variant="danger" onClick={() => setOpen(true)}>
        <Trash2 /> Excluir cliente
      </Button>
      <DialogContent title="Excluir cliente">
        <p className="text-ink">
          Excluir <strong>{client.name}</strong> apaga também os contatos e o histórico. Os negócios continuam no
          pipeline, sem cliente.
        </p>
        <div className="mt-5 flex gap-2">
          <Button variant="primary" className="bg-danger hover:bg-[#953a25]" disabled={pending} onClick={() => run(() => deleteClientAction(client.id))}>
            {pending ? "Excluindo…" : "Excluir cliente"}
          </Button>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Manter
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ContactsPanel({ clientId, contacts }: { clientId: string; contacts: Contact[] }) {
  const [open, setOpen] = useState(false);
  const { pending: removing, run } = useRun();
  const { formAction, pending, error } = useActionToast(addContactAction, () => setOpen(false));

  return (
    <div>
      {contacts.length === 0 ? (
        <p className="px-5 py-5 text-[14px] text-graphite">Ninguém cadastrado ainda.</p>
      ) : (
        <ul className="divide-y divide-hairline-soft">
          {contacts.map((c) => (
            <li key={c.id} className="group flex items-start justify-between gap-3 px-5 py-3.5">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 font-medium text-ink">
                  {c.name}
                  {c.is_primary ? (
                    <Star className="size-3.5 fill-magenta text-magenta" aria-label="Contato principal" />
                  ) : null}
                </p>
                {c.role ? <p className="text-[13px] text-graphite">{c.role}</p> : null}
                <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
                  {c.email ? (
                    <a href={`mailto:${c.email}`} className="inline-flex items-center gap-1 text-graphite hover:text-ink">
                      <Mail className="size-3.5" /> {c.email}
                    </a>
                  ) : null}
                  {c.phone ? (
                    <a
                      href={`https://wa.me/${c.phone.replace(/\D/g, "").replace(/^(?!55)/, "55")}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-graphite hover:text-ink"
                    >
                      <Phone className="size-3.5" /> {c.phone}
                    </a>
                  ) : null}
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Remover ${c.name}`}
                disabled={removing}
                className="opacity-60 group-hover:opacity-100"
                onClick={() => run(() => deleteContactAction(c.id, clientId))}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div className="border-t border-hairline-soft px-3 py-2">
        <Dialog open={open} onOpenChange={setOpen}>
          <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
            <Plus /> Adicionar contato
          </Button>
          <DialogContent title="Novo contato">
            <form action={formAction} className="flex flex-col gap-4">
              <input type="hidden" name="client_id" value={clientId} />
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nome" htmlFor="c-name">
                  <Input id="c-name" name="name" required autoFocus />
                </Field>
                <Field label="Cargo" htmlFor="c-role">
                  <Input id="c-role" name="role" />
                </Field>
                <Field label="E-mail" htmlFor="c-email">
                  <Input id="c-email" name="email" type="email" />
                </Field>
                <Field label="Telefone ou WhatsApp" htmlFor="c-phone">
                  <Input id="c-phone" name="phone" type="tel" />
                </Field>
              </div>
              <label className="flex items-center gap-2 text-[14px]">
                <input type="checkbox" name="is_primary" className="size-4 accent-[var(--magenta)]" defaultChecked={contacts.length === 0} />
                Contato principal
              </label>
              <FormError message={error} />
              <div>
                <Button type="submit" disabled={pending}>
                  {pending ? "Salvando…" : "Adicionar contato"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

const NOTE_LABEL: Record<NoteKind, string> = {
  nota: "Nota",
  ligacao: "Ligação",
  reuniao: "Reunião",
  whatsapp: "WhatsApp",
  email: "E-mail",
};

export function NotesPanel({ clientId, notes }: { clientId: string; notes: ClientNote[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const { pending: removing, run } = useRun();
  const { formAction, pending, error } = useActionToast(addNoteAction, () => formRef.current?.reset());

  return (
    <div>
      <form ref={formRef} action={formAction} className="flex flex-col gap-3 border-b border-hairline-soft p-5">
        <input type="hidden" name="client_id" value={clientId} />
        <label htmlFor="note-body" className="sr-only">
          O que aconteceu
        </label>
        <Textarea id="note-body" name="body" rows={3} placeholder="Ex.: Liguei, pediu proposta até sexta com 2 opções de layout." />
        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor="note-kind" className="sr-only">
            Tipo
          </label>
          <Select id="note-kind" name="kind" defaultValue="nota" className="h-8 w-auto text-[13px]">
            {Object.entries(NOTE_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Registrando…" : "Registrar"}
          </Button>
        </div>
        <FormError message={error} />
      </form>

      {notes.length === 0 ? (
        <p className="px-5 py-5 text-[14px] text-graphite">
          Registre ligações, reuniões e combinados aqui para não depender da memória.
        </p>
      ) : (
        <ol className="relative px-5 py-4">
          <span aria-hidden className="absolute bottom-6 left-[25px] top-6 w-px bg-hairline" />
          {notes.map((n) => (
            <li key={n.id} className="group relative flex gap-4 py-2.5">
              <span aria-hidden className="relative z-10 mt-1.5 size-[11px] shrink-0 rounded-full border-2 border-artboard bg-graphite outline outline-1 outline-hairline" />
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-graphite">
                  <span className="font-medium text-ink">{NOTE_LABEL[n.kind]}</span>, {dateTime(n.created_at)}
                </p>
                <p className="mt-0.5 whitespace-pre-line text-[14px] leading-relaxed text-ink">{n.body}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Apagar registro"
                disabled={removing}
                className="opacity-0 focus-visible:opacity-100 group-hover:opacity-100"
                onClick={() => run(() => deleteNoteAction(n.id, clientId))}
              >
                <Trash2 />
              </Button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

export function ClientDealsPanel({
  clientId,
  deals,
  options,
}: {
  clientId: string;
  deals: DealWithRefs[];
  options: DealFormOptions;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      {deals.length === 0 ? (
        <p className="px-5 py-5 text-[14px] text-graphite">Nenhum negócio com esse cliente ainda.</p>
      ) : (
        <ul className="divide-y divide-hairline-soft">
          {deals.map((d) => (
            <li key={d.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
              <div className="min-w-0">
                <Link href={`/pipeline?negocio=${d.id}`} className="block truncate font-medium text-ink hover:text-magenta">
                  {d.title}
                </Link>
                <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-[13px] text-graphite">
                  <StageTag stage={d.stage} />
                  {d.follow_up_on && d.stage !== "ganho" && d.stage !== "perdido" ? (
                    <span>Follow-up: {followUpLabel(d.follow_up_on)}</span>
                  ) : null}
                </div>
              </div>
              <span className="tabular shrink-0 font-semibold">{moneyShort(d.value)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="border-t border-hairline-soft px-3 py-2">
        <Button variant="ghost" size="sm" onClick={() => setOpen(true)}>
          <Plus /> Novo negócio
        </Button>
        <DealDialog open={open} onOpenChange={setOpen} options={options} defaults={{ client_id: clientId }} />
      </div>
    </div>
  );
}
