"use client";

import { useRouter } from "next/navigation";
import { FlashDetail } from "~/components/molecule/FlashDetail";
import type { Flash } from "~/lib/flash";

interface FlashPageClientProps {
  flash: Flash;
  timeAgo: string;
}

export default function FlashPageClient({ flash, timeAgo }: FlashPageClientProps) {
  const router = useRouter();
  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4 bg-background min-h-dvh">
      <div className="mb-4 flex items-center gap-2">
        <button
          type="button"
          onClick={handleBack}
          className="px-3 min-h-[44px] border-2 border-foreground text-foreground hover:bg-foreground hover:text-background transition-all duration-base font-bold text-xs"
        >
          [←] BACK
        </button>
      </div>
      <FlashDetail flash={flash} timeAgo={timeAgo} />
    </div>
  );
}
