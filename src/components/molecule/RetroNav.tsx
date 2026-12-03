"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useFrameHost } from "~/hooks/useFrameHost";
import { SlidingMarker } from "~/components/ui/SlidingMarker";
import { KeyHint } from "~/components/atom/KeyHint";
import { CONTENT_COLUMN } from "~/lib/layout";
import { TAB_DEFINITIONS, tabFromPathname } from "~/lib/tabs";

interface RetroNavProps {
  hasUserContext?: boolean;
  className?: string;
  currentUserFid?: number;
  onSearch: (trigger: HTMLElement) => void;
}

export function RetroNav({ hasUserContext = true, className = "", onSearch }: RetroNavProps) {
  const activeTab = tabFromPathname(usePathname());
  const tabs = TAB_DEFINITIONS.filter((tab) => !tab.requiresUser || hasUserContext);
  const frameHost = useFrameHost();
  const buzzOnTabChange = (tabId: string) => {
    if (tabId !== activeTab) void frameHost.haptic("selection");
  };

  return (
    <>
      <div className="hidden md:block text-center py-4 bg-background border-b border-border">
        <pre aria-hidden="true" className="inline-block text-left text-foreground text-2xs leading-none mb-2">
{`
███████╗██╗      █████╗ ███████╗██╗  ██╗
██╔════╝██║     ██╔══██╗██╔════╝██║  ██║
█████╗  ██║     ███████║███████╗███████║
██╔══╝  ██║     ██╔══██║╚════██║██╔══██║
██║     ███████╗██║  ██║███████║██║  ██║
╚═╝     ╚══════╝╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝
 ██████╗ █████╗ ███████╗████████╗██████╗
██╔════╝██╔══██╗██╔════╝╚══██╔══╝██╔══██╗
██║     ███████║███████╗   ██║   ██████╔╝
██║     ██╔══██║╚════██║   ██║   ██╔══██╗
╚██████╗██║  ██║███████║   ██║   ██║  ██║
 ╚═════╝╚═╝  ╚═╝╚══════╝   ╚═╝   ╚═╝  ╚═╝
`}
        </pre>
        <div className="text-muted text-xs">SPACE INVADER FLASH BROADCASTING SYSTEM v2.0</div>
      </div>
      <nav
        aria-label="Sections"
        className={`hidden md:flex w-full bg-background border-b border-border py-2 ${className}`}
      >
        <div className={`flex items-center justify-center gap-2 lg:grid lg:grid-cols-[1fr_auto_1fr] ${CONTENT_COLUMN} px-6`}>
        <div className="lg:col-start-2 flex bg-surface border border-border">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              href={tab.href}
              onClick={() => buzzOnTabChange(tab.id)}
              aria-current={activeTab === tab.id ? "page" : undefined}
              className={`relative flex flex-col items-center gap-0.5 min-h-[44px] min-w-[80px] px-3 lg:px-6 py-3 text-sm border-r border-border last:border-r-0 transition-colors duration-base ${
                activeTab === tab.id ? "text-background" : "text-foreground hover:bg-surface-raised"
              }`}
            >
              {activeTab === tab.id && <SlidingMarker layoutId="tab-marker-top" />}
              <span className="relative text-lg">{tab.icon}</span>
              <span className="relative font-pixel whitespace-nowrap">
                <KeyHint keyName={tab.key} />
                {tab.label}
              </span>
            </Link>
          ))}
        </div>
        <button
          type="button"
          onClick={(event) => onSearch(event.currentTarget)}
          aria-label="Search"
          className="lg:col-start-3 lg:justify-self-end min-h-[44px] px-3 py-2 text-xs border border-foreground text-foreground hover:bg-foreground hover:text-background transition-colors duration-base"
        >
          [🔍]<span className="hidden lg:inline"> SEARCH</span>
        </button>
        </div>
      </nav>
      <p className="hidden md:block text-center py-3 text-xs text-muted ">
        CLICK OR USE THE LETTER KEYS TO NAVIGATE • CTRL+K TO SEARCH
      </p>

      <nav
        aria-label="Tab bar"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 flex bg-background border-t-2 border-foreground pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]"
      >
        {tabs.map((tab) => (
          <Link
            key={tab.id}
            href={tab.href}
            onClick={() => buzzOnTabChange(tab.id)}
            aria-label={tab.label}
            aria-current={activeTab === tab.id ? "page" : undefined}
            className={`relative flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-[56px] ${
              activeTab === tab.id ? "text-background" : "text-foreground"
            }`}
          >
            {activeTab === tab.id && <SlidingMarker layoutId="tab-marker-bottom" />}
            <span aria-hidden="true" className="relative text-base leading-none">{tab.icon}</span>
            <span aria-hidden="true" className="relative font-pixel text-2xs leading-none truncate max-w-full">{tab.label}</span>
          </Link>
        ))}
        <button
          type="button"
          aria-label="Search"
          onClick={(event) => onSearch(event.currentTarget)}
          className="flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 min-h-[56px] text-foreground"
        >
          <span aria-hidden="true" className="text-base leading-none">⌕</span>
          <span aria-hidden="true" className="font-pixel text-2xs leading-none">SEARCH</span>
        </button>
      </nav>
    </>
  );
}
