"use client";

import { useRouter } from "next/navigation";
import { FlashDetail } from "~/components/molecule/FlashDetail";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/components/ui/dialog";
import { confidentName, type Flash } from "~/lib/flash";

interface FlashOverlayProps {
  flash: Flash;
  timeAgo: string;
}

export default function FlashOverlay({ flash, timeAgo }: FlashOverlayProps) {
  const router = useRouter();
  const flashName = confidentName(flash) ?? `Flash #${flash.flash_id}`;

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && router.back()}>
      <DialogContent placement="top" hasFadeTransition className="max-w-lg p-0 border-0 bg-transparent top-4 sm:top-10">
        <DialogTitle className="sr-only">{flashName}</DialogTitle>
        <DialogDescription className="sr-only">Flash photo details</DialogDescription>
        <button
          type="button"
          aria-label="Close"
          onClick={() => router.back()}
          className="absolute top-0 right-0 z-10 min-h-[44px] min-w-[44px] bg-background/80 text-foreground text-lg"
        >
          ×
        </button>
        <FlashDetail flash={flash} timeAgo={timeAgo} />
      </DialogContent>
    </Dialog>
  );
}
