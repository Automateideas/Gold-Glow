"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Download, Trash2, Users } from "lucide-react";
import type { SubscriberRow } from "@/lib/site-data";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/admin/fields";
import { AdminPageHeader } from "@/components/admin/admin-shell";
import { AdminError, EmptyState } from "@/components/admin/admin-notice";
import { deleteSubscriberAction } from "@/app/admin/actions";

const fmt = (iso: string) =>
  new Date(iso).toLocaleDateString("en-IN", { dateStyle: "medium" });

export function AdminSubscribers({
  subscribers,
  loadError,
}: {
  subscribers: SubscriberRow[];
  loadError?: string;
}) {
  const router = useRouter();

  async function remove(s: SubscriberRow) {
    if (!confirm(`Remove ${s.email} from the list?`)) return;
    const res = await deleteSubscriberAction(s.email);
    if (!res.ok) return toast.error(res.error);
    toast.success("Subscriber removed");
    router.refresh();
  }

  return (
    <>
      <AdminPageHeader
        title="Subscribers"
        description={`${subscribers.length} ${subscribers.length === 1 ? "person has" : "people have"} signed up in the website footer.`}
      >
        <Button variant="outline" asChild disabled={subscribers.length === 0}>
          <a href="/api/admin/subscribers" download>
            <Download className="h-4 w-4" /> Download CSV
          </a>
        </Button>
      </AdminPageHeader>

      {loadError ? (
        <AdminError message={loadError} />
      ) : subscribers.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No subscribers yet"
          text="Emails from the sign-up box in your website footer show up here."
        />
      ) : (
        <ul className="mt-8 max-w-3xl divide-y">
          {subscribers.map((s) => (
            <li key={s.email} className="flex items-center gap-4 py-2">
              <span className="min-w-0 flex-1 break-words text-base font-medium">{s.email}</span>
              <span className="shrink-0 text-muted-foreground">{fmt(s.created_at)}</span>
              <IconButton label={`Remove ${s.email}`} danger onClick={() => remove(s)}>
                <Trash2 />
              </IconButton>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
