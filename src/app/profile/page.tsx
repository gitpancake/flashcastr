"use client";

import { ErrorPanel } from "~/components/atom/ErrorPanel";
import { ProfileSkeleton } from "~/components/atom/ProfileSkeleton";
import PersonalProfile from "~/components/organism/PersonalProfile";
import Setup from "~/components/organism/Setup";
import Link from "next/link";
import { SignInPrompt } from "~/components/molecule/SignInPrompt";
import { useViewer } from "~/hooks/useViewer";
import { useSetupFlow } from "~/hooks/useSetupFlow";
import { useGetUser } from "~/hooks/api.flashcastr.app/useGetUser";

export default function ProfilePage() {
  const viewer = useViewer();

  const { data: appUserArray, isLoading: userLoading, isError: userError, refetch: refetchAppUser } = useGetUser(viewer.fid);
  const setupFlow = useSetupFlow(() => {
    refetchAppUser();
  });

  if (viewer.status === "loading" || userLoading) {
    return <ProfileSkeleton hasViewSwitcher />;
  }

  // If showing setup flow, render Setup component
  if (setupFlow.isOpen) {
    return <Setup onSetupComplete={setupFlow.complete} onSkip={setupFlow.skip} />;
  }

  if (viewer.status === "anonymous") {
    return (
      <div className="flex flex-col justify-center items-center w-full min-h-dvh bg-background text-white p-4 ">
        <div className="text-center max-w-md">
          <h1 className="text-foreground text-2xl mb-4">PROFILE ACCESS</h1>
          <p className="text-muted mb-4">Sign in with Farcaster to view your profile and link your Flash Invaders account.</p>
          <SignInPrompt />
        </div>
      </div>
    );
  }

  if (userError) {
    return (
      <div className="flex flex-col justify-center items-center w-full min-h-dvh bg-background">
        <ErrorPanel message="Could not check your account" onRetry={() => refetchAppUser()} />
      </div>
    );
  }

  const appUser = appUserArray && appUserArray.length > 0 ? appUserArray[0] : undefined;

  // If user has Farcaster context but no Flash Invaders account, show setup option
  if (!appUser) {
    return (
      <div className="flex flex-col justify-center items-center w-full min-h-dvh bg-background text-white p-4 ">
        <div className="text-center max-w-md">
          <h1 className="text-foreground text-2xl mb-4">LINK FLASH INVADERS</h1>
          <p className="text-muted mb-6">Connect your Flash Invaders account to see your full profile with stats and enable auto-casting.</p>
          <button onClick={setupFlow.open} className="min-h-[44px] bg-foreground text-background px-6 py-3 font-bold hover:bg-foreground transition-colors mb-4">
            LINK ACCOUNT
          </button>
          <div className="text-muted text-sm">
            <Link href="/" className="inline-flex min-h-[44px] items-center underline hover:text-white">
              Or browse the feed without linking
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <PersonalProfile user={appUser} viewer={viewer} />;
}
