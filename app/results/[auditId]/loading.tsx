export default function Loading() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-14">
      <div className="animate-pulse space-y-8">
        <div className="h-56 rounded-2xl bg-neutral-200 dark:bg-neutral-800" />
        <div className="grid gap-4 md:grid-cols-3">
          <div className="h-64 rounded-2xl bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-64 rounded-2xl bg-neutral-200 dark:bg-neutral-800" />
          <div className="h-64 rounded-2xl bg-neutral-200 dark:bg-neutral-800" />
        </div>
      </div>
    </main>
  );
}
