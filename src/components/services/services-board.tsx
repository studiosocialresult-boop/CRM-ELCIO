"use client";

import { Check, Pause, Pencil, Play, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Artboard, EmptyState, PageHeader } from "@/components/ui/artboard";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Field, FormError, Input, Select, Textarea } from "@/components/ui/field";
import { useActionToast } from "@/components/use-action-toast";
import {
  deleteServiceAction,
  restoreStarterServicesAction,
  saveServiceAction,
  setServiceActiveAction,
} from "@/lib/actions/services";
import { moneyShort } from "@/lib/format";
import type { ActionResult, Service, ServiceCategory } from "@/lib/types";
import { cn } from "@/lib/utils";

export const CATEGORY_LABEL: Record<ServiceCategory, string> = {
  landing_page: "Landing page",
  social_media: "Social media",
  outro: "Outro serviço",
};

function ServiceForm({ service, onDone }: { service?: Service; onDone: () => void }) {
  const { formAction, pending, error } = useActionToast(saveServiceAction, onDone);
  return (
    <form action={formAction} className="flex flex-col gap-4">
      {service ? <input type="hidden" name="id" value={service.id} /> : null}
      <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
        <Field label="Nome do serviço" htmlFor="s-name">
          <Input id="s-name" name="name" required defaultValue={service?.name} autoFocus={!service} />
        </Field>
        <Field label="Categoria" htmlFor="s-cat">
          <Select id="s-cat" name="category" defaultValue={service?.category ?? "landing_page"}>
            {Object.entries(CATEGORY_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </Field>
      </div>
      <Field label="Descrição curta" htmlFor="s-desc">
        <Input id="s-desc" name="description" defaultValue={service?.description ?? ""} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Preço base (R$)" htmlFor="s-price">
          <Input
            id="s-price"
            name="base_price"
            inputMode="decimal"
            className="tabular"
            defaultValue={
              service
                ? service.base_price.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
                : ""
            }
            placeholder="1.000,00"
          />
        </Field>
        <Field label="Cobrança" htmlFor="s-billing">
          <Select id="s-billing" name="billing" defaultValue={service?.billing ?? "unico"}>
            <option value="unico">Valor único</option>
            <option value="mensal">Mensal</option>
          </Select>
        </Field>
        <Field label="Prazo padrão (dias)" htmlFor="s-days">
          <Input id="s-days" name="default_days" type="number" min={1} defaultValue={service?.default_days ?? ""} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-[14px]">
        <input
          type="checkbox"
          name="price_is_starting"
          defaultChecked={service?.price_is_starting ?? true}
          className="size-4 accent-[var(--magenta)]"
        />
        Mostrar como “a partir de”
      </label>
      <Field label="O que está incluso" htmlFor="s-inc" hint="Um item por linha.">
        <Textarea id="s-inc" name="includes" rows={5} defaultValue={service?.includes.join("\n") ?? ""} />
      </Field>
      <FormError message={error} />
      <div>
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando…" : service ? "Salvar serviço" : "Criar serviço"}
        </Button>
      </div>
    </form>
  );
}

function ServiceCard({ service, onEdit }: { service: Service; onEdit: () => void }) {
  const [pending, start] = useTransition();
  const [confirmDelete, setConfirmDelete] = useState(false);

  function run(fn: () => Promise<ActionResult>) {
    start(async () => {
      const res = await fn();
      if (res.ok) {
        if (res.message) toast.success(res.message);
      } else toast.error(res.error);
    });
  }

  return (
    <Artboard
      as="article"
      name={CATEGORY_LABEL[service.category]}
      aside={service.active ? null : <span className="text-danger">Pausado</span>}
      className={cn(!service.active && "opacity-60")}
      bodyClassName="flex h-full flex-col"
    >
      <div className="border-b border-hairline-soft px-6 pb-5 pt-6">
        <h3 className="text-[20px] font-bold tracking-[-0.01em]">{service.name}</h3>
        {service.description ? <p className="mt-1 text-[14px] text-graphite">{service.description}</p> : null}
        <p className="mt-5 flex items-baseline gap-2">
          {service.price_is_starting ? <span className="text-[14px] text-graphite">a partir de</span> : null}
          <span className="tabular text-[34px] font-bold leading-none tracking-[-0.03em]">
            {moneyShort(service.base_price)}
          </span>
          {service.billing === "mensal" ? <span className="text-[14px] text-graphite">por mês</span> : null}
        </p>
        {service.default_days ? (
          <p className="mt-2 text-[13px] text-graphite">
            Prazo padrão de {service.default_days} {service.default_days === 1 ? "dia" : "dias"}
          </p>
        ) : null}
      </div>

      {service.includes.length ? (
        <ul className="flex flex-col gap-1.5 px-6 py-4 text-[14px]">
          {service.includes.map((item) => (
            <li key={item} className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-ok" />
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-6 py-4 text-[14px] text-graphite">Nenhum item incluso listado.</p>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-1 border-t border-hairline-soft px-3 py-2">
        <Button variant="ghost" size="sm" onClick={onEdit}>
          <Pencil /> Editar
        </Button>
        <Button
          variant="ghost"
          size="sm"
          disabled={pending}
          onClick={() => run(() => setServiceActiveAction(service.id, !service.active))}
        >
          {service.active ? (
            <>
              <Pause /> Pausar
            </>
          ) : (
            <>
              <Play /> Reativar
            </>
          )}
        </Button>
        {confirmDelete ? (
          <span className="ml-auto flex items-center gap-1">
            <Button variant="danger" size="sm" disabled={pending} onClick={() => run(() => deleteServiceAction(service.id))}>
              Confirmar exclusão
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
              Manter
            </Button>
          </span>
        ) : (
          <Button variant="ghost" size="sm" className="ml-auto" aria-label={`Excluir ${service.name}`} onClick={() => setConfirmDelete(true)}>
            <Trash2 />
          </Button>
        )}
      </div>
    </Artboard>
  );
}

export function ServicesBoard({ services }: { services: Service[] }) {
  const [editing, setEditing] = useState<Service | null>(null);
  const [creating, setCreating] = useState(false);
  const [restoring, startRestore] = useTransition();
  const open = creating || editing !== null;

  function close() {
    setCreating(false);
    setEditing(null);
  }

  return (
    <>
      <PageHeader
        title="Serviços"
        description="Seus pacotes com preço base, prazo e o que está incluso. Eles preenchem o valor dos negócios no pipeline."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus /> Novo serviço
          </Button>
        }
      />

      {services.length === 0 ? (
        <Artboard name="Catálogo">
          <EmptyState
            title="Seu catálogo está vazio."
            action={
              <Button
                variant="accent"
                disabled={restoring}
                onClick={() =>
                  startRestore(async () => {
                    const res = await restoreStarterServicesAction();
                    if (res.ok) toast.success(res.message);
                    else toast.error(res.error);
                  })
                }
              >
                Adicionar landing page e pacote de artes
              </Button>
            }
          >
            Comece com os dois serviços principais: landing page a partir de R$ 1.000 e pacote de artes para
            social media a partir de R$ 500 por mês. Dá para editar os preços depois.
          </EmptyState>
        </Artboard>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 2xl:grid-cols-3">
          {services.map((s) => (
            <ServiceCard key={s.id} service={s} onEdit={() => setEditing(s)} />
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={(o) => (o ? null : close())}>
        <DialogContent title={editing ? "Editar serviço" : "Novo serviço"} className="max-w-[640px]">
          {open ? <ServiceForm key={editing?.id ?? "novo"} service={editing ?? undefined} onDone={close} /> : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
