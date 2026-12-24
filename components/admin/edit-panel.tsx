"use client";

import * as React from "react";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

/** Full-height editing panel on the right. Asks before throwing away unsaved changes. */
export function EditPanel({
  title,
  dirty,
  onClose,
  className,
  children,
}: {
  title: string;
  dirty: boolean;
  onClose: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Sheet
      open
      onOpenChange={(open) => {
        if (!open && (!dirty || confirm("Close without saving your changes?"))) onClose();
      }}
    >
      <SheetContent className={cn("sm:max-w-xl", className)}>
        <div className="px-6 pb-5 pr-16 pt-6">
          <SheetTitle className="text-3xl font-semibold tracking-tight">{title}</SheetTitle>
          <SheetDescription className="sr-only">Change the details, then save.</SheetDescription>
        </div>
        {children}
      </SheetContent>
    </Sheet>
  );
}
