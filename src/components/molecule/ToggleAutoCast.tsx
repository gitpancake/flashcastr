"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useUpdateAppUser } from "~/hooks/api.flashcastr.app/useUpdateAppUser";

export const ToggleAutoCast = ({ auto_cast }: { auto_cast: boolean }) => {
  const [autoCast, setAutoCast] = useState(auto_cast);

  const { mutateAsync: updateAppUser } = useUpdateAppUser();

  return (
    <div className="flex flex-col w-full gap-0 px-4">
      <p className="text-white text-base">Auto Casting</p>
      <div className="flex gap-2 items-center">
        <p className="text-white text-sm basis-10/12">When this is enabled, Flashcastr will automatically cast your flash to your Farcaster account.</p>
        <label className="grow flex items-center justify-center min-w-[44px] min-h-[44px] cursor-pointer">
        <input
          type="checkbox"
          aria-label="Auto cast"
          className="w-5 h-5"
          checked={autoCast}
          onChange={async () => {
            const previous = autoCast;
            const toastId = toast.loading("Updating auto cast...");
            setAutoCast(!previous);

            try {
              await updateAppUser({ auto_cast: !previous });
              toast.success("Auto cast updated", { id: toastId });
            } catch {
              setAutoCast(previous);
              toast.error("Failed to update auto cast", { id: toastId });
            }
          }}
        />
        </label>
      </div>
    </div>
  );
};
