export default function FlashLoading() {
  return (
    <div aria-busy="true" className="w-full max-w-2xl mx-auto p-4 bg-background min-h-dvh animate-pulse">
      <div className="mb-4 min-h-[44px]" />
      <div className="bg-background border-2 border-foreground overflow-hidden">
        <div className="aspect-square bg-surface-raised" />
        <div className="p-4 space-y-3 bg-surface">
          <div className="h-7 w-1/3 bg-surface-raised" />
          <div className="h-5 w-1/2 bg-surface-raised" />
          <div className="h-5 w-2/3 bg-surface-raised" />
        </div>
      </div>
    </div>
  );
}
