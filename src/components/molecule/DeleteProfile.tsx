"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { FiTrash } from "react-icons/fi";
import { useDeleteAppUser } from "~/hooks/api.flashcastr.app/useDeleteAppUser";

export const DeleteProfile = () => {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  const { mutateAsync: deleteAppUser } = useDeleteAppUser();

  useEffect(() => {
    if (isConfirming) cancelRef.current?.focus();
  }, [isConfirming]);

  const deleteAccount = async () => {
    setIsConfirming(false);
    const toastId = toast.loading("Deleting account...");

    try {
      await deleteAppUser();

      localStorage.clear();

      router.push("/");

      toast.success("Deleted account & all associated data", { id: toastId });
    } catch {
      toast.error("Failed to delete account", { id: toastId });
    }
  };

  return (
    <div className="flex flex-col w-full gap-0 px-4">
      <p className="text-base text-red-400">Delete Account</p>
      <div className="flex gap-2 items-center">
        <p className="text-sm text-red-400 basis-10/12">
          This will delete your account and all associated data. Your Flash Invader flashes will not be deleted.
        </p>
        <button
          type="button"
          aria-label="Delete account"
          className="grow flex items-center justify-center min-w-[44px] min-h-[44px] text-red-400 hover:text-red-300"
          onClick={() => setIsConfirming(true)}
        >
          <FiTrash aria-hidden="true" />
        </button>
      </div>

      {isConfirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-account-title"
            aria-describedby="delete-account-description"
            className="w-full max-w-sm bg-gray-900 border-2 border-red-400 p-4 font-mono"
            onKeyDown={(event) => {
              if (event.key === "Escape") setIsConfirming(false);
            }}
          >
            <h2 id="delete-account-title" className="text-red-400 font-bold mb-2">
              DELETE ACCOUNT?
            </h2>
            <p id="delete-account-description" className="text-sm text-gray-200 mb-4">
              This deletes your account and all associated data. This action cannot be undone.
            </p>
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                ref={cancelRef}
                className="min-h-[44px] px-4 border border-gray-400 text-gray-200 hover:bg-gray-800"
                onClick={() => setIsConfirming(false)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="min-h-[44px] px-4 border border-red-400 text-red-400 hover:bg-red-400 hover:text-black"
                onClick={deleteAccount}
              >
                Delete forever
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
