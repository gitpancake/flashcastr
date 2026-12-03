"use client";

import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
import { TAB_DEFINITIONS } from "~/lib/tabs";

interface KeyboardHelpProps {
  hasUserContext: boolean;
  onClose: () => void;
}

export function KeyboardHelp({ hasUserContext, onClose }: KeyboardHelpProps) {
  const tabs = TAB_DEFINITIONS.filter((tab) => !tab.requiresUser || hasUserContext);

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent aria-describedby={undefined} className="text-xs">
        <DialogTitle className="text-sm">[&gt;] KEYBOARD SHORTCUTS</DialogTitle>
        <ul className="space-y-1">
          {tabs.map((tab) => (
            <li key={tab.id}>
              {tab.key} &nbsp;→&nbsp; {tab.label}
            </li>
          ))}
          <li>Ctrl/Cmd + K &nbsp;→&nbsp; SEARCH</li>
          <li>? &nbsp;→&nbsp; THIS HELP</li>
          <li>ESC &nbsp;→&nbsp; CLOSE</li>
        </ul>
      </DialogContent>
    </Dialog>
  );
}
