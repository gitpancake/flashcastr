"use client";

import { AvatarImage } from "~/components/atom/AvatarImage";
import { useRouter } from "next/navigation";
import { useViewer } from "~/hooks/useViewer";
import { useFarcasterSignIn } from "~/hooks/useFarcasterSignIn";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "~/components/ui/dropdown-menu";

interface ProfileDropdownProps {
  className?: string;
}

export function ProfileDropdown({ className = "" }: ProfileDropdownProps) {
  const viewer = useViewer();
  const router = useRouter();
  const { signIn, isSigningIn } = useFarcasterSignIn();

  if (viewer.status === "loading") return null;

  if (viewer.status === "anonymous") {
    return (
      <button
        type="button"
        onClick={signIn}
        disabled={isSigningIn}
        className={`min-h-[44px] text-xs text-foreground hover:text-accent focus-visible:text-accent transition-colors duration-base disabled:opacity-50 disabled:hover:text-foreground ${className}`}
      >
        {isSigningIn ? "SIGNING IN..." : "SIGN IN"}
      </button>
    );
  }

  const menuItems = [
    { id: 'profile', label: 'PROFILE', key: 'P', path: '/profile' },
    ...(viewer.isAdmin ? [{ id: 'admin', label: 'ADMIN', key: 'A', path: '/admin' }] : []),
  ];

  return (
    <div className={className}>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Account menu"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center hover:opacity-80 transition-opacity duration-fast"
        >
          <AvatarImage
            src={viewer.avatarUrl ?? `/splash.png`}
            width={32}
            height={32}
            alt=""
            className="rounded"
          />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {menuItems.map((item) => (
            <DropdownMenuItem key={item.id} onSelect={() => router.push(item.path)}>
              [{item.key}] {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
