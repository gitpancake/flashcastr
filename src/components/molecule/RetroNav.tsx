"use client";

import { KeyHint } from "~/components/atom/KeyHint";

export type NavTab = 'feed' | 'global' | 'leaderboard' | 'achievements' | 'progress';

export interface TabDefinition {
  id: NavTab;
  label: string;
  icon: string;
  key: string;
  requiresUser: boolean;
}

export const TAB_DEFINITIONS: TabDefinition[] = [
  { id: 'feed', label: 'FEED', icon: '>', key: 'F', requiresUser: false },
  { id: 'global', label: 'GLOBAL', icon: '*', key: 'G', requiresUser: false },
  { id: 'leaderboard', label: 'BOARD', icon: '#', key: 'L', requiresUser: false },
  { id: 'progress', label: 'PROGRESS', icon: '↑', key: 'P', requiresUser: true },
  { id: 'achievements', label: 'ACHIEVE', icon: '+', key: 'A', requiresUser: true },
];

interface RetroNavProps {
  activeTab: NavTab;
  onTabChange: (tab: NavTab) => void;
  hasUserContext?: boolean;
  className?: string;
  currentUserFid?: number;
}

export function RetroNav({ activeTab, onTabChange, hasUserContext = true, className = "" }: RetroNavProps) {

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
        <div role="tablist" aria-label="Sections" className="flex overflow-x-auto overflow-y-hidden scrollbar-hide w-full sm:w-auto sm:max-w-fit bg-gray-900 border border-gray-700 font-mono scroll-smooth snap-x snap-mandatory mx-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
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
            </button>
          ))}
        </div>
      </div>

      {/* Command Line Hint - Hide on mobile */}
      <div className="hidden sm:block text-center pb-2 text-xs text-gray-400 font-mono">
        CLICK OR USE THE LETTER KEYS TO NAVIGATE • ? FOR HELP
      </div>
    </div>
  );
}
