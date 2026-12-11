"use client";

import { Kanban, LayoutGrid, Package, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: "/", label: "Painel", icon: LayoutGrid },
  { href: "/pipeline", label: "Pipeline", icon: Kanban },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/servicos", label: "Serviços", icon: Package },
];

export function AppNav({ orientation = "vertical" }: { orientation?: "vertical" | "horizontal" }) {
  const pathname = usePathname();
  const vertical = orientation === "vertical";

  return (
    <nav aria-label="Principal">
      <ul className={cn("flex", vertical ? "flex-col gap-0.5" : "gap-0.5 overflow-x-auto")}>
        {ITEMS.map(({ href, label, icon: Icon }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-[var(--radius-field)] text-[14px] transition-colors",
                  vertical ? "px-2.5 py-2" : "whitespace-nowrap px-2.5 py-1.5",
                  active
                    ? "bg-artboard font-semibold text-ink shadow-[inset_0_0_0_1px_#d3d7de]"
                    : "text-graphite hover:bg-pasteboard-deep hover:text-ink",
                )}
              >
                <Icon className={cn("size-4", active ? "text-magenta" : "")} strokeWidth={active ? 2.25 : 1.75} />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
