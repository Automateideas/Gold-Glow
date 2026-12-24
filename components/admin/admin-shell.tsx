"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  ExternalLink,
  FileText,
  Inbox,
  LayoutGrid,
  LogOut,
  Package,
  Settings,
  Star,
  Users,
} from "lucide-react";
import { Wordmark } from "@/components/logo";
import { cn } from "@/lib/utils";
import { logoutAction } from "@/app/admin/actions";

const TABS = [
  { href: "/admin", label: "Products", icon: Package, exact: true },
  { href: "/admin/categories", label: "Categories", icon: LayoutGrid },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/pages", label: "Pages", icon: FileText },
  { href: "/admin/messages", label: "Messages", icon: Inbox, badge: true },
  { href: "/admin/subscribers", label: "Subscribers", icon: Users },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

/** Side menu (a top bar with a sideways-scrolling menu on phones) shared by every admin screen. */
export function AdminShell({
  unread,
  children,
}: {
  unread: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname() ?? "/admin";
  const navRef = React.useRef<HTMLElement>(null);

  // On phones the menu scrolls sideways: bring the current screen into view.
  React.useEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLElement>("[aria-current]");
    if (nav && current) nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
  }, [pathname]);

  const item =
    "flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-base font-medium transition-colors focus-visible:outline-white";

  return (
    <div className="min-h-screen lg:pl-64">
      <header className="flex flex-col bg-foreground text-white lg:fixed lg:inset-y-0 lg:left-0 lg:w-64 lg:overflow-y-auto lg:px-4 lg:py-7">
        <div className="flex h-16 items-center justify-between px-4 lg:h-auto">
          <Link href="/admin" aria-label="Gold & Glow admin">
            <Wordmark className="w-36 lg:w-40" />
          </Link>
          <div className="flex lg:hidden">
            <SiteLink className="p-2.5" />
            <SignOut className="p-2.5" />
          </div>
        </div>

        <nav
          ref={navRef}
          className="no-scrollbar relative flex gap-1 overflow-x-auto px-3 pb-3 lg:mt-9 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
          aria-label="Admin sections"
        >
          {TABS.map((t) => {
            const active = t.exact ? pathname === t.href : pathname.startsWith(t.href);
            return (
              <Link
                key={t.href}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(item, active ? "bg-white text-foreground" : "hover:bg-white/10")}
              >
                <t.icon className="h-[1.1rem] w-[1.1rem]" aria-hidden />
                {t.label}
                {t.badge && unread > 0 && (
                  <span className="ml-auto grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 text-sm text-white">
                    <span className="sr-only">Unread: </span>
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden flex-col gap-1 pt-8 lg:flex">
          <SiteLink className={cn(item, "hover:bg-white/10")} withLabel />
          <SignOut className={cn(item, "w-full hover:bg-white/10")} withLabel />
        </div>
      </header>

      <main className="px-4 pb-16 sm:px-8 lg:px-12">{children}</main>
    </div>
  );
}

function SiteLink({ className, withLabel }: { className: string; withLabel?: boolean }) {
  return (
    <Link href="/" target="_blank" className={className}>
      <ExternalLink className="h-[1.1rem] w-[1.1rem]" aria-hidden />
      <span className={withLabel ? undefined : "sr-only"}>View site</span>
    </Link>
  );
}

function SignOut({ className, withLabel }: { className: string; withLabel?: boolean }) {
  return (
    <form action={logoutAction}>
      <button type="submit" className={className}>
        <LogOut className="h-[1.1rem] w-[1.1rem]" aria-hidden />
        <span className={withLabel ? undefined : "sr-only"}>Sign out</span>
      </button>
    </form>
  );
}

/** Title and main buttons of an admin screen. Stays at the top, so Save is always in reach. */
export function AdminPageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="sticky top-0 z-20 -mx-4 bg-background px-4 pb-4 pt-6 sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12 lg:pt-9">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <h1 className="display text-4xl lg:text-5xl">{title}</h1>
        {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
      </div>
      {description && <p className="mt-2 max-w-2xl text-muted-foreground">{description}</p>}
    </div>
  );
}
