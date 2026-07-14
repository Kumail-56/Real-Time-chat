export default function ProductCardSkeleton() {
  return (
    <div className="rounded-xl border border-gray-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 overflow-hidden">
      <div className="aspect-square skeleton" />
      <div className="p-3 space-y-2">
        <div className="h-3 w-1/3 skeleton" />
        <div className="h-4 w-3/4 skeleton" />
        <div className="h-3 w-1/2 skeleton" />
        <div className="h-5 w-1/2 skeleton" />
        <div className="h-8 w-full skeleton rounded-lg" />
      </div>
    </div>
  );
}
