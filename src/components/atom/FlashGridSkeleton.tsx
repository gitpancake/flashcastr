export const FlashGridSkeleton = ({
  tiles = 8,
  className = "w-full max-w-4xl mx-auto p-2 sm:p-6",
}: {
  tiles?: number;
  className?: string;
}) => {
  return (
    <div className={className}>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-4">
        {Array.from({ length: tiles }).map((_, index) => (
          <div key={index} className="bg-surface border border-border animate-pulse">
            <div className="aspect-square bg-surface-raised" />
            <div className="p-2 sm:p-3 space-y-2">
              <div className="h-2 w-1/3 bg-surface-raised" />
              <div className="h-2 w-2/3 bg-surface-raised" />
              <div className="h-2 w-1/2 bg-surface-raised" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
