"use client";

interface NewFlashesPillProps {
  count: number;
  isLoading?: boolean;
  onClick: () => void;
}

export function NewFlashesPill({ count, isLoading = false, onClick }: NewFlashesPillProps) {
  if (count <= 0) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-16 z-40 flex justify-center">
      <button
        type="button"
        onClick={onClick}
        disabled={isLoading}
        aria-live="polite"
        className="pointer-events-auto min-h-[44px] px-4 py-1 border border-accent bg-background text-accent text-xs font-bold transition-all duration-base hover:bg-accent hover:text-background"
      >
        [ {count > 99 ? "99+" : count} NEW ]
      </button>
    </div>
  );
}
