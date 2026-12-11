import { CalendarClock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Artboard, EmptyState } from "@/components/ui/artboard";
import { buttonVariants } from "@/components/ui/button";
import { StageTag } from "@/components/ui/swatch";
import { listClients, listDeals } from "@/lib/data";
import { daysFromToday, followUpLabel, longDate, moneyShort, shortDate, todayISO } from "@/lib/format";
import { STAGES } from "@/lib/stages";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Painel" };

function monthKey(iso: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit" }).format(
    new Date(iso),
  );
}

export default async function DashboardPage() {
  const [deals, clients] = await Promise.all([listDeals(), listClients()]);
  const today = todayISO();
  const thisMonth = today.slice(0, 7);
  const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long", timeZone: "America/Sao_Paulo" }).format(new Date());

  const open = deals.filter((d) => STAGES.find((s) => s.id === d.stage)?.open);
  const openValue = open.reduce((s, d) => s + d.value, 0);
  const wonMonth = deals.filter((d) => d.stage === "ganho" && d.closed_at && monthKey(d.closed_at) === thisMonth);
  const wonMonthValue = wonMonth.reduce((s, d) => s + d.value, 0);
  const proposals = deals.filter((d) => d.stage === "proposta" || d.stage === "negociacao");
  const proposalsValue = proposals.reduce((s, d) => s + d.value, 0);
  const won = deals.filter((d) => d.stage === "ganho").length;
  const lost = deals.filter((d) => d.stage === "perdido").length;
  const conversion = won + lost > 0 ? Math.round((won / (won + lost)) * 100) : null;

  const byStage = STAGES.filter((s) => s.open).map((s) => {
    const list = open.filter((d) => d.stage === s.id);
    return { ...s, count: list.length, value: list.reduce((sum, d) => sum + d.value, 0) };
  });
  const stripBase = byStage.reduce((s, x) => s + (x.value || (x.count ? 1 : 0)), 0);

  const followUps = open
    .filter((d) => d.follow_up_on && daysFromToday(d.follow_up_on) <= 7)
    .sort((a, b) => (a.follow_up_on! < b.follow_up_on! ? -1 : 1));
  const late = followUps.filter((d) => daysFromToday(d.follow_up_on!) < 0).length;

  const recentWins = deals
    .filter((d) => d.stage === "ganho" && d.closed_at)
    .sort((a, b) => (a.closed_at! > b.closed_at! ? -1 : 1))
    .slice(0, 5);

  const empty = deals.length === 0 && clients.length === 0;

  return (
    <>
      <header className="mb-10">
        <p className="text-[13px] text-graphite">{longDate(today)}</p>
        <h1 className="mt-1 text-[30px] font-bold leading-[1.1] tracking-[-0.02em] sm:text-[36px]">Painel</h1>
      </header>

      {empty ? (
        <Artboard name="Primeiros passos" className="max-w-[720px]">
          <EmptyState
            title="Comece cadastrando um cliente."
            action={
              <div className="flex flex-wrap gap-2">
                <Link href="/clientes/novo" className={buttonVariants({ variant: "accent" })}>
                  Cadastrar cliente
                </Link>
                <Link href="/servicos" className={buttonVariants({ variant: "outline" })}>
                  Revisar serviços
                </Link>
              </div>
            }
          >
            Depois, crie um negócio para ele no pipeline. O painel mostra quanto está em negociação, o que fechou no
            mês e quem precisa de retorno.
          </EmptyState>
        </Artboard>
      ) : (
        <div className="flex flex-col gap-10">
          <Artboard
            name="Em negociação agora"
            aside={
              <Link href="/pipeline" className="hover:text-ink">
                Abrir pipeline
              </Link>
            }
            bodyClassName="p-6 sm:p-8"
          >
            <p className="tabular text-[44px] font-bold leading-none tracking-[-0.035em] sm:text-[60px]">
              {moneyShort(openValue)}
            </p>
            <p className="mt-2 text-graphite">
              em {open.length} {open.length === 1 ? "negócio aberto" : "negócios abertos"}
            </p>

            <div className="mt-8">
              <div
                className="flex h-10 w-full overflow-hidden rounded-[2px] bg-hairline-soft"
                role="img"
                aria-label={byStage.map((s) => `${s.label}: ${moneyShort(s.value)}`).join("; ")}
              >
                {stripBase > 0
                  ? byStage.map((s) => {
                      const weight = s.value || (s.count ? 1 : 0);
                      if (!weight) return null;
                      return (
                        <span
                          key={s.id}
                          className="h-full min-w-1.5 border-r-2 border-artboard last:border-r-0"
                          style={{ backgroundColor: s.swatch, flexGrow: weight, flexBasis: 0 }}
                        />
                      );
                    })
                  : null}
              </div>
              <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
                {byStage.map((s) => (
                  <div key={s.id} className="min-w-0">
                    <dt className="flex items-center gap-1.5 text-[13px] text-graphite">
                      <span aria-hidden className="h-2.5 w-4 rounded-[1px]" style={{ backgroundColor: s.swatch }} />
                      {s.label}
                    </dt>
                    <dd className="tabular mt-0.5 font-semibold">
                      {moneyShort(s.value)}
                      <span className="ml-1.5 text-[13px] font-normal text-graphite">{s.count}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </Artboard>

          <dl className="grid gap-x-10 gap-y-6 border-y border-hairline py-6 sm:grid-cols-3">
            <div>
              <dt className="text-[13px] text-graphite">Fechado em {monthName}</dt>
              <dd className="tabular mt-1 text-[26px] font-bold tracking-[-0.02em]">{moneyShort(wonMonthValue)}</dd>
              <dd className="text-[13px] text-graphite">
                {wonMonth.length} {wonMonth.length === 1 ? "negócio ganho" : "negócios ganhos"}
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-graphite">Propostas na mesa</dt>
              <dd className="tabular mt-1 text-[26px] font-bold tracking-[-0.02em]">{moneyShort(proposalsValue)}</dd>
              <dd className="text-[13px] text-graphite">
                {proposals.length} entre proposta enviada e negociação
              </dd>
            </div>
            <div>
              <dt className="text-[13px] text-graphite">Taxa de fechamento</dt>
              <dd className="tabular mt-1 text-[26px] font-bold tracking-[-0.02em]">
                {conversion === null ? "Sem dados" : `${conversion}%`}
              </dd>
              <dd className="text-[13px] text-graphite">
                {won} {won === 1 ? "ganho" : "ganhos"} e {lost} {lost === 1 ? "perdido" : "perdidos"} até hoje
              </dd>
            </div>
          </dl>

          <div className="grid gap-10 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            <Artboard
              name="Retornos dos próximos 7 dias"
              aside={late ? <span className="font-medium text-danger">{late} atrasado{late > 1 ? "s" : ""}</span> : null}
            >
              {followUps.length === 0 ? (
                <p className="px-5 py-6 text-[14px] text-graphite">
                  Nenhum retorno marcado para esta semana. Defina a data do próximo follow-up nos negócios do pipeline.
                </p>
              ) : (
                <ul className="divide-y divide-hairline-soft">
                  {followUps.map((d) => {
                    const diff = daysFromToday(d.follow_up_on!);
                    return (
                      <li key={d.id}>
                        <Link
                          href={`/pipeline?negocio=${d.id}`}
                          className="grid grid-cols-[84px_minmax(0,1fr)_auto] items-center gap-3 px-4 sm:grid-cols-[100px_minmax(0,1fr)_auto] sm:gap-4 sm:px-5 py-3.5 hover:bg-[#f6f7f9]"
                        >
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 text-[13px]",
                              diff < 0 ? "font-semibold text-danger" : diff === 0 ? "font-semibold text-magenta" : "text-graphite",
                            )}
                          >
                            <CalendarClock className="size-3.5 shrink-0" />
                            {followUpLabel(d.follow_up_on!)}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-medium">{d.title}</span>
                            <span className="block truncate text-[13px] text-graphite">
                              {d.client?.name ?? "Sem cliente"}
                            </span>
                          </span>
                          <span className="flex flex-col items-end gap-0.5">
                            <span className="tabular text-[14px] font-semibold">{moneyShort(d.value)}</span>
                            <span className="hidden sm:block">
                              <StageTag stage={d.stage} />
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </Artboard>

            <Artboard name="Últimos fechamentos">
              {recentWins.length === 0 ? (
                <p className="px-5 py-6 text-[14px] text-graphite">
                  Quando um negócio for para Ganho, ele aparece aqui.
                </p>
              ) : (
                <ul className="divide-y divide-hairline-soft">
                  {recentWins.map((d) => (
                    <li key={d.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                      <span className="min-w-0">
                        <span className="block truncate font-medium">{d.title}</span>
                        <span className="block text-[13px] text-graphite">{shortDate(d.closed_at!)}</span>
                      </span>
                      <span className="tabular font-semibold text-ok">{moneyShort(d.value)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </Artboard>
          </div>
        </div>
      )}
    </>
  );
}
