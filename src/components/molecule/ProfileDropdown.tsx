"use client";

import { useState, useRef, useEffect } from "react";
import { AvatarImage } from "~/components/atom/AvatarImage";
import { useRouter } from "next/navigation";
import { useViewer } from "~/hooks/useViewer";
import { useFarcasterSignIn } from "~/hooks/useFarcasterSignIn";

interface ProfileDropdownProps {
  className?: string;
}

export function ProfileDropdown({ className = "" }: ProfileDropdownProps) {
  const viewer = useViewer();
  const router = useRouter();
  const { signIn, isSigningIn } = useFarcasterSignIn();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (viewer.status === "loading") return null;

  if (viewer.status === "anonymous") {
    return (
      <button
        type="button"
        onClick={signIn}
        disabled={isSigningIn}
        className={`min-h-[44px] px-3 text-xs font-mono text-green-400 border border-green-400 hover:bg-green-400 hover:text-black transition-colors disabled:opacity-50 ${className}`}
      >
        {isSigningIn ? "SIGNING IN..." : "SIGN IN"}
      </button>
    );
  }

  const handleNavigation = (path: string) => {
    setIsOpen(false);
    router.push(path);
  };

  const menuItems = [
    { id: 'profile', label: 'PROFILE', key: 'P', path: '/profile' },
    ...(viewer.isAdmin ? [{ id: 'admin', label: 'ADMIN', key: 'A', path: '/admin' }] : []),
  ];

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      <button
        type="button"
        aria-label="Account menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="min-h-[44px] min-w-[44px] flex items-center justify-center hover:opacity-80 transition-opacity"
      >
        <AvatarImage 
          src={viewer.avatarUrl ?? `/splash.png`} 
          width={32} 
          height={32} 
          alt="" 
          className="rounded"
        />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 bg-gray-900 border-2 border-green-400 z-50 min-w-[120px] font-mono">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavigation(item.path)}
              className="min-h-[44px] block w-full text-left px-3 py-2 text-green-400 hover:bg-gray-800 text-xs transition-colors duration-200 border-b border-gray-700 last:border-b-0"
            >
              [{item.key}] {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}