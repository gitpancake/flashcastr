"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KeyHint } from "~/components/atom/KeyHint";
import { CONTENT_COLUMN } from "~/lib/layout";
import { TAB_DEFINITIONS, tabFromPathname } from "~/lib/tabs";

interface RetroNavProps {
  hasUserContext?: boolean;
  className?: string;
  currentUserFid?: number;
  onSearch: () => void;
}

export function RetroNav({ hasUserContext = true, className = "", onSearch }: RetroNavProps) {
  const activeTab = tabFromPathname(usePathname());
  const tabs = TAB_DEFINITIONS.filter((tab) => !tab.requiresUser || hasUserContext);

  return (
    <>
      <nav
        aria-label="Sections"
        className={`hidden md:flex w-full bg-black border-b border-gray-700 py-2 font-mono ${className}`}
      >
        <div className={`flex items-center justify-center gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr] ${CONTENT_COLUMN} px-6`}>
        <div className="lg:col-start-2 flex bg-gray-900 border border-gray-700">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={activeTab === tab.id ? "page" : undefined}
              className={`flex flex-col items-center gap-0.5 min-h-[44px] min-w-[80px] px-3 lg:px-6 py-3 text-sm border-r border-gray-700 last:border-r-0 transition-colors duration-200 ${
                activeTab === tab.id ? "bg-green-400 text-black" : "text-green-400 hover:bg-gray-800"
              }`}
            >
              <span className="text-lg">{tab.icon}</span>
              <span className="font-bold whitespace-nowrap">
                <KeyHint keyName={tab.key} />
                {tab.label}
              </span>
            </Link>
          ))}
        </div>
        <button
          type="button"
          onClick={onSearch}
          aria-label="Search"
          className="lg:col-start-3 lg:justify-self-end min-h-[44px] px-3 py-2 text-xs font-mono border border-green-400 text-green-400 hover:bg-green-400 hover:text-black transition-colors duration-200"
        >
          [🔍]<span className="hidden lg:inline"> SEARCH</span>
        </button>
        </div>
      </nav>
      <p className="hidden md:block text-center py-3 text-xs text-gray-400 font-mono">
        CLICK OR USE THE LETTER KEYS TO NAVIGATE • ? FOR HELP
      </p>

      <nav
        aria-label="Tab bar"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 flex bg-black border-t-2 border-green-400 font-mono pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            aria-label={tab.label}
            aria-current={activeTab === tab.id ? "page" : undefined}
            className={`flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-[56px] ${
              activeTab === tab.id ? "bg-green-400 text-black" : "text-green-400"
            }`}
          >
            <span aria-hidden="true" className="text-base leading-none">{tab.icon}</span>
            <span aria-hidden="true" className="font-bold text-[10px] leading-none truncate max-w-full">{tab.label}</span>
          </Link>
        ))}
        <button
          type="button"
          aria-label="Search"
          onClick={onSearch}
          className="flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-green-400"
        >
          <span aria-hidden="true" className="text-base leading-none">⌕</span>
          <span aria-hidden="true" className="font-bold text-[10px] leading-none">SEARCH</span>
        </button>
      </nav>
    </>
  );
}
