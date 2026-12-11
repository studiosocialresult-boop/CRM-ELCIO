import { ExternalLink } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ClientDealsPanel,
  ContactsPanel,
  DeleteClientButton,
  EditClientButton,
  NotesPanel,
} from "@/components/clients/client-panels";
import { Artboard, PageHeader } from "@/components/ui/artboard";
import { getClientDetail, listClientOptions, listServices } from "@/lib/data";
import { longDate, moneyShort } from "@/lib/format";
import { OPEN_STAGES } from "@/lib/stages";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const detail = /^[0-9a-f-]{36}$/i.test(id) ? await getClientDetail(id) : null;
  return { title: detail?.client.name ?? "Cliente" };
}

function Info({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-3 py-2 text-[14px]">
      <dt className="text-graphite">{label}</dt>
      <dd className="min-w-0 break-words text-ink">{children}</dd>
    </div>
  );
}

export default async function ClientPage({ params }: Props) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const [detail, clients, services] = await Promise.all([getClientDetail(id), listClientOptions(), listServices(true)]);
  if (!detail) notFound();
  const { client, contacts, notes, deals } = detail;

  const open = deals.filter((d) => OPEN_STAGES.includes(d.stage));
  const won = deals.filter((d) => d.stage === "ganho");
  const openValue = open.reduce((s, d) => s + d.value, 0);
  const wonValue = won.reduce((s, d) => s + d.value, 0);

  const site = client.website
    ? client.website.startsWith("http")
      ? client.website
      : `https://${client.website}`
    : null;

  return (
    <>
      <p className="mb-3 text-[13px]">
        <Link href="/clientes" className="text-graphite hover:text-ink">
          Clientes
        </Link>
      </p>
      <PageHeader
        title={client.name}
        description={
          <span className="tabular">
            {open.length ? `${moneyShort(openValue)} em negociação` : "Nada em negociação"}
            {won.length ? `, ${moneyShort(wonValue)} já fechados` : ""}
          </span>
        }
        actions={<EditClientButton client={client} />}
      />

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="flex flex-col gap-8">
          <Artboard name="Dados" bodyClassName="px-5 py-3">
            <dl className="divide-y divide-hairline-soft">
              <Info label="Tipo">{client.kind === "pessoa" ? "Pessoa" : "Empresa"}</Info>
              {client.document ? <Info label="CNPJ/CPF">{client.document}</Info> : null}
              {client.email ? (
                <Info label="E-mail">
                  <a className="hover:text-magenta" href={`mailto:${client.email}`}>
                    {client.email}
                  </a>
                </Info>
              ) : null}
              {client.phone ? <Info label="Telefone">{client.phone}</Info> : null}
              {site ? (
                <Info label="Site">
                  <a className="inline-flex items-center gap-1 hover:text-magenta" href={site} target="_blank" rel="noreferrer">
                    {client.website} <ExternalLink className="size-3.5" />
                  </a>
                </Info>
              ) : null}
              {client.instagram ? (
                <Info label="Instagram">
                  <a
                    className="inline-flex items-center gap-1 hover:text-magenta"
                    href={`https://instagram.com/${client.instagram}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    @{client.instagram} <ExternalLink className="size-3.5" />
                  </a>
                </Info>
              ) : null}
              {client.city ? <Info label="Cidade">{client.city}</Info> : null}
              {client.source ? <Info label="Origem">{client.source}</Info> : null}
              {client.tags.length ? (
                <Info label="Tags">
                  <span className="flex flex-wrap gap-1">
                    {client.tags.map((t) => (
                      <span key={t} className="rounded-[2px] bg-hairline-soft px-1.5 py-px text-[13px]">
                        {t}
                      </span>
                    ))}
                  </span>
                </Info>
              ) : null}
              {client.notes ? (
                <Info label="Observações">
                  <span className="whitespace-pre-line">{client.notes}</span>
                </Info>
              ) : null}
              <Info label="Cliente desde">{longDate(client.created_at)}</Info>
            </dl>
          </Artboard>

          <Artboard name="Pessoas de contato" aside={<span className="tabular">{contacts.length}</span>}>
            <ContactsPanel clientId={client.id} contacts={contacts} />
          </Artboard>

          <Artboard name="Negócios" aside={<span className="tabular">{deals.length}</span>}>
            <ClientDealsPanel
              clientId={client.id}
              deals={deals}
              options={{
                clients,
                services: services.map(({ id, name, base_price, billing }) => ({ id, name, base_price, billing })),
              }}
            />
          </Artboard>
        </div>

        <Artboard name="Histórico" aside={<span className="tabular">{notes.length} registros</span>}>
          <NotesPanel clientId={client.id} notes={notes} />
        </Artboard>
      </div>

      <div className="mt-12 border-t border-hairline pt-4">
        <DeleteClientButton client={client} />
      </div>
    </>
  );
}
