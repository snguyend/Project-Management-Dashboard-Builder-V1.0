import { Construction } from "lucide-react";

export function EmptyState({
  title,
  description,
  screen,
}: {
  title: string;
  description: string;
  screen: string;
}) {
  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-8 border-b pb-5">
        <p className="mb-1 text-xs font-semibold text-muted">{screen}</p>
        <h1 className="text-2xl font-semibold">{title}</h1>
      </div>
      <div className="flex min-h-72 flex-col items-center justify-center rounded-md border border-dashed bg-surface px-6 text-center">
        <Construction aria-hidden className="mb-4 size-7 text-muted" />
        <h2 className="text-base font-semibold">Foundation ready</h2>
        <p className="mt-2 max-w-lg text-sm leading-6 text-muted">{description}</p>
      </div>
    </section>
  );
}