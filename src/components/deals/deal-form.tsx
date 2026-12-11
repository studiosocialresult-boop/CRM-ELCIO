"use client";

import { Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { SOURCES } from "@/components/clients/client-form";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, FormError, Input, Select, Textarea } from "@/components/ui/field";
import { useActionToast } from "@/components/use-action-toast";
import { deleteDealAction, saveDealAction } from "@/lib/actions/deals";
import { STAGES } from "@/lib/stages";
import type { Client, Deal, DealStage, Service } from "@/lib/types";

export type DealFormOptions = {
  clients: Pick<Client, "id" | "name">[];
  services: Pick<Service, "id" | "name" | "base_price" | "billing">[];
};

function toInputMoney(n: number) {
  return n ? n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "";
}

export function DealForm({
  deal,
  options,
  defaults,
  onDone,
}: {
  deal?: Deal;
  options: DealFormOptions;
  defaults?: { client_id?: string; stage?: DealStage };
  onDone?: () => void;
}) {
  const { formAction, pending, error } = useActionToast(saveDealAction, onDone);
  const [stage, setStage] = useState<DealStage>(deal?.stage ?? defaults?.stage ?? "novo");
  const [value, setValue] = useState(toInputMoney(deal?.value ?? 0));
  const [title, setTitle] = useState(deal?.title ?? "");
  const [clientId, setClientId] = useState(deal?.client_id ?? defaults?.client_id ?? "");

  function onServiceChange(id: string) {
    const svc = options.services.find((s) => s.id === id);
    if (!svc) return;
    if (!value) setValue(toInputMoney(svc.base_price));
    if (!title) {
      const client = options.clients.find((c) => c.id === clientId);
      setTitle(client ? `${svc.name} para ${client.name}` : svc.name);
    }
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      {deal ? <input type="hidden" name="id" value={deal.id} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Cliente" htmlFor="client_id">
          <Select id="client_id" name="client_id" value={clientId} onChange={(e) => setClientId(e.target.value)}>
            <option value="">Sem cliente ainda</option>
            {options.clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Serviço" htmlFor="service_id">
          <Select
            id="service_id"
            name="service_id"
            defaultValue={deal?.service_id ?? ""}
            onChange={(e) => onServiceChange(e.target.value)}
          >
            <option value="">Escolha do catálogo</option>
            {options.services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Nome do negócio" htmlFor="title">
        <Input
          id="title"
          name="title"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Landing page da Clínica Sorriso"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Valor previsto (R$)" htmlFor="value">
          <Input
            id="value"
            name="value"
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="1.000,00"
            className="tabular"
          />
        </Field>
        <Field label="Etapa" htmlFor="stage">
          <Select id="stage" name="stage" value={stage} onChange={(e) => setStage(e.target.value as DealStage)}>
            {STAGES.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Próximo follow-up" htmlFor="follow_up_on">
          <Input id="follow_up_on" name="follow_up_on" type="date" defaultValue={deal?.follow_up_on ?? ""} />
        </Field>
        <Field label="Origem do lead" htmlFor="source">
          <Select id="source" name="source" defaultValue={deal?.source ?? ""}>
            <option value="">Não sei</option>
            {SOURCES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      {stage === "perdido" ? (
        <Field label="Por que perdeu?" htmlFor="lost_reason" hint="Ajuda a entender o que ajustar no preço ou na proposta.">
          <Input id="lost_reason" name="lost_reason" defaultValue={deal?.lost_reason ?? ""} placeholder="Achou caro, fechou com outro…" />
        </Field>
      ) : null}

      <Field label="Anotações" htmlFor="notes">
        <Textarea id="notes" name="notes" defaultValue={deal?.notes ?? ""} />
      </Field>

      <FormError message={error} />

      <div className="flex flex-wrap items-center gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : deal ? "Salvar negócio" : "Criar negócio"}
        </Button>
        {deal ? <DeleteDeal id={deal.id} onDeleted={onDone} /> : null}
      </div>
    </form>
  );
}

export function DealDialog({
  open,
  onOpenChange,
  deal,
  options,
  defaults,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deal?: Deal;
  options: DealFormOptions;
  defaults?: { client_id?: string; stage?: DealStage };
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={deal ? "Editar negócio" : "Novo negócio"}>
        {open ? (
          <DealForm
            key={deal?.id ?? "novo"}
            deal={deal}
            options={options}
            defaults={defaults}
            onDone={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function DeleteDeal({ id, onDeleted }: { id: string; onDeleted?: () => void }) {
  const [confirm, setConfirm] = useState(false);
  const [pending, start] = useTransition();

  if (!confirm) {
    return (
      <Button variant="danger" className="ml-auto" onClick={() => setConfirm(true)}>
        <Trash2 /> Excluir
      </Button>
    );
  }

  return (
    <span className="ml-auto flex items-center gap-1">
      <Button
        variant="danger"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const res = await deleteDealAction(id);
            if (res.ok) {
              toast.success(res.message);
              onDeleted?.();
            } else toast.error(res.error);
          })
        }
      >
        {pending ? "Excluindo…" : "Confirmar exclusão"}
      </Button>
      <Button variant="ghost" onClick={() => setConfirm(false)}>
        Manter
      </Button>
    </span>
  );
}
