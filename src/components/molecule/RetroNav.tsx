"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { KeyHint } from "~/components/atom/KeyHint";
import { TAB_DEFINITIONS, tabFromPathname } from "~/lib/tabs";

interface RetroNavProps {
  hasUserContext?: boolean;
  className?: string;
  currentUserFid?: number;
}

export function RetroNav({ hasUserContext = true, className = "" }: RetroNavProps) {

  const activeTab = tabFromPathname(usePathname());
  const tabs = TAB_DEFINITIONS.filter((tab) => !tab.requiresUser || hasUserContext);

  return (
    <div className={`w-full bg-black border-b-2 border-green-400 ${className}`}>
      {/* ASCII Logo Header - Clean Style */}
      <div className="text-center py-4 border-b border-gray-700">
        <pre aria-hidden="true" className="text-green-400 text-xs leading-none mb-2">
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
        <div className="text-gray-400 text-xs">SPACE INVADER FLASH BROADCASTING SYSTEM v2.0</div>
      </div>

      {/* Navigation Tabs - Horizontally Scrollable */}
      <div className="p-2 overflow-hidden">
        <nav aria-label="Sections" className="flex overflow-x-auto overflow-y-hidden scrollbar-hide w-full sm:w-auto sm:max-w-fit bg-gray-900 border border-gray-700 font-mono scroll-smooth snap-x snap-mandatory mx-auto">
          {tabs.map((tab) => (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={activeTab === tab.id ? "page" : undefined}
              className={`
                relative flex-1 sm:flex-shrink-0 px-4 sm:px-6 py-2 sm:py-3 min-h-[44px] text-xs sm:text-sm border-r border-gray-700 last:border-r-0
                transition-all duration-200 snap-start
                ${activeTab === tab.id
                  ? 'bg-green-400 text-black'
                  : 'text-green-400 hover:bg-gray-800'
                }
              `}
            >
              <div className="flex flex-col items-center gap-0.5 min-w-[60px] sm:min-w-[80px]">
                <div className="text-base sm:text-lg">{tab.icon}</div>
                <div className="font-bold whitespace-nowrap text-[11px] sm:text-sm">
                  <span className="hidden sm:inline"><KeyHint keyName={tab.key} /></span>
                  {tab.label}
                </div>
              </div>

              {/* Active indicator */}
              {activeTab === tab.id && (
                <div className="absolute -bottom-0.5 left-0 right-0 h-0.5 bg-green-400" />
              )}
            </Link>
          ))}
        </nav>
      </div>

      {/* Command Line Hint - Hide on mobile */}
      <div className="hidden sm:block text-center pb-2 text-xs text-gray-400 font-mono">
        CLICK OR USE THE LETTER KEYS TO NAVIGATE • ? FOR HELP
      </div>
    </div>
  );
}
