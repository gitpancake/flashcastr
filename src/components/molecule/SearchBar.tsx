"use client";

import { useState, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { MIN_SEARCH_PREFIX_LENGTH, SUGGESTION_LIMIT, searchPlayersOptions } from "~/lib/queries/flashes";
import useDebounce from "~/hooks/useDebounce";

interface SearchBarProps {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit?: (username: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  autoFocus?: boolean;
}

interface UserSuggestion {
  username: string;
  flashCount?: number;
}

export default function SearchBar({ 
  value, 
  onChange, 
  onSubmit,
  onFocus, 
  onBlur, 
  autoFocus = false 
}: SearchBarProps) {
  const [isFocused, setIsFocused] = useState(false);
  const debouncedValue = useDebounce(value, 300);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const submit = onSubmit ?? ((username: string) => router.push(`/?search=${encodeURIComponent(username)}`));

  const { data: players = [], isFetching: isLoading } = useQuery({
    ...searchPlayersOptions(debouncedValue),
    enabled: isFocused && debouncedValue.length >= MIN_SEARCH_PREFIX_LENGTH,
    placeholderData: (previous) => (debouncedValue.length >= MIN_SEARCH_PREFIX_LENGTH ? previous : undefined),
  });
  const suggestions: UserSuggestion[] = isFocused ? players.slice(0, SUGGESTION_LIMIT).map((username) => ({ username })) : [];

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setIsFocused(false);
    onBlur?.();
  };

  const handleSuggestionClick = (username: string) => {
    onChange({ target: { value: username } } as React.ChangeEvent<HTMLInputElement>);
    setIsFocused(false);
    submit(username);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && value.trim()) {
      setIsFocused(false);
      submit(value.trim());
    }
    if (e.key === 'Escape') {
      inputRef.current?.blur();
    }
  };

  return (
    <div className="relative" onBlur={handleBlur}>
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          placeholder="SEARCH USERNAME... (CTRL+K)"
          className="w-full bg-surface border border-foreground text-foreground px-3 py-2 text-base tracking-wide outline-none placeholder-muted focus:border-foreground focus:bg-background transition-colors duration-base"
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
        />
        
        {/* Search Icon */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-foreground text-xs">
          {isLoading ? '[...]' : '[🔍]'}
        </div>
      </div>

      {/* Suggestions Dropdown */}
      {isFocused && suggestions.length > 0 && (
        <div
          className="absolute top-full left-0 right-0 bg-surface border border-foreground border-t-0 z-50 max-h-60 overflow-y-auto"
          onMouseDown={(event) => event.preventDefault()}
        >
          {suggestions.map((suggestion) => (
            <button
              type="button"
              key={suggestion.username}
              className="block w-full text-left px-3 py-3 min-h-[44px] text-foreground hover:bg-surface-raised focus:bg-surface-raised text-sm transition-colors duration-base"
              onClick={() => handleSuggestionClick(suggestion.username)}
            >
              <span className="flex items-center justify-between">
                <span>@ {suggestion.username}</span>
                <span className="text-muted text-xs">[ENTER]</span>
              </span>
            </button>
          ))}
          
          {/* Search hint */}
          <div className="px-3 py-2 text-muted text-xs border-t border-border">
            PRESS ENTER TO SEARCH
          </div>
        </div>
      )}
    </div>
  );
}
