"use client";

import Image from "next/image";
import Link from "next/link";
import { ProfileDropdown } from "../molecule/ProfileDropdown";

export const Header = () => {
  return (
    <header className="flex w-full justify-between items-center bg-background border-b border-border px-4 pt-[env(safe-area-inset-top)] min-h-[48px]">
      <Link href="/" className="flex items-center gap-2 min-h-[44px]">
        <Image src="/splash.png" width={1920} height={1080} alt="" className="h-8 w-8" />
        <span className="font-pixel text-foreground tracking-widest">FLASHCASTR</span>
      </Link>

      <ProfileDropdown />
    </header>
  );
};
