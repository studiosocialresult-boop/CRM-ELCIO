import type { Metadata } from "next";
import { Suspense } from "react";
import { PipelineBoard } from "@/components/deals/pipeline-board";
import { PageHeader } from "@/components/ui/artboard";
import { listClientOptions, listDeals, listServices } from "@/lib/data";
import { moneyShort } from "@/lib/format";
import { OPEN_STAGES } from "@/lib/stages";

export const metadata: Metadata = { title: "Pipeline" };

export default async function PipelinePage() {
  const [deals, clients, services] = await Promise.all([listDeals(), listClientOptions(), listServices(true)]);
  const open = deals.filter((d) => OPEN_STAGES.includes(d.stage));
  const openValue = open.reduce((s, d) => s + d.value, 0);

  return (
    <>
      <PageHeader
        title="Pipeline"
        description={
          <span className="tabular">
            {open.length === 0
              ? "Nenhum negócio em aberto."
              : `${open.length} ${open.length === 1 ? "negócio aberto" : "negócios abertos"} somando ${moneyShort(openValue)}.`}
          </span>
        }
      />
      <Suspense>
        <PipelineBoard
          deals={deals}
          options={{
            clients,
            services: services.map(({ id, name, base_price, billing }) => ({ id, name, base_price, billing })),
          }}
        />
      </Suspense>
    </>
  );
}
