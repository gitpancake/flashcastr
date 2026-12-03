"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { flashesApi } from "~/lib/api.flashcastr.app/flashes";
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
  const [suggestions, setSuggestions] = useState<UserSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const debouncedValue = useDebounce(value, 300);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const submit = onSubmit ?? ((username: string) => router.push(`/?search=${encodeURIComponent(username)}`));

  useEffect(() => {
    if (!isFocused) return;
    if (!debouncedValue || debouncedValue.length < 2) {
      setSuggestions([]);
      return;
    }

    let isStale = false;
    setIsLoading(true);
    flashesApi
      .searchPlayers(debouncedValue, 5)
      .then((players) => {
        if (!isStale) setSuggestions(players.slice(0, 5).map((username) => ({ username })));
      })
      .catch((error) => {
        console.error("Error fetching suggestions:", error);
        if (!isStale) setSuggestions([]);
      })
      .finally(() => {
        if (!isStale) setIsLoading(false);
      });

    return () => {
      isStale = true;
    };
  }, [debouncedValue, isFocused]);

  const handleFocus = () => {
    setIsFocused(true);
    onFocus?.();
  };

  const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget)) return;
    setIsFocused(false);
    setSuggestions([]);
    onBlur?.();
  };

  const handleSuggestionClick = (username: string) => {
    onChange({ target: { value: username } } as React.ChangeEvent<HTMLInputElement>);
    setIsFocused(false);
    setSuggestions([]);
    submit(username);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && value.trim()) {
      setIsFocused(false);
      setSuggestions([]);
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
          className="w-full bg-gray-900 border border-green-400 text-green-400 px-3 py-2 font-mono text-base tracking-wide outline-none placeholder-gray-400 focus:border-green-300 focus:bg-black transition-colors duration-200"
          value={value}
          onChange={onChange}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
        />
        
        {/* Search Icon */}
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-green-400 text-xs">
          {isLoading ? '[...]' : '[🔍]'}
        </div>
      </div>

      {/* Suggestions Dropdown */}
      {isFocused && suggestions.length > 0 && (
        <div
          className="absolute top-full left-0 right-0 bg-gray-900 border border-green-400 border-t-0 z-50 max-h-60 overflow-y-auto"
          onMouseDown={(event) => event.preventDefault()}
        >
          {suggestions.map((suggestion) => (
            <button
              type="button"
              key={suggestion.username}
              className="block w-full text-left px-3 py-3 min-h-[44px] text-green-400 hover:bg-gray-800 focus:bg-gray-800 text-sm font-mono transition-colors duration-200"
              onClick={() => handleSuggestionClick(suggestion.username)}
            >
              <span className="flex items-center justify-between">
                <span>@ {suggestion.username}</span>
                <span className="text-gray-400 text-xs">[ENTER]</span>
              </span>
            </button>
          ))}
          
          {/* Search hint */}
          <div className="px-3 py-2 text-gray-400 text-xs border-t border-gray-700">
            PRESS ENTER TO SEARCH • ESC TO CLOSE
          </div>
        </div>
      )}
    </div>
  );
}
