"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { BoldText } from "@/components/bold-text";
import { InstallApp } from "@/components/install-app";
import { NAV } from "@/lib/nav";
import type { SiteSettings } from "@/lib/settings";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      {/* Announcement bar (editable in Admin → Settings) */}
      {settings.announcementEnabled && settings.announcement && (
        <div className="bg-foreground text-background">
          <div className="container flex h-9 items-center justify-center overflow-hidden text-center text-sm">
            <span className="truncate">
              <BoldText text={settings.announcement} />
            </span>
          </div>
        </div>
      )}

      <header
        className={cn(
          "sticky top-0 z-40 w-full border-b bg-background transition-colors",
          scrolled ? "border-border" : "border-transparent"
        )}
      >
        <div className="container flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {/* Mobile menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-72">
                <SheetHeader>
                  <SheetTitle>
                    <Logo withTagline />
                  </SheetTitle>
                </SheetHeader>
                <nav className="mt-4 flex flex-col gap-1 px-4">
                  {NAV.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="py-2.5 text-2xl font-medium underline-offset-4 hover:underline"
                    >
                      {item.label}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>

            <Logo />
          </div>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-8 lg:flex">
            {NAV.map((item) => {
              const base = item.href.split("?")[0];
              const active = base !== "/" && pathname === base;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "py-2 text-base font-medium decoration-2 underline-offset-8 hover:underline",
                    active && "text-primary underline"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1">
            <InstallApp variant="header" />
            <Button variant="ghost" size="icon" asChild aria-label="Search" className="hidden lg:inline-flex">
              <Link href="/shop">
                <Search className="h-5 w-5" />
              </Link>
            </Button>
          </div>
        </div>
      </header>
    </>
  );
}
