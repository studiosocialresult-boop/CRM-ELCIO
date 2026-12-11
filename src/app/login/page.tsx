import type { Metadata } from "next";
import { PaletteMark } from "@/components/brand";
import { STAGES } from "@/lib/stages";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Entrar" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ de?: string }>;
}) {
  const { de } = await searchParams;
  const next = de && de.startsWith("/") && !de.startsWith("//") ? de : "/";

  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_minmax(420px,520px)]">
      <div className="hidden flex-col justify-between p-12 lg:flex">
        <PaletteMark size={14} />
        <div className="max-w-[560px]">
          <p className="text-[56px] font-bold leading-[1.02] tracking-[-0.035em] xl:text-[68px]">
            Do primeiro contato ao projeto fechado.
          </p>
          <ul className="mt-8 flex flex-col gap-2 text-graphite">
            {STAGES.map((s) => (
              <li key={s.id} className="flex items-center gap-3 text-[14px]">
                <span className="h-2.5 w-6" style={{ backgroundColor: s.swatch }} />
                {s.label}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[12px] text-graphite">Landing pages e artes para social media</p>
      </div>

      <div className="flex items-center justify-center p-4 sm:p-8 lg:bg-pasteboard-deep">
        <div className="w-full max-w-[400px]">
          <div className="mb-6 lg:hidden">
            <PaletteMark size={10} />
          </div>
          <div className="mb-1.5 px-0.5 text-[12px] font-medium text-graphite">Entrar</div>
          <div className="rounded-[var(--radius-frame)] border border-[#d3d7de] bg-artboard px-7 py-8 shadow-[0_1px_0_rgba(24,32,46,0.04)]">
            <h1 className="text-[26px] font-bold tracking-[-0.02em]">CRM Elcio</h1>
            <p className="mb-6 mt-1 text-graphite">Entre com o e-mail e a senha cadastrados no Supabase.</p>
            <LoginForm next={next} />
          </div>
        </div>
      </div>
    </main>
  );
}
