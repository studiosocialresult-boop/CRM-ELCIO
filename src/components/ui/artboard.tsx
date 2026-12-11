import { cn } from "@/lib/utils";

/**
 * Prancheta: um quadro branco sobre a área de trabalho, com o nome do quadro
 * acima, como num arquivo de layout. O nome é o rótulo da tela ou seção.
 */
export function Artboard({
  name,
  aside,
  className,
  bodyClassName,
  children,
  as: Tag = "section",
}: {
  name: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
  as?: "section" | "div" | "article";
}) {
  return (
    <Tag className={cn("flex min-w-0 flex-col", className)}>
      <div className="mb-1.5 flex min-h-6 items-end justify-between gap-3 px-0.5">
        <h2 className="truncate text-[12px] font-medium text-graphite">{name}</h2>
        {aside ? <div className="shrink-0 text-[12px] text-graphite">{aside}</div> : null}
      </div>
      <div
        className={cn(
          "min-w-0 rounded-[var(--radius-frame)] border border-[#d3d7de] bg-artboard shadow-[0_1px_0_rgba(24,32,46,0.04)]",
          bodyClassName,
        )}
      >
        {children}
      </div>
    </Tag>
  );
}

/** Cabeçalho de página: título grande e ações, sobre a área de trabalho. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-[30px] font-bold leading-[1.1] tracking-[-0.02em] text-ink sm:text-[36px]">{title}</h1>
        {description ? <p className="mt-2 max-w-[60ch] text-graphite">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-3 px-6 py-10 sm:px-8">
      <p className="text-[17px] font-semibold text-ink">{title}</p>
      {children ? <div className="max-w-[52ch] text-graphite">{children}</div> : null}
      {action}
    </div>
  );
}
