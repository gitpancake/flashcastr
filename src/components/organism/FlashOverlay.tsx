"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FlashDetail } from "~/components/molecule/FlashDetail";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/components/ui/dialog";
import { confidentName, type Flash } from "~/lib/flash";

const FADE_MS = 150;

interface FlashOverlayProps {
  flash: Flash;
  timeAgo: string;
}

export default function FlashOverlay({ flash, timeAgo }: FlashOverlayProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);
  const backTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(backTimer.current), []);

  const closeAfterFade = () => {
    if (!isOpen) return;
    setIsOpen(false);
    backTimer.current = setTimeout(() => router.back(), FADE_MS);
  };
  const flashName = confidentName(flash) ?? `Flash #${flash.flash_id}`;

  return (
    <Dialog open={isOpen} onOpenChange={(nextIsOpen) => !nextIsOpen && closeAfterFade()}>
      <DialogContent
        placement="top"
        hasFadeTransition
        className="max-w-lg p-0 border-0 bg-transparent top-4 sm:top-10">
        <DialogTitle className="sr-only">{flashName}</DialogTitle>
        <DialogDescription className="sr-only">Flash photo details</DialogDescription>
        <button
          type="button"
          aria-label="Close"
          onClick={closeAfterFade}
          className="absolute top-0 right-0 z-10 min-h-[44px] min-w-[44px] bg-background/80 text-foreground text-lg"
        >
          ×
        </button>
        <FlashDetail flash={flash} timeAgo={timeAgo} />
      </DialogContent>
    </Dialog>
  );
}
