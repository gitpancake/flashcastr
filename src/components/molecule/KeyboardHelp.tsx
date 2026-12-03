"use client";

import { TAB_DEFINITIONS } from "~/components/molecule/RetroNav";

interface KeyboardHelpProps {
  hasUserContext: boolean;
  onClose: () => void;
}

export function KeyboardHelp({ hasUserContext, onClose }: KeyboardHelpProps) {
  const tabs = TAB_DEFINITIONS.filter((tab) => !tab.requiresUser || hasUserContext);

  return (
    <div
      role="dialog"
      aria-label="Keyboard shortcuts"
      className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50 font-mono"
      onClick={onClose}
    >
      <div className="bg-gray-900 border-2 border-green-400 p-6 max-w-md mx-4 text-green-400 text-xs">
        <div className="mb-3 font-bold">[&gt;] KEYBOARD SHORTCUTS</div>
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
      </div>
    </div>
  );
}
