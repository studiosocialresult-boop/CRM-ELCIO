import { LogOut } from "lucide-react";
import { redirect } from "next/navigation";
import { AppNav } from "@/components/app-nav";
import { Brand } from "@/components/brand";
import { signOut } from "@/app/login/actions";
import { getUser } from "@/lib/supabase/server";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getUser();
  if (!user) redirect("/login");

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[220px_1fr]">
      <aside className="sticky top-0 z-20 border-b border-hairline bg-pasteboard lg:h-dvh lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between gap-4 px-4 py-3 lg:h-full lg:flex-col lg:items-stretch lg:justify-start lg:px-3 lg:py-5">
          <div className="lg:px-2.5 lg:pb-6">
            <Brand />
          </div>
          <div className="hidden lg:block">
            <AppNav />
          </div>
          <div className="lg:mt-auto lg:border-t lg:border-hairline lg:pt-4">
            <p className="hidden truncate px-2.5 pb-2 text-[12px] text-graphite lg:block" title={user.email ?? ""}>
              {user.email}
            </p>
            <form action={signOut}>
              <button
                type="submit"
                className="flex items-center gap-2 rounded-[var(--radius-field)] px-2.5 py-1.5 text-[13px] text-graphite hover:bg-pasteboard-deep hover:text-ink"
              >
                <LogOut className="size-4" strokeWidth={1.75} />
                Sair
              </button>
            </form>
          </div>
        </div>
        <div className="px-3 pb-2 lg:hidden">
          <AppNav orientation="horizontal" />
        </div>
      </aside>
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-12 lg:py-10">{children}</main>
    </div>
  );
}
