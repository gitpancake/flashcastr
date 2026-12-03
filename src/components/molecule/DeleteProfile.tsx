"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "~/components/ui/dialog";
import { useDeleteAppUser } from "~/hooks/api.flashcastr.app/useDeleteAppUser";

export const DeleteProfile = () => {
  const router = useRouter();
  const [isConfirming, setIsConfirming] = useState(false);

  const { mutateAsync: deleteAppUser } = useDeleteAppUser();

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
      <p className="text-base text-danger">Delete Account</p>
      <div className="flex gap-2 items-center">
        <p className="text-sm text-danger basis-10/12">
          This will delete your account and all associated data. Your Flash Invader flashes will not be deleted.
        </p>
        <button
          type="button"
          aria-label="Delete account"
          className="grow flex items-center justify-center min-w-[44px] min-h-[44px] text-danger hover:opacity-80"
          onClick={() => setIsConfirming(true)}
        >
          <Trash2 aria-hidden="true" size={16} />
        </button>
      </div>

      <Dialog open={isConfirming} onOpenChange={setIsConfirming}>
        <DialogContent
          role="alertdialog"
          className="max-w-sm border-danger"
          onPointerDownOutside={(event) => event.preventDefault()}
        >
          <DialogTitle className="text-danger">DELETE ACCOUNT?</DialogTitle>
          <DialogDescription className="text-foreground mb-4">
            This deletes your account and all associated data. This action cannot be undone.
          </DialogDescription>
          <div className="flex gap-2 justify-end">
            <button
              type="button"
              className="min-h-[44px] px-4 border border-border-strong text-foreground hover:bg-surface-raised"
              onClick={() => setIsConfirming(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="min-h-[44px] px-4 border border-danger text-danger hover:bg-danger hover:text-background"
              onClick={deleteAccount}
            >
              Delete forever
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};
