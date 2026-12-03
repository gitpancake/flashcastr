import { FlashGridSkeleton } from "./FlashGridSkeleton";

export const ProfileSkeleton = ({ hasViewSwitcher = false }: { hasViewSwitcher?: boolean }) => (
  <div data-profile-skeleton aria-busy="true" className="flex flex-col w-full min-h-dvh bg-background">
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-6">
      <div className="bg-surface border border-foreground p-3 sm:p-4 mb-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 animate-pulse">
          <div className="w-16 h-16 rounded-full bg-surface-raised border-2 border-border" />
          <div className={`flex-1 flex flex-col items-center sm:items-start gap-3 ${hasViewSwitcher ? "min-h-[88px] sm:min-h-[100px]" : "min-h-[72px] sm:min-h-[84px]"}`}>
            <div className="h-4 w-32 bg-surface-raised" />
            <div className="h-8 w-40 bg-surface-raised" />
          </div>
        </div>
      </div>
      {hasViewSwitcher && <div className="bg-surface border border-foreground h-20 sm:h-[84px] mb-4 animate-pulse" />}
    </div>
    <div className="w-full max-w-4xl mx-auto p-2 sm:p-6">
      <FlashGridSkeleton />
    </div>
  </div>
);
