export const FLASH_GRID_CLASSES = "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 sm:gap-4";

const SKELETON_ROWS = [
  "h-4 w-1/3",
  "h-4 w-1/2",
  "h-4 sm:h-5 w-2/3",
  "h-4 w-1/2",
];

export const FlashGridSkeleton = ({ tiles = 12 }: { tiles?: number }) => (
  <div className={FLASH_GRID_CLASSES} aria-hidden="true">
    {Array.from({ length: tiles }).map((_, index) => (
      <div key={index} data-skeleton-tile className="bg-surface border border-border animate-pulse">
        <div className="aspect-square bg-surface-raised" />
        <div className="p-2 sm:p-3 space-y-1">
          {SKELETON_ROWS.map((rowSize, row) => (
            <div key={row} data-skeleton-row className={`${rowSize} bg-surface-raised`} />
          ))}
        </div>
      </div>
    ))}
  </div>
);
