"use client";

import { useEffect, useMemo, useState, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogTitle } from "~/components/ui/dialog";
import { useGetGlobalCities } from "~/hooks/api.flashcastr.app/useGetGlobalCities";
import useDebounce from "~/hooks/useDebounce";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";
import { rankByQuery } from "~/lib/fuzzy";
import { TAB_DEFINITIONS } from "~/lib/tabs";

const PLAYER_SUGGESTION_LIMIT = 5;
const PLAYER_MIN_QUERY_LENGTH = 2;
const CITY_LIMIT = 6;
const SEARCH_DEBOUNCE_MS = 300;

type PaletteGroup = "TABS" | "CITIES" | "PLAYERS" | "ACTIONS" | "SEARCH";

interface PaletteItem {
  id: string;
  group: PaletteGroup;
  label: string;
  hint?: string;
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (isOpen: boolean) => void;
  hasUserContext: boolean;
  hasAppUser: boolean;
  onLinkAccount: () => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

const optionId = (index: number) => `palette-option-${index}`;

function usePlayerSuggestions(query: string, isOpen: boolean): string[] {
  const debouncedQuery = useDebounce(query.trim(), SEARCH_DEBOUNCE_MS);
  const [players, setPlayers] = useState<string[]>([]);

  useEffect(() => {
    if (!isOpen || debouncedQuery.length < PLAYER_MIN_QUERY_LENGTH) {
      setPlayers([]);
      return;
    }
    let isStale = false;
    flashesApi
      .searchPlayers(debouncedQuery, PLAYER_SUGGESTION_LIMIT)
      .then((found) => {
        if (!isStale) setPlayers(found.slice(0, PLAYER_SUGGESTION_LIMIT));
      })
      .catch(() => {
        if (!isStale) setPlayers([]);
      });
    return () => {
      isStale = true;
    };
  }, [debouncedQuery, isOpen]);

  return players;
}

export function CommandPalette({ open, onOpenChange, hasUserContext, hasAppUser, onLinkAccount, returnFocusRef }: CommandPaletteProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const { data: cities = [] } = useGetGlobalCities(open);
  const players = usePlayerSuggestions(query, open);

  const items = useMemo(() => {
    const trimmedQuery = query.trim();
    const go = (href: string) => () => router.push(href);

    const tabItems: PaletteItem[] = TAB_DEFINITIONS.filter((tab) => !tab.requiresUser || hasUserContext).map((tab) => ({
      id: `tab-${tab.id}`,
      group: "TABS",
      label: tab.label,
      hint: tab.key,
      run: go(tab.href),
    }));

    const cityItems: PaletteItem[] = rankByQuery(cities, trimmedQuery, (city) => city)
      .slice(0, CITY_LIMIT)
      .map((city) => ({
        id: `city-${city}`,
        group: "CITIES",
        label: city.toUpperCase(),
        run: go(`/global?city=${encodeURIComponent(city)}`),
      }));

    const searchItem: PaletteItem[] = trimmedQuery
      ? [{ id: "search-literal", group: "SEARCH", label: `SEARCH "${trimmedQuery}"`, run: go(`/?search=${encodeURIComponent(trimmedQuery)}`) }]
      : [];
    const playerItems: PaletteItem[] = players.map((username) => ({
      id: `player-${username}`,
      group: "PLAYERS",
      label: `@ ${username}`,
      run: go(`/?search=${encodeURIComponent(username)}`),
    }));

    const actionItems: PaletteItem[] = [
      ...(hasUserContext && !hasAppUser ? [{ id: "action-link", group: "ACTIONS" as const, label: "LINK ACCOUNT", run: onLinkAccount }] : []),
      ...(hasUserContext ? [{ id: "action-profile", group: "ACTIONS" as const, label: "MY PROFILE", run: go("/profile") }] : []),
    ];

    return [
      ...rankByQuery(tabItems, trimmedQuery, (item) => item.label),
      ...cityItems,
      ...playerItems,
      ...rankByQuery(actionItems, trimmedQuery, (item) => item.label),
      ...searchItem,
    ];
  }, [query, cities, players, hasUserContext, hasAppUser, onLinkAccount, router]);

  const safeActiveIndex = Math.min(activeIndex, Math.max(items.length - 1, 0));

  const close = () => {
    setQuery("");
    setActiveIndex(0);
    onOpenChange(false);
  };

  const runItem = (item: PaletteItem) => {
    close();
    item.run();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (items.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((safeActiveIndex + 1) % items.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((safeActiveIndex - 1 + items.length) % items.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      runItem(items[safeActiveIndex]);
    }
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) onOpenChange(true);
    else close();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        placement="top"
        aria-describedby={undefined}
        className="p-0"
        onCloseAutoFocus={(event) => {
          if (!returnFocusRef?.current) return;
          event.preventDefault();
          returnFocusRef.current.focus();
        }}
      >
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <div className="flex items-center gap-2 border-b border-border px-3">
          <span aria-hidden="true" className="font-pixel text-foreground">&gt;</span>
          <input
            role="combobox"
            aria-expanded="true"
            aria-controls="palette-listbox"
            aria-activedescendant={items.length > 0 ? optionId(safeActiveIndex) : undefined}
            aria-label="Search players, cities, tabs and actions"
            autoFocus
            autoComplete="off"
            spellCheck={false}
            placeholder="PLAYER, CITY, TAB..."
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className="w-full bg-transparent py-3 text-base text-foreground outline-none placeholder-muted"
          />
        </div>
        <ul id="palette-listbox" role="listbox" className="max-h-[50dvh] overflow-y-auto py-1">
          {items.map((item, index) => {
            const isFirstOfGroup = index === 0 || items[index - 1].group !== item.group;
            return (
              <li key={item.id} role="presentation">
                {isFirstOfGroup && <div className="px-3 pt-2 pb-1 text-2xs text-muted">{item.group}</div>}
                <div
                  id={optionId(index)}
                  role="option"
                  aria-selected={index === safeActiveIndex}
                  onMouseMove={() => setActiveIndex(index)}
                  onClick={() => runItem(item)}
                  className={`flex min-h-[44px] cursor-pointer items-center justify-between px-3 text-sm transition-colors duration-fast ${
                    index === safeActiveIndex ? "bg-foreground text-background" : "text-foreground"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.hint && <span className="text-2xs [@media(hover:none)]:hidden">[{item.hint}]</span>}
                </div>
              </li>
            );
          })}
          {items.length === 0 && <li role="presentation" className="px-3 py-3 text-sm text-muted">NO MATCHES</li>}
        </ul>
        <div className="border-t border-border px-3 py-2 text-2xs text-muted [@media(hover:none)]:hidden">
          ↑↓ MOVE • ENTER GO • ESC CLOSE
        </div>
      </DialogContent>
    </Dialog>
  );
}
