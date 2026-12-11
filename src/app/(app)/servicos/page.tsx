import type { Metadata } from "next";
import { ServicesBoard } from "@/components/services/services-board";
import { listServices } from "@/lib/data";

export const metadata: Metadata = { title: "Serviços" };

export default async function ServicesPage() {
  const services = await listServices();
  return (
    <ServicesBoard services={services} />
  );
}
