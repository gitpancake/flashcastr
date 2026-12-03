"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { KeyHint } from "~/components/atom/KeyHint";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/components/ui/dialog";
import { useFrameHost } from "~/hooks/useFrameHost";
import { Badge as BadgeType, Achievement } from "~/lib/badges";

interface ShareAchievementProps {
  badge?: BadgeType;
  achievement?: Achievement;
  username: string;
  onClose: () => void;
}

export function ShareAchievement({ badge, achievement, username, onClose }: ShareAchievementProps) {
  const frameHost = useFrameHost();
  const [isSharing, setIsSharing] = useState(false);
  
  const item = badge || achievement;
  if (!item) return null;

  const shareText = badge 
    ? `* Just earned the "${badge.name}" badge on @flashcastr! *\n\n${badge.description}\n\nJoin me in broadcasting Space Invader flashes across the galaxy!\n\nhttps://flashcastr.app`
    : `+ Achievement unlocked: "${achievement?.name}" on @flashcastr! +\n\n${achievement?.description}\n\nCome invade cities with me!\n\nhttps://flashcastr.app`;

  const handleShare = async () => {
    setIsSharing(true);

    try {
      const isComposed = await frameHost.composeCast({
        text: shareText,
        embeds: ["https://flashcastr.app"]
      });
      if (!isComposed) return;
      toast.success("CAST COMPOSED");
      void frameHost.haptic("success");
      onClose();
    } catch {
      toast.error("COULD NOT OPEN THE CAST COMPOSER");
      void frameHost.haptic("error");
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-sm p-3 sm:p-4 bg-background">
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="min-h-[44px] min-w-[44px] absolute top-0 right-0 text-foreground hover:text-white text-lg z-10"
        >
          ×
        </button>

        <div className="text-center mb-3">
          <DialogTitle className="text-sm">SHARE YOUR ACHIEVEMENT</DialogTitle>
        </div>

        <div className="text-center mb-3">
          <div className="text-2xl sm:text-3xl mb-1">{item.icon}</div>
          <div className="text-foreground text-sm sm:text-base font-bold mb-1">{item.name}</div>
          <DialogDescription className="text-xs mb-2">{item.description}</DialogDescription>
          <div className="text-accent text-2xs">EARNED BY: @{username}</div>
        </div>

        <div className="bg-surface border border-border p-2 mb-3 text-2xs max-h-24 overflow-y-auto">
          <div className="text-muted mb-1">PREVIEW:</div>
          <div className="text-white whitespace-pre-wrap leading-tight">{shareText}</div>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={handleShare}
            disabled={isSharing}
            className={`min-h-[44px] w-full p-2 border-2 transition-colors duration-base font-bold text-xs ${
              isSharing
                ? "border-border text-border cursor-not-allowed"
                : "border-foreground text-foreground hover:bg-foreground hover:text-background"
            }`}
          >
            {isSharing ? "CASTING..." : "CAST ACHIEVEMENT"}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] w-full p-2 border-2 border-border text-muted hover:bg-border hover:text-white transition-colors duration-base font-bold text-xs"
          >
            <KeyHint keyName="ESC" />CANCEL
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
