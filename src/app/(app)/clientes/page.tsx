import { Plus, Search } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Artboard, EmptyState, PageHeader } from "@/components/ui/artboard";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { listClients, openDealsByClient } from "@/lib/data";
import { moneyShort } from "@/lib/format";

export const metadata: Metadata = { title: "Clientes" };

export default async function ClientsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const query = q?.trim() ?? "";
  const [clients, open] = await Promise.all([listClients(query), openDealsByClient()]);

  return (
    <>
      <PageHeader
        title="Clientes"
        description="Empresas e pessoas para quem você faz ou quer fazer um projeto."
        actions={
          <Link href="/clientes/novo" className={buttonVariants()}>
            <Plus /> Novo cliente
          </Link>
        }
      />

      <form role="search" className="mb-6 flex max-w-[420px] items-center gap-2">
        <label htmlFor="q" className="sr-only">
          Buscar clientes
        </label>
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-graphite" />
          <Input id="q" name="q" defaultValue={query} placeholder="Buscar por nome, e-mail, cidade ou Instagram" className="pl-9" />
        </div>
      </form>

      <Artboard
        name={query ? `Resultado para “${query}”` : "Todos os clientes"}
        aside={<span className="tabular">{clients.length} {clients.length === 1 ? "cliente" : "clientes"}</span>}
      >
        {clients.length === 0 ? (
          query ? (
            <EmptyState title="Nenhum cliente encontrado.">
              Tente outro termo ou <Link className="text-magenta underline-offset-2 hover:underline" href="/clientes">veja todos</Link>.
            </EmptyState>
          ) : (
            <EmptyState
              title="Cadastre o primeiro cliente."
              action={
                <Link href="/clientes/novo" className={buttonVariants({ variant: "accent" })}>
                  <Plus /> Novo cliente
                </Link>
              }
            >
              Cada cliente guarda os contatos, o histórico de conversas e os negócios em andamento.
            </EmptyState>
          )
        ) : (
          <ul className="divide-y divide-hairline-soft">
            {clients.map((c) => {
              const deals = open.get(c.id);
              return (
                <li key={c.id}>
                  <Link
                    href={`/clientes/${c.id}`}
                    className="grid gap-x-6 gap-y-1 px-5 py-4 transition-colors hover:bg-[#f6f7f9] sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{c.name}</p>
                      <p className="truncate text-[13px] text-graphite">
                        {[c.kind === "pessoa" ? "Pessoa" : "Empresa", c.city, c.source].filter(Boolean).join(", ")}
                      </p>
                    </div>
                    <div className="min-w-0 text-[13px] text-graphite">
                      <p className="truncate">{c.email ?? c.phone ?? (c.instagram ? `@${c.instagram}` : "Sem contato")}</p>
                      {c.tags.length ? (
                        <p className="mt-1 flex flex-wrap gap-1">
                          {c.tags.slice(0, 4).map((t) => (
                            <span key={t} className="rounded-[2px] bg-hairline-soft px-1.5 py-px text-[12px] text-ink">
                              {t}
                            </span>
                          ))}
                        </p>
                      ) : null}
                    </div>
                    <div className="text-[13px] sm:text-right">
                      {deals ? (
                        <>
                          <p className="tabular font-semibold text-ink">{moneyShort(deals.value)}</p>
                          <p className="text-graphite">
                            {deals.count} {deals.count === 1 ? "negócio aberto" : "negócios abertos"}
                          </p>
                        </>
                      ) : (
                        <p className="text-graphite">Nenhum negócio aberto</p>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Artboard>
    </>
  );
}
