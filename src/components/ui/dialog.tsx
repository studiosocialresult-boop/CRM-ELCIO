"use client";

import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export const Dialog = D.Root;
export const DialogTrigger = D.Trigger;
export const DialogClose = D.Close;

export function DialogContent({
  title,
  description,
  className,
  children,
}: {
  title: string;
  description?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <D.Portal>
      <D.Overlay className="fixed inset-0 z-40 bg-[rgba(24,32,46,0.32)] data-[state=open]:animate-[fade_120ms_ease-out]" />
      <D.Content
        className={cn(
          "fixed left-1/2 top-[6vh] z-50 flex max-h-[88vh] w-[calc(100vw-24px)] max-w-[560px] -translate-x-1/2 flex-col",
          className,
        )}
      >
        <div className="flex min-h-0 flex-col overflow-hidden rounded-[var(--radius-frame)] border border-[#d3d7de] bg-artboard shadow-[0_24px_60px_-20px_rgba(24,32,46,0.45)]">
          <div className="flex items-start justify-between gap-4 border-b border-hairline-soft px-6 py-4">
            <div>
              <D.Title className="text-[19px] font-semibold tracking-[-0.01em]">{title}</D.Title>
              {description ? (
                <D.Description className="mt-0.5 text-[13px] text-graphite">{description}</D.Description>
              ) : (
                <D.Description className="sr-only">{title}</D.Description>
              )}
            </div>
            <D.Close
              aria-label="Fechar"
              className="-mr-2 rounded-[var(--radius-field)] p-1.5 text-graphite hover:bg-hairline-soft hover:text-ink"
            >
              <X className="size-4" />
            </D.Close>
          </div>
          <div className="min-h-0 overflow-y-auto px-6 py-5">{children}</div>
        </div>
      </D.Content>
    </D.Portal>
  );
}
