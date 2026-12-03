import { useEffect, useRef } from 'react';

export interface KeyboardShortcuts {
  keys?: Record<string, () => void>;
  onEscape?: () => void;
  onSearch?: () => void;
  onHelp?: () => void;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT' ||
    target.isContentEditable
  );
}

export function useKeyboardShortcuts(shortcuts: KeyboardShortcuts = {}) {
  const shortcutsRef = useRef(shortcuts);
  shortcutsRef.current = shortcuts;

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const { keys, onEscape, onSearch, onHelp } = shortcutsRef.current;

      if (event.key === 'Escape') {
        onEscape?.();
        return;
      }

      if (isTypingTarget(event.target)) return;

      const hasCommandModifier = event.ctrlKey || event.metaKey;
      if (hasCommandModifier) {
        if (event.key.toLowerCase() === 'k' && onSearch) {
          event.preventDefault();
          onSearch();
        }
        return;
      }
      if (event.altKey) return;

      if (event.key === '?' && onHelp) {
        event.preventDefault();
        onHelp();
        return;
      }

      keys?.[event.key.toLowerCase()]?.();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
}
