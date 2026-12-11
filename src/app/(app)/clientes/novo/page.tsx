import type { Metadata } from "next";
import Link from "next/link";
import { ClientForm } from "@/components/clients/client-form";
import { Artboard, PageHeader } from "@/components/ui/artboard";

export const metadata: Metadata = { title: "Novo cliente" };

export default function NewClientPage() {
  return (
    <div className="max-w-[760px]">
      <p className="mb-3 text-[13px]">
        <Link href="/clientes" className="text-graphite hover:text-ink">
          Clientes
        </Link>
      </p>
      <PageHeader title="Novo cliente" />
      <Artboard name="Ficha do cliente" bodyClassName="p-6 sm:p-8">
        <ClientForm />
      </Artboard>
    </div>
  );
}
