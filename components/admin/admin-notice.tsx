import { AlertTriangle } from "lucide-react";

/** Red banner shown when a tab can't load its data (e.g. table not created yet). */
export function AdminError({ message }: { message: string }) {
  return (
    <div
      role="alert"
      className="mt-6 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive"
    >
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
      <div>
        <p className="font-semibold">Database not ready</p>
        <p className="mt-0.5">{message}</p>
      </div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  text,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mt-10 flex max-w-xl flex-col items-start gap-5 rounded-[2.25rem] bg-secondary p-8 sm:p-10">
      <Icon className="h-8 w-8 text-primary" />
      <div>
        <p className="text-2xl font-medium tracking-tight">{title}</p>
        <p className="mt-2 text-base text-muted-foreground">{text}</p>
      </div>
      {children}
    </div>
  );
}
