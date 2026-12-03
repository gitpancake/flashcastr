export type NavTab = 'feed' | 'global' | 'leaderboard' | 'achievements' | 'progress';

export interface TabDefinition {
  id: NavTab;
  label: string;
  icon: string;
  key: string;
  href: string;
  requiresUser: boolean;
}

export const TAB_DEFINITIONS: TabDefinition[] = [
  { id: 'feed', label: 'FEED', icon: '>', key: 'F', href: '/', requiresUser: false },
  { id: 'global', label: 'GLOBAL', icon: '*', key: 'G', href: '/global', requiresUser: false },
  { id: 'leaderboard', label: 'BOARD', icon: '#', key: 'L', href: '/leaderboard', requiresUser: false },
  { id: 'progress', label: 'PROGRESS', icon: '↑', key: 'P', href: '/progress', requiresUser: true },
  { id: 'achievements', label: 'ACHIEVE', icon: '+', key: 'A', href: '/achievements', requiresUser: true },
];

export function tabFromPathname(pathname: string): NavTab | undefined {
  return TAB_DEFINITIONS.find((tab) => tab.href === pathname)?.id;
}
